// Cérebro por regras: entende a intenção, consulta catálogo/estoque e devolve
// resposta + ações. É a fonte da verdade: a IA (Groq) só reescreve o texto com
// base nos "fatos" que saem daqui, então ela nunca inventa preço, estoque ou prazo.

import {
  GRADES,
  NOMES_CATEGORIA,
  POLITICAS,
  PRODUTOS,
  gradeDe,
  porId,
  precoBR,
  type Categoria,
  type Produto,
} from '../dados/catalogo'

export type Canal = 'site' | 'whatsapp'

export interface ItemCarrinho {
  produtoId: string
  cor: string
  tamanho: string
  qtd: number
}

export interface Estado {
  produtoFoco?: string
  corFoco?: string
  naoSei: number
  etapa?: 'cep' | 'pagamento'
  cep?: string
  frete?: { valor: number; prazo: string }
  humano?: boolean
}

export type Acao =
  | { tipo: 'adicionar'; item: ItemCarrinho }
  | { tipo: 'abrirCarrinho' }
  | { tipo: 'humano' }
  | { tipo: 'pedidoCriado'; numero: string; total: number; pagamento: 'pix' | 'cartao'; itens: ItemCarrinho[] }

export interface Resposta {
  texto: string
  intencao: string
  /** Dados que a IA pode usar para reescrever o texto, sem inventar nada. */
  fatos: string
  produtos?: string[]
  sugestoes?: string[]
  acoes?: Acao[]
  estado: Estado
}

export const ESTADO_INICIAL: Estado = { naoSei: 0 }

// ---------- utilitários de texto ----------

export function normalizar(t: string): string {
  return t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const tem = (t: string, ...palavras: string[]) => palavras.some((p) => new RegExp(`\\b${p}`).test(t))

const SINONIMOS: Record<Categoria, string[]> = {
  camiseta: ['camiseta', 'camisetas', 'blusa', 'tshirt', 't-shirt', 'basica'],
  camisa: ['camisa', 'camisas', 'social'],
  calca: ['calca', 'calcas', 'jeans', 'alfaiataria'],
  vestido: ['vestido', 'vestidos'],
  jaqueta: ['jaqueta', 'jaquetas', 'casaco'],
  moletom: ['moletom', 'moletons', 'blusa de frio', 'agasalho'],
  tenis: ['tenis', 'sapatenis'],
  sandalia: ['sandalia', 'sandalias', 'rasteira', 'rasteirinha', 'chinelo'],
  bota: ['bota', 'botas', 'botina', 'coturno'],
}

const OCASIOES: Record<string, string[]> = {
  festa: ['festa', 'balada', 'aniversario'],
  casamento: ['casamento', 'formatura', 'evento'],
  trabalho: ['trabalho', 'escritorio', 'reuniao', 'entrevista'],
  academia: ['academia', 'treino', 'malhar'],
  corrida: ['correr', 'corrida', 'caminhada'],
  frio: ['frio', 'inverno', 'esquentar'],
  praia: ['praia', 'verao', 'calor'],
  viagem: ['viagem', 'viajar'],
}

function corNoTexto(t: string, p?: Produto): string | undefined {
  const cores = p ? p.cores.map((c) => c.nome) : [...new Set(PRODUTOS.flatMap((x) => x.cores.map((c) => c.nome)))]
  // tenta nome completo e depois a primeira palavra ("azul" -> "azul-marinho", "cinza" -> "cinza mescla")
  return (
    cores.find((c) => t.includes(normalizar(c))) ??
    cores.find((c) => tem(t, normalizar(c).split(/[ -]/)[0])) ??
    (tem(t, 'bege') ? cores.find((c) => c === 'areia') : undefined) ??
    (tem(t, 'marrom') ? cores.find((c) => c === 'caramelo') : undefined) ??
    (tem(t, 'verde') ? cores.find((c) => c.startsWith('verde') || c === 'oliva') : undefined)
  )
}

// Remove medidas do texto para "70kg" ou "1,70" não virarem tamanho.
function semMedidas(t: string): string {
  return t
    .replace(/\d{2,3}\s*(kg|quilos|kilos|cm)/g, ' ')
    .replace(/1[,.]\d{2}\s*m?/g, ' ')
    .replace(/cintura\D{0,6}\d{2,3}/g, ' ')
    .replace(/(cep)?\s*\d{5}-?\d{3}/g, ' ')
}

function tamanhoNoTexto(t: string, p: Produto): string | undefined {
  const limpo = semMedidas(t)
  const grade = gradeDe(p.categoria)
  if (grade === 'roupa') {
    const m = limpo.match(/\b(pp|gg|p|m|g)\b/)
    return m ? m[1].toUpperCase() : undefined
  }
  const m = limpo.match(/\b(3[3-9]|4[0-6])\b/)
  return m && GRADES[grade].includes(m[1]) ? m[1] : undefined
}

function pontuar(t: string, p: Produto): number {
  let s = 0
  if (t.includes(normalizar(p.nome))) s += 10
  const sin = SINONIMOS[p.categoria]
  if (sin.some((w) => tem(t, w))) s += 4
  for (const pal of normalizar(p.nome).split(' ')) if (pal.length > 3 && tem(t, pal)) s += 1.5
  if (corNoTexto(t, p) && p.cores.some((c) => c.nome === corNoTexto(t, p))) s += 1
  for (const [oc, ws] of Object.entries(OCASIOES)) if (ws.some((w) => tem(t, w)) && p.ocasioes.includes(oc)) s += 2
  if (tem(t, 'feminin', 'mulher', 'namorada', 'esposa', 'mae') && p.publico === 'masculino') s -= 3
  if (tem(t, 'masculin', 'homem', 'namorado', 'marido', 'pai') && p.publico === 'feminino') s -= 3
  if (tem(t, 'feminin', 'mulher', 'masculin', 'homem') && p.publico !== 'unissex' && s > 0) s += 0.5
  return s
}

function acharProdutos(t: string): Produto[] {
  const teto = t.match(/(?:ate|abaixo de|menos de|no maximo)\s*(?:r\$)?\s*(\d{2,4})/)
  return PRODUTOS.map((p) => ({ p, s: pontuar(t, p) }))
    .filter(({ p, s }) => s >= 2 && (!teto || p.preco <= Number(teto[1])))
    .sort((a, b) => b.s - a.s)
    .map(({ p }) => p)
}

export function disponiveis(p: Produto, cor: string): string[] {
  return Object.entries(p.estoque[cor] ?? {})
    .filter(([, n]) => n > 0)
    .map(([t]) => t)
}

function linhaProduto(p: Produto): string {
  const promo = p.precoAntigo ? ` (de ${precoBR(p.precoAntigo)})` : ''
  return `• *${p.nome}*: ${precoBR(p.preco)}${promo}, cores ${p.cores.map((c) => c.nome).join(', ')}`
}

function fatoProduto(p: Produto): string {
  const est = p.cores.map((c) => `${c.nome}: ${disponiveis(p, c.nome).join(', ') || 'esgotado'}`).join('; ')
  return `${p.nome} | ${precoBR(p.preco)} | ${p.tecido} | caimento ${p.caimento} | ${p.descricao} | tamanhos em estoque por cor: ${est}`
}

// ---------- tamanho ----------

export function sugerirTamanho(t: string, p?: Produto): { tamanho?: string; motivo: string } | undefined {
  const alturaM = t.match(/(1[,.]\d{2})\s*m?/)
  const alturaCm = t.match(/\b(1[4-9]\d|20\d)\s*cm/)
  const peso = t.match(/(\d{2,3})\s*(kg|quilos|kilos)/)
  const cintura = t.match(/cintura\D{0,6}(\d{2,3})/)
  const calco = t.match(/(?:calco|numero|uso|pe)\D{0,4}(3[3-9]|4[0-5])\b/)
  const grade = p ? gradeDe(p.categoria) : undefined

  if (calco && (!grade || grade === 'calcado')) {
    const n = Number(calco[1])
    const ajuste = p?.caimento === 'forma pequena' ? 1 : 0
    const tam = String(n + ajuste)
    return {
      tamanho: tam,
      motivo: ajuste
        ? `você calça ${n} e esse modelo tem forma pequena, então o ideal é o ${tam}`
        : `você calça ${n} e o modelo tem forma normal, então vai no ${tam} mesmo`,
    }
  }
  if (cintura && (!grade || grade === 'calca')) {
    const cm = Number(cintura[1])
    const tabela: [string, number][] = [['36', 68], ['38', 72], ['40', 76], ['42', 80], ['44', 84], ['46', 88]]
    const achado = tabela.find(([, max]) => cm <= max)
    return achado
      ? { tamanho: achado[0], motivo: `cintura de ${cm} cm fica no ${achado[0]} (vai até ${achado[1]} cm)` }
      : { motivo: `cintura de ${cm} cm passa da nossa grade (até 88 cm no 46)` }
  }
  if (peso && (!grade || grade === 'roupa' || grade === 'calca')) {
    const kg = Number(peso[1])
    const altura = alturaM ? Number(alturaM[1].replace(',', '.')) * 100 : alturaCm ? Number(alturaCm[1]) : undefined
    const ordem = GRADES.roupa
    let i = kg < 52 ? 0 : kg < 62 ? 1 : kg < 74 ? 2 : kg < 86 ? 3 : 4
    if (altura && altura >= 183 && i < 4) i++
    if (p?.caimento === 'amplo' && i > 0 && kg % 12 < 4) i-- // modelagem ampla: no limite, vale o menor
    if (grade === 'calca') {
      const calca = GRADES.calca[Math.min(5, Math.max(0, i + (kg >= 68 && kg < 74 ? 1 : 0)))]
      return { tamanho: calca, motivo: `com ${kg} kg${altura ? ` e ${altura} cm` : ''} o mais comum é o ${calca}; se souber a cintura eu confirmo` }
    }
    const tam = ordem[i]
    return {
      tamanho: tam,
      motivo: `com ${kg} kg${altura ? ` e ${altura} cm` : ''} o ${tam} costuma servir${p ? ` nesse caimento ${p.caimento}` : ''}`,
    }
  }
  return undefined
}

// ---------- frete ----------

export function calcularFrete(cep: string, subtotal: number): { valor: number; prazo: string; regiao: string } {
  const d = Number(cep[0])
  const base =
    cep.startsWith('360') ? { valor: 0, prazo: 'retirada na loja hoje ou entrega em 1 dia útil', regiao: 'Juiz de Fora' }
    : d === 3 ? { valor: 14.9, prazo: '2 a 3 dias úteis', regiao: 'Minas Gerais' }
    : d <= 1 ? { valor: 19.9, prazo: '3 a 4 dias úteis', regiao: 'São Paulo' }
    : d === 2 ? { valor: 19.9, prazo: '3 a 5 dias úteis', regiao: 'Rio de Janeiro / Espírito Santo' }
    : d >= 7 ? { valor: 24.9, prazo: '5 a 7 dias úteis', regiao: 'Centro-Oeste / Norte' }
    : { valor: 29.9, prazo: '6 a 9 dias úteis', regiao: 'Nordeste / Sul' }
  if (subtotal >= POLITICAS.freteGratisAcima && base.valor > 0) return { ...base, valor: 0 }
  return base
}

export function subtotalDe(carrinho: ItemCarrinho[]): number {
  return carrinho.reduce((s, i) => s + (porId(i.produtoId)?.preco ?? 0) * i.qtd, 0)
}

function resumoCarrinho(carrinho: ItemCarrinho[]): string {
  return carrinho
    .map((i) => {
      const p = porId(i.produtoId)!
      return `• ${i.qtd}x ${p.nome} (${i.cor}, ${i.tamanho}): ${precoBR(p.preco * i.qtd)}`
    })
    .join('\n')
}

// ---------- motor ----------

const SUGESTOES_INICIAIS = ['Quero um tênis branco', 'Vestido para casamento', 'Qual meu tamanho?', 'Prazo de entrega']

export function responderPorRegras(
  mensagem: string,
  estadoAnterior: Estado,
  carrinho: ItemCarrinho[],
  canal: Canal,
): Resposta {
  const t = normalizar(mensagem)
  const estado: Estado = { ...estadoAnterior }
  const foco = estado.produtoFoco ? porId(estado.produtoFoco) : undefined
  const r = (x: Omit<Resposta, 'estado' | 'fatos'> & { fatos?: string }): Resposta => ({
    ...x,
    fatos: x.fatos ?? x.texto,
    estado,
  })

  // 1) Atendimento já passou para humano
  if (estado.humano) {
    if (tem(t, 'voltar', 'robo', 'assistente')) {
      estado.humano = false
      return r({ texto: 'Voltei! Pode me perguntar sobre produtos, tamanhos ou entrega.', intencao: 'voltar_bot', sugestoes: SUGESTOES_INICIAIS })
    }
    return r({
      texto: 'Sua mensagem foi para a fila da equipe. Uma vendedora responde por aqui em instantes (horário: ' + POLITICAS.horario + ').',
      intencao: 'aguardando_humano',
    })
  }

  // 2) Fluxo de fechamento do pedido
  const cepMatch = t.match(/\b(\d{5})-?(\d{3})\b/)
  if (estado.etapa === 'cep') {
    if (tem(t, 'cancela', 'desist', 'depois')) {
      estado.etapa = undefined
      return r({ texto: 'Sem problema, seu carrinho fica guardado. Quando quiser é só dizer "fechar pedido".', intencao: 'cancelar' })
    }
    if (!cepMatch) {
      return r({ texto: 'Me passa o CEP de entrega (só os 8 números) que eu calculo o frete e o prazo.', intencao: 'pedir_cep' })
    }
    const cep = cepMatch[1] + cepMatch[2]
    const sub = subtotalDe(carrinho)
    const f = calcularFrete(cep, sub)
    estado.cep = cep
    estado.frete = { valor: f.valor, prazo: f.prazo }
    estado.etapa = 'pagamento'
    const total = sub + f.valor
    const pix = total * (1 - POLITICAS.pixDesconto)
    return r({
      texto:
        `Entrega para ${f.regiao}: frete ${f.valor === 0 ? '*grátis*' : precoBR(f.valor)}, prazo de ${f.prazo}.\n\n` +
        `Total: *${precoBR(total)}*\nNo Pix sai *${precoBR(pix)}* (5% off) ou em até ${POLITICAS.parcelas}x de ${precoBR(total / POLITICAS.parcelas)} no cartão.\n\nVai ser Pix ou cartão?`,
      intencao: 'frete_checkout',
      sugestoes: ['Pix', 'Cartão'],
    })
  }
  if (estado.etapa === 'pagamento') {
    const forma = tem(t, 'pix') ? 'pix' : tem(t, 'cartao', 'credito', 'parcel') ? 'cartao' : undefined
    if (!forma) return r({ texto: 'Prefere pagar no *Pix* (5% de desconto) ou no *cartão* (até 6x sem juros)?', intencao: 'pedir_pagamento', sugestoes: ['Pix', 'Cartão'] })
    const sub = subtotalDe(carrinho)
    const total = (sub + (estado.frete?.valor ?? 0)) * (forma === 'pix' ? 1 - POLITICAS.pixDesconto : 1)
    const numero = 'AL' + String(Math.floor(10000 + Math.random() * 89999))
    const itens = carrinho.map((i) => ({ ...i }))
    estado.etapa = undefined
    const pagar =
      forma === 'pix'
        ? `Chave Pix copia e cola:\n00020126580014BR.GOV.BCB.PIX0136alinhavo-${numero.toLowerCase()}5204000053039865406${total.toFixed(2)}\n\nAssim que o pagamento cair, separo as peças.`
        : canal === 'whatsapp'
          ? `Link para pagar no cartão: alinhavo.com.br/pagar/${numero}`
          : 'Abri a tela de pagamento no cartão para você.'
    return r({
      texto: `Pedido *${numero}* criado! ✅\n\n${resumoCarrinho(itens)}\nFrete: ${estado.frete?.valor ? precoBR(estado.frete.valor) : 'grátis'}\n*Total: ${precoBR(total)}*\n\n${pagar}`,
      intencao: 'pedido_criado',
      acoes: [{ tipo: 'pedidoCriado', numero, total, pagamento: forma, itens }],
    })
  }

  // 3) Pedir humano
  if (tem(t, 'atendente', 'humano', 'pessoa', 'vendedor', 'vendedora', 'falar com alguem', 'gerente')) {
    estado.humano = true
    return r({
      texto: `Claro! Passei sua conversa para a equipe de vendas, com o histórico. Alguém responde por aqui em instantes (${POLITICAS.horario}).`,
      intencao: 'humano',
      acoes: [{ tipo: 'humano' }],
    })
  }

  // 4) Saudação curta
  if (/^(oi+|ola|opa|eae|e ai|bom dia|boa tarde|boa noite|hey|hello)[!. ]*$/.test(t)) {
    return r({
      texto: 'Oi! Aqui é a Lia, da Alinhavo. 👋 Posso te ajudar a achar uma peça, descobrir seu tamanho, ver o estoque ou fechar seu pedido. O que você procura hoje?',
      intencao: 'saudacao',
      sugestoes: SUGESTOES_INICIAIS,
    })
  }

  // 5) Políticas da loja
  if (tem(t, 'troca', 'trocar', 'devol', 'arrepend')) {
    return r({
      texto: `Você tem *${POLITICAS.trocaDias} dias* para trocar ou devolver, com etiqueta. A primeira troca é por nossa conta: a gente manda o código de postagem. Na loja física (${POLITICAS.enderecoLoja}) a troca é na hora.`,
      intencao: 'troca',
    })
  }
  if (tem(t, 'pix', 'cartao', 'parcel', 'pagamento', 'boleto', 'pagar')) {
    return r({
      texto: `Aceitamos Pix com *5% de desconto* e cartão em até *${POLITICAS.parcelas}x sem juros*. Boleto não trabalhamos.`,
      intencao: 'pagamento',
    })
  }
  if (tem(t, 'endereco', 'loja fisica', 'onde fica', 'horario', 'abre', 'retirar', 'retirada')) {
    return r({
      texto: `Nossa loja fica na ${POLITICAS.enderecoLoja}, aberta de ${POLITICAS.horario}. Comprando por aqui você pode retirar lá sem frete.`,
      intencao: 'loja',
    })
  }
  if (tem(t, 'frete', 'entrega', 'prazo', 'chega', 'cep', 'envio', 'correio') || (cepMatch && !carrinho.length)) {
    if (cepMatch) {
      const f = calcularFrete(cepMatch[1] + cepMatch[2], subtotalDe(carrinho))
      return r({
        texto: `Para ${f.regiao} o frete fica ${f.valor === 0 ? '*grátis*' : precoBR(f.valor)} com prazo de ${f.prazo}. Acima de ${precoBR(POLITICAS.freteGratisAcima)} o frete é grátis para todo o Brasil.`,
        intencao: 'frete',
      })
    }
    return r({
      texto: `Frete grátis acima de ${precoBR(POLITICAS.freteGratisAcima)}. Em MG chega em 2 a 3 dias úteis, SP e RJ em 3 a 5. Me passa seu CEP que eu calculo certinho.`,
      intencao: 'frete',
    })
  }

  // 6) Carrinho e fechamento
  if (tem(t, 'carrinho', 'sacola', 'finalizar', 'fechar', 'concluir', 'meu pedido', 'comprar agora')) {
    if (!carrinho.length) {
      return r({ texto: 'Seu carrinho ainda está vazio. Quer que eu te mostre as novidades?', intencao: 'carrinho_vazio', sugestoes: ['Mostrar novidades', 'Tênis', 'Vestidos'] })
    }
    const sub = subtotalDe(carrinho)
    if (tem(t, 'finalizar', 'fechar', 'concluir', 'comprar agora')) {
      estado.etapa = 'cep'
      return r({
        texto: `Vamos fechar! Seu carrinho:\n${resumoCarrinho(carrinho)}\nSubtotal: *${precoBR(sub)}*\n\nQual o CEP de entrega?`,
        intencao: 'finalizar',
      })
    }
    return r({
      texto: `Seu carrinho:\n${resumoCarrinho(carrinho)}\nSubtotal: *${precoBR(sub)}*${sub < POLITICAS.freteGratisAcima ? `\nFaltam ${precoBR(POLITICAS.freteGratisAcima - sub)} para o frete grátis.` : '\nVocê já ganhou frete grátis! 🎉'}`,
      intencao: 'carrinho',
      acoes: canal === 'site' ? [{ tipo: 'abrirCarrinho' }] : [],
      sugestoes: ['Fechar pedido'],
    })
  }

  const achados = acharProdutos(t)
  const doTexto = !!achados[0] && pontuar(t, achados[0]) >= 4
  const produto = doTexto ? achados[0] : foco

  // 7) Tamanho
  const pedeTamanho = tem(t, 'qual tamanho', 'que tamanho', 'qual meu tamanho', 'qual numero', 'me serve', 'vai servir', 'tamanho ideal', 'veste', 'tabela de medida')
  const sug = sugerirTamanho(t, produto)
  if (sug || pedeTamanho) {
    if (!sug) {
      const g = produto ? gradeDe(produto.categoria) : undefined
      const pergunta =
        g === 'calcado' ? 'Quanto você costuma calçar?'
        : g === 'calca' ? 'Qual sua medida de cintura (em cm)? Se não souber, me diz altura e peso.'
        : 'Me diz sua altura e peso (ex.: 1,68 e 62 kg) que eu indico o tamanho.'
      return r({ texto: (produto ? `Pra *${produto.nome}*: ` : '') + pergunta, intencao: 'tamanho_pergunta' })
    }
    if (produto) estado.produtoFoco = produto.id
    let texto = sug.tamanho ? `Pelo que você me disse, ${sug.motivo}.` : `Hmm, ${sug.motivo}.`
    const fatos = [texto]
    if (produto && sug.tamanho) {
      const cor = corNoTexto(t, produto) ?? estado.corFoco
      const cores = cor ? [cor] : produto.cores.map((c) => c.nome)
      const comEstoque = cores.filter((c) => (produto.estoque[c]?.[sug.tamanho!] ?? 0) > 0)
      texto +=
        comEstoque.length
          ? `\nNa *${produto.nome}* o ${sug.tamanho} tem em: ${comEstoque.join(', ')}. Quer que eu separe?`
          : `\nNa *${produto.nome}* o ${sug.tamanho} acabou${cor ? ` no ${cor}` : ''}. Posso avisar quando voltar ou te mostrar outra cor.`
      fatos.push(fatoProduto(produto))
    }
    return r({
      texto,
      fatos: fatos.join('\n'),
      intencao: 'tamanho',
      produtos: produto ? [produto.id] : undefined,
      sugestoes: produto && sug.tamanho ? [`Quero o ${sug.tamanho}`] : undefined,
    })
  }

  // 8) Adicionar ao carrinho
  const querComprar = tem(t, 'quero', 'adiciona', 'coloca', 'vou levar', 'pode mandar', 'separa', 'compra', 'manda', 'levo')
  if (querComprar && produto) {
    estado.produtoFoco = produto.id
    const cor = corNoTexto(t, produto) ?? estado.corFoco ?? (produto.cores.length === 1 ? produto.cores[0].nome : undefined)
    const tamanho = tamanhoNoTexto(t, produto)
    if (!cor) {
      return r({
        texto: `Boa escolha! A *${produto.nome}* tem nas cores ${produto.cores.map((c) => c.nome).join(', ')}. Qual você prefere?`,
        intencao: 'pedir_cor',
        produtos: [produto.id],
        sugestoes: produto.cores.map((c) => c.nome),
      })
    }
    estado.corFoco = cor
    const livres = disponiveis(produto, cor)
    if (!tamanho) {
      return r({
        texto: `No ${cor} tenho os tamanhos ${livres.join(', ')}. Qual vai ser? Se tiver dúvida, me diz ${gradeDe(produto.categoria) === 'calcado' ? 'quanto calça' : 'altura e peso'}.`,
        intencao: 'pedir_tamanho',
        fatos: fatoProduto(produto),
        sugestoes: livres.slice(0, 5),
      })
    }
    if (!livres.includes(tamanho)) {
      const outras = produto.cores.filter((c) => c.nome !== cor && (produto.estoque[c.nome]?.[tamanho] ?? 0) > 0).map((c) => c.nome)
      return r({
        texto: `O ${tamanho} no ${cor} esgotou. 😕 ${outras.length ? `Tenho ${tamanho} em ${outras.join(', ')}.` : `No ${cor} tenho ${livres.join(', ')}.`} Quer uma dessas opções?`,
        intencao: 'sem_estoque',
        fatos: fatoProduto(produto),
        sugestoes: outras.length ? outras.map((o) => `Quero no ${o}`) : livres.slice(0, 4),
      })
    }
    const item: ItemCarrinho = { produtoId: produto.id, cor, tamanho, qtd: 1 }
    const sub = subtotalDe([...carrinho, item])
    return r({
      texto: `Coloquei no carrinho: *${produto.nome}*, ${cor}, tamanho ${tamanho} (${precoBR(produto.preco)}). ✔️\nSubtotal: ${precoBR(sub)}.${sub >= POLITICAS.freteGratisAcima ? ' Já tem frete grátis!' : ''} Quer continuar olhando ou fechar o pedido?`,
      intencao: 'adicionado',
      acoes: [{ tipo: 'adicionar', item }],
      sugestoes: ['Fechar pedido', 'Ver mais peças'],
    })
  }

  // 9) Estoque de um produto específico
  if (produto && (doTexto || !achados.length) && tem(t, 'tem', 'disponivel', 'estoque', 'acabou', 'esgot', 'ainda')) {
    estado.produtoFoco = produto.id
    const cor = corNoTexto(t, produto)
    const tamanho = tamanhoNoTexto(t, produto)
    if (cor && tamanho) {
      const n = produto.estoque[cor]?.[tamanho] ?? 0
      estado.corFoco = cor
      return r({
        texto: n > 0 ? `Tem sim! *${produto.nome}* ${cor} no ${tamanho}${n <= 2 ? `, mas só ${n === 1 ? 'a última peça' : 'as 2 últimas'}` : ''}. Quer que eu separe?` : `O ${tamanho} no ${cor} esgotou. Tenho no ${cor}: ${disponiveis(produto, cor).join(', ')}.`,
        intencao: 'estoque',
        fatos: fatoProduto(produto),
        sugestoes: n > 0 ? [`Quero o ${tamanho} ${cor}`] : undefined,
      })
    }
    return r({
      texto: `*${produto.nome}*, em estoque agora:\n${produto.cores.map((c) => `• ${c.nome}: ${disponiveis(produto, c.nome).join(', ') || 'esgotado'}`).join('\n')}`,
      intencao: 'estoque',
      fatos: fatoProduto(produto),
      produtos: [produto.id],
    })
  }

  // 10) Busca / recomendação
  const lista = achados.length ? achados : tem(t, 'novidade', 'mostra', 'catalogo', 'promoc', 'oferta', 'mais pecas') ? PRODUTOS.filter((p) => tem(t, 'promoc', 'oferta') ? p.precoAntigo : true).slice(0, 4) : []
  if (lista.length) {
    const top = lista.slice(0, 3)
    estado.produtoFoco = top[0].id
    const cat = new Set(top.map((p) => p.categoria)).size === 1 ? NOMES_CATEGORIA[top[0].categoria].toLowerCase() : 'peças'
    const intro = tem(t, 'promoc', 'oferta') ? 'Em promoção agora:' : `Separei ${top.length === 1 ? 'esta opção' : `estas ${cat}`} pra você:`
    return r({
      texto: `${intro}\n${top.map(linhaProduto).join('\n')}\n\nQuer saber o tamanho ideal ou já separo alguma?`,
      intencao: 'busca',
      fatos: top.map(fatoProduto).join('\n'),
      produtos: top.map((p) => p.id),
      sugestoes: [`Qual meu tamanho?`, `Quero a ${top[0].nome}`.replace('a Tênis', 'o Tênis').replace('a Vestido', 'o Vestido').replace('a Moletom', 'o Moletom')],
    })
  }

  // 11) Pergunta sobre o produto em foco (tecido, caimento etc.)
  if (foco && tem(t, 'tecido', 'material', 'algodao', 'esquenta', 'amassa', 'encolhe', 'lava', 'caimento', 'forma', 'larg', 'apertad', 'transparen', 'confort')) {
    return r({
      texto: `*${foco.nome}*: ${foco.tecido}. ${foco.descricao} Caimento ${foco.caimento}.`,
      intencao: 'detalhe_produto',
      fatos: fatoProduto(foco),
    })
  }

  // 12) Não entendeu
  estado.naoSei += 1
  if (estado.naoSei >= 2) {
    estado.humano = true
    estado.naoSei = 0
    return r({
      texto: 'Não quero te responder errado. Chamei uma vendedora da equipe, ela continua daqui com o histórico da conversa. 🙂',
      intencao: 'humano_auto',
      acoes: [{ tipo: 'humano' }],
      fatos: 'NAO_SEI_TRANSFERIU',
    })
  }
  return r({
    texto: 'Não tenho certeza se entendi. Posso te ajudar com produtos, tamanhos, estoque, frete, trocas ou pagamento. Pode me contar de outro jeito?',
    intencao: 'nao_entendi',
    fatos: 'NAO_SEI',
    sugestoes: SUGESTOES_INICIAIS,
  })
}

/** Resumo do catálogo que vai no prompt da IA quando a pergunta é aberta. */
export function catalogoResumido(): string {
  return PRODUTOS.map((p) => `${p.nome} (${NOMES_CATEGORIA[p.categoria]}, ${p.publico}) ${precoBR(p.preco)}; ocasiões: ${p.ocasioes.join(', ')}`).join('\n')
}
