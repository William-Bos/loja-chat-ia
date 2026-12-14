import { POLITICAS, porId, precoBR } from '../dados/catalogo'
import { subtotalDe } from '../cerebro'
import { perguntarNoChat, useLoja } from '../loja'
import { Arte } from './Arte'

export function Carrinho() {
  const loja = useLoja()
  if (!loja.carrinhoAberto) return null
  const sub = subtotalDe(loja.carrinho)
  const falta = POLITICAS.freteGratisAcima - sub
  const ultimo = loja.pedidos[0]

  return (
    <div className="fixed inset-0 z-[60] flex justify-end" role="dialog" aria-label="Sacola">
      <button className="absolute inset-0 bg-tinta/40" onClick={() => loja.setCarrinhoAberto(false)} aria-label="Fechar sacola" />
      <aside className="relative w-full max-w-md h-full bg-papel flex flex-col">
        <header className="flex items-center justify-between px-6 h-16 border-b border-linha">
          <p className="titulo-largo text-2xl">Sua sacola</p>
          <button onClick={() => loja.setCarrinhoAberto(false)} className="p-2" aria-label="Fechar">✕</button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {ultimo && !loja.carrinho.length && (
            <div className="rounded-xl bg-mata text-papel p-4 text-sm">
              Pedido <strong>{ultimo.numero}</strong> confirmado ({precoBR(ultimo.total)} no {ultimo.pagamento === 'pix' ? 'Pix' : 'cartão'}). O estoque já foi atualizado.
            </div>
          )}
          {!loja.carrinho.length && <p className="text-tinta/60">Sua sacola está vazia.</p>}
          {loja.carrinho.map((i, idx) => {
            const p = porId(i.produtoId)!
            const cor = p.cores.find((c) => c.nome === i.cor)!
            return (
              <div key={idx} className="flex gap-4">
                <div className="size-20 shrink-0 rounded-lg bg-[#e8e7e2] grid place-items-center">
                  <Arte categoria={p.categoria} cor={cor.hex} className="w-4/5" />
                </div>
                <div className="flex-1 text-sm">
                  <p className="font-medium text-[15px]">{p.nome}</p>
                  <p className="text-tinta/60">{i.cor} · tamanho {i.tamanho} · {i.qtd} un.</p>
                  <p className="mt-1 font-semibold">{precoBR(p.preco * i.qtd)}</p>
                </div>
                <button onClick={() => loja.remover(idx)} className="text-sm text-tinta/50 hover:text-brasa self-start">remover</button>
              </div>
            )
          })}
        </div>
        {loja.carrinho.length > 0 && (
          <footer className="border-t border-linha px-6 py-5 space-y-3">
            <p className="text-sm text-tinta/70">{falta > 0 ? `Faltam ${precoBR(falta)} para o frete grátis` : 'Você ganhou frete grátis 🎉'}</p>
            <div className="h-1.5 rounded-full bg-linha overflow-hidden">
              <div className="h-full bg-brasa" style={{ width: `${Math.min(100, (sub / POLITICAS.freteGratisAcima) * 100)}%` }} />
            </div>
            <div className="flex justify-between text-lg">
              <span>Subtotal</span>
              <strong>{precoBR(sub)}</strong>
            </div>
            <button
              onClick={() => {
                loja.setCarrinhoAberto(false)
                perguntarNoChat('Quero fechar o pedido')
              }}
              className="w-full rounded-full bg-brasa text-white py-3.5 font-semibold hover:brightness-95"
            >
              Finalizar compra
            </button>
            <p className="text-xs text-center text-tinta/60">A Lia calcula o frete e gera o Pix ou o link do cartão.</p>
          </footer>
        )}
      </aside>
    </div>
  )
}
