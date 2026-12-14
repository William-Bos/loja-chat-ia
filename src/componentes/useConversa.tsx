import { useCallback, useRef, useState } from 'react'
import { ESTADO_INICIAL, responder, type Acao, type Canal, type Estado, type ItemCarrinho, type Mensagem } from '../cerebro'

export interface MsgTela extends Mensagem {
  id: number
  hora: string
  produtos?: string[]
  sugestoes?: string[]
  sistema?: boolean
}

const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

export function useConversa(canal: Canal, carrinho: ItemCarrinho[], aoAgir: (a: Acao) => void, boasVindas: string) {
  const [msgs, setMsgs] = useState<MsgTela[]>([
    { id: 0, de: 'loja', texto: boasVindas, hora: hora(), sugestoes: ['Quero um tênis branco', 'Vestido para casamento', 'Qual meu tamanho?', 'Prazo de entrega'] },
  ])
  const [digitando, setDigitando] = useState(false)
  const estado = useRef<Estado>(ESTADO_INICIAL)
  const seq = useRef(1)
  const carrinhoRef = useRef(carrinho)
  carrinhoRef.current = carrinho

  const enviar = useCallback(
    async (texto: string) => {
      const t = texto.trim()
      if (!t) return
      const cliente: MsgTela = { id: seq.current++, de: 'cliente', texto: t, hora: hora() }
      let historico: Mensagem[] = []
      setMsgs((m) => {
        historico = m.map(({ de, texto }) => ({ de, texto }))
        return [...m, cliente]
      })
      setDigitando(true)
      const inicio = Date.now()
      const r = await responder(t, estado.current, carrinhoRef.current, canal, historico)
      estado.current = r.estado
      // pequena pausa para parecer conversa (e não piscar)
      await new Promise((ok) => setTimeout(ok, Math.max(0, 650 - (Date.now() - inicio))))
      setDigitando(false)
      setMsgs((m) => [...m, { id: seq.current++, de: 'loja', texto: r.texto, hora: hora(), produtos: r.produtos, sugestoes: r.sugestoes }])
      for (const a of r.acoes ?? []) {
        aoAgir(a)
        if (a.tipo === 'humano')
          setMsgs((m) => [...m, { id: seq.current++, de: 'loja', texto: 'Conversa transferida para a equipe de vendas', hora: hora(), sistema: true }])
      }
    },
    [canal, aoAgir],
  )

  return { msgs, digitando, enviar }
}

/** *negrito* e quebras de linha, igual ao WhatsApp. */
export function formatar(texto: string): React.ReactNode[] {
  return texto.split('\n').flatMap((linha, i) => {
    const partes = linha.split(/(\*[^*\n]+\*)/g).map((p, j) =>
      p.startsWith('*') && p.endsWith('*') && p.length > 2 ? <strong key={`${i}-${j}`}>{p.slice(1, -1)}</strong> : p,
    )
    return i === 0 ? partes : [<br key={`br${i}`} />, ...partes]
  })
}
