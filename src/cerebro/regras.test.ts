import { describe, expect, it } from 'vitest'
import { ESTADO_INICIAL, calcularFrete, responderPorRegras, sugerirTamanho, type Estado, type ItemCarrinho } from './regras'
import { porId } from '../dados/catalogo'

function conversa(falas: string[], canal: 'site' | 'whatsapp' = 'whatsapp') {
  let estado: Estado = ESTADO_INICIAL
  let carrinho: ItemCarrinho[] = []
  const respostas = falas.map((f) => {
    const r = responderPorRegras(f, estado, carrinho, canal)
    estado = r.estado
    for (const a of r.acoes ?? []) {
      if (a.tipo === 'adicionar') carrinho = [...carrinho, a.item]
      if (a.tipo === 'pedidoCriado') carrinho = []
    }
    return r
  })
  return { respostas, estado, carrinho }
}

describe('cérebro por regras', () => {
  it('vende do começo ao fim: busca, tamanho, sacola, frete e Pix', () => {
    const { respostas } = conversa(['Oi', 'Vocês têm tênis de corrida?', 'Calço 41, qual número pego?', 'Quero o 42 preto', 'Fechar pedido', '36015-200', 'Pix'])
    expect(respostas.map((r) => r.intencao)).toEqual(['saudacao', 'estoque', 'tamanho', 'adicionado', 'finalizar', 'frete_checkout', 'pedido_criado'])
    expect(respostas[2].texto).toContain('42') // forma pequena: sobe um número
    const pedido = respostas[6].acoes?.[0]
    expect(pedido?.tipo).toBe('pedidoCriado')
    if (pedido?.tipo === 'pedidoCriado') expect(pedido.total).toBeCloseTo(349.9 * 0.95, 2) // frete grátis em JF + 5% Pix
  })

  it('não vende tamanho esgotado e oferece outra cor', () => {
    const r = responderPorRegras('quero o tênis de couro branco 39', ESTADO_INICIAL, [], 'site')
    expect(r.intencao).toBe('sem_estoque')
    expect(r.texto).toContain('preto')
    expect(r.acoes).toBeUndefined()
  })

  it('pergunta cor e tamanho quando faltam', () => {
    const { respostas } = conversa(['quero a camiseta algodão pima', 'oliva', 'M'])
    expect(respostas[0].intencao).toBe('pedir_cor')
  })

  it('sugere tamanho de roupa por altura e peso', () => {
    expect(sugerirTamanho('tenho 1,65 e 58 kg', porId('vestido-midi-viscose'))?.tamanho).toBe('P')
    expect(sugerirTamanho('1,88 e 80kg', porId('camisa-linho-manga-longa'))?.tamanho).toBe('GG')
  })

  it('sugere calça pela cintura', () => {
    expect(sugerirTamanho('minha cintura é 78 cm', porId('calca-jeans-reta'))?.tamanho).toBe('42')
  })

  it('calcula frete por região e dá frete grátis acima de R$ 299', () => {
    expect(calcularFrete('30140071', 100).valor).toBe(14.9)
    expect(calcularFrete('30140071', 300).valor).toBe(0)
    expect(calcularFrete('36015200', 50).valor).toBe(0)
  })

  it('passa para humano quando pedem ou quando não entende duas vezes', () => {
    expect(responderPorRegras('quero falar com uma atendente', ESTADO_INICIAL, [], 'site').intencao).toBe('humano')
    const { respostas, estado } = conversa(['qual a capital da Mongólia?', 'e o time campeão de 1970?'])
    expect(respostas[1].intencao).toBe('humano_auto')
    expect(estado.humano).toBe(true)
  })

  it('recomenda por ocasião respeitando o teto de preço', () => {
    const r = responderPorRegras('o que vocês têm para casamento até 240?', ESTADO_INICIAL, [], 'site')
    expect(r.intencao).toBe('busca')
    for (const id of r.produtos ?? []) expect(porId(id)!.preco).toBeLessThanOrEqual(240)
  })
})

describe('contexto da conversa', () => {
  it('pergunta nova de busca não fica presa no produto anterior', () => {
    const { respostas } = conversa(['quero o vestido midi', 'o que vocês têm para casamento masculino?'])
    expect(respostas[1].intencao).toBe('busca')
    expect(respostas[1].produtos).toContain('camisa-linho-manga-longa')
    expect(respostas[1].produtos).not.toContain('vestido-midi-viscose')
  })
})
