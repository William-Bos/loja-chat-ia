import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { PRODUTOS, porId } from './dados/catalogo'
import type { ItemCarrinho } from './cerebro'

export interface Pedido {
  numero: string
  total: number
  pagamento: 'pix' | 'cartao'
  canal: 'site' | 'whatsapp'
  itens: ItemCarrinho[]
}

interface Loja {
  carrinho: ItemCarrinho[]
  adicionar: (i: ItemCarrinho) => void
  remover: (idx: number) => void
  limpar: () => void
  carrinhoAberto: boolean
  setCarrinhoAberto: (v: boolean) => void
  baixarEstoque: (itens: ItemCarrinho[]) => void
  pedidos: Pedido[]
  registrarPedido: (p: Pedido) => void
  versaoEstoque: number
}

const Ctx = createContext<Loja | null>(null)

export function ProvedorLoja({ children }: { children: ReactNode }) {
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>(() => JSON.parse(localStorage.getItem('alinhavo:carrinho') ?? '[]'))
  const [carrinhoAberto, setCarrinhoAberto] = useState(false)
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [versaoEstoque, setVersao] = useState(0)

  useEffect(() => { localStorage.setItem('alinhavo:carrinho', JSON.stringify(carrinho)) }, [carrinho])

  const adicionar = useCallback((i: ItemCarrinho) => {
    setCarrinho((c) => {
      const k = c.findIndex((x) => x.produtoId === i.produtoId && x.cor === i.cor && x.tamanho === i.tamanho)
      if (k < 0) return [...c, i]
      return c.map((x, j) => (j === k ? { ...x, qtd: x.qtd + i.qtd } : x))
    })
  }, [])

  const baixarEstoque = useCallback((itens: ItemCarrinho[]) => {
    for (const i of itens) {
      const p = porId(i.produtoId)
      if (p?.estoque[i.cor]?.[i.tamanho] !== undefined) p.estoque[i.cor][i.tamanho] = Math.max(0, p.estoque[i.cor][i.tamanho] - i.qtd)
    }
    setVersao((v) => v + 1)
  }, [])

  return (
    <Ctx.Provider
      value={{
        carrinho,
        adicionar,
        remover: (idx) => setCarrinho((c) => c.filter((_, j) => j !== idx)),
        limpar: () => setCarrinho([]),
        carrinhoAberto,
        setCarrinhoAberto,
        baixarEstoque,
        pedidos,
        registrarPedido: (p) => setPedidos((x) => [p, ...x]),
        versaoEstoque,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export function useLoja(): Loja {
  const c = useContext(Ctx)
  if (!c) throw new Error('useLoja fora do ProvedorLoja')
  return c
}

/** Abre o chat do site já enviando uma mensagem. */
export function perguntarNoChat(texto: string) {
  window.dispatchEvent(new CustomEvent('alinhavo:chat', { detail: texto }))
}

export function useRota(): string {
  const [rota, setRota] = useState(location.hash.slice(1) || '/')
  useEffect(() => {
    const f = () => {
      setRota(location.hash.slice(1) || '/')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return rota
}

export const totalItens = (c: ItemCarrinho[]) => c.reduce((s, i) => s + i.qtd, 0)
export { PRODUTOS }
