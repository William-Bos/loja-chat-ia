// Ponto único de entrada do atendente. O site e o simulador de WhatsApp chamam
// esta mesma função: treinou uma vez, responde igual nos dois canais.
//
// 1. As regras entendem a intenção, consultam catálogo/estoque e decidem as ações.
// 2. Se houver IA configurada (GROQ_API_KEY na Vercel), ela reescreve o texto de forma
//    natural usando só os fatos das regras. Se a IA falhar ou demorar, vale o texto das regras.

import { catalogoResumido, responderPorRegras, type Canal, type Estado, type ItemCarrinho, type Resposta } from './regras'

export * from './regras'

export interface Mensagem {
  de: 'cliente' | 'loja'
  texto: string
}

// Intenções transacionais: o texto das regras é exato (números de pedido, totais, Pix), não passa pela IA.
const SO_REGRAS = new Set(['pedido_criado', 'adicionado', 'frete_checkout', 'pedir_pagamento', 'humano', 'humano_auto', 'aguardando_humano', 'finalizar', 'pedir_cep', 'carrinho'])

let iaDisponivel: boolean | undefined

export async function responder(
  mensagem: string,
  estado: Estado,
  carrinho: ItemCarrinho[],
  canal: Canal,
  historico: Mensagem[],
): Promise<Resposta & { origem: 'ia' | 'regras' }> {
  const base = responderPorRegras(mensagem, estado, carrinho, canal)
  if (SO_REGRAS.has(base.intencao) || iaDisponivel === false) return { ...base, origem: 'regras' }

  const aberta = base.intencao === 'nao_entendi'
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 7000)
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      body: JSON.stringify({
        mensagem,
        canal,
        historico: historico.slice(-8),
        rascunho: base.texto,
        fatos: aberta ? `PERGUNTA_ABERTA\nCatálogo:\n${catalogoResumido()}` : base.fatos,
      }),
    })
    clearTimeout(timer)
    if (res.status === 501) iaDisponivel = false // sem chave configurada: não tenta de novo
    if (!res.ok) return { ...base, origem: 'regras' }
    const { texto } = (await res.json()) as { texto?: string }
    if (!texto || texto.includes('[NAO_SEI]')) return { ...base, origem: 'regras' }
    // a IA conseguiu responder a pergunta aberta: não conta como "não sei"
    const est = aberta ? { ...base.estado, naoSei: Math.max(0, base.estado.naoSei - 1) } : base.estado
    return { ...base, texto, estado: est, sugestoes: aberta ? undefined : base.sugestoes, origem: 'ia' }
  } catch {
    return { ...base, origem: 'regras' }
  }
}
