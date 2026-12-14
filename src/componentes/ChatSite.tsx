import { useCallback, useEffect, useRef, useState } from 'react'
import type { Acao } from '../cerebro'
import { porId, precoBR } from '../dados/catalogo'
import { useLoja } from '../loja'
import { Arte } from './Arte'
import { formatar, useConversa } from './useConversa'

export function ChatSite() {
  const loja = useLoja()
  const [aberto, setAberto] = useState(false)
  const [texto, setTexto] = useState('')
  const fim = useRef<HTMLDivElement>(null)

  const aoAgir = useCallback(
    (a: Acao) => {
      if (a.tipo === 'adicionar') loja.adicionar(a.item)
      if (a.tipo === 'abrirCarrinho') loja.setCarrinhoAberto(true)
      if (a.tipo === 'pedidoCriado') {
        loja.baixarEstoque(a.itens)
        loja.registrarPedido({ numero: a.numero, total: a.total, pagamento: a.pagamento, canal: 'site', itens: a.itens })
        loja.limpar()
      }
    },
    [loja],
  )

  const { msgs, digitando, enviar } = useConversa(
    'site',
    loja.carrinho,
    aoAgir,
    'Oi! Eu sou a Lia, da Alinhavo. Te ajudo a achar a peça certa, acertar o tamanho e fechar o pedido por aqui mesmo.',
  )

  useEffect(() => {
    const f = (e: Event) => {
      setAberto(true)
      enviar((e as CustomEvent<string>).detail)
    }
    window.addEventListener('alinhavo:chat', f)
    return () => window.removeEventListener('alinhavo:chat', f)
  }, [enviar])

  useEffect(() => { fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs, digitando, aberto])

  const ultima = msgs[msgs.length - 1]

  return (
    <>
      {aberto && (
        <section
          aria-label="Chat de atendimento"
          className="fixed z-50 bottom-0 right-0 sm:bottom-24 sm:right-6 w-full sm:w-[380px] h-[100dvh] sm:h-[600px] sm:max-h-[calc(100dvh-8rem)] bg-white sm:rounded-2xl shadow-[0_24px_60px_-12px_rgba(22,32,28,.35)] border border-linha flex flex-col overflow-hidden"
        >
          <header className="flex items-center gap-3 px-4 py-3 bg-mata text-papel">
            <div className="size-9 rounded-full bg-brasa grid place-items-center font-titulo font-bold">L</div>
            <div className="flex-1 leading-tight">
              <p className="font-semibold">Lia · Alinhavo</p>
              <p className="text-xs text-papel/70 flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-[#7ed99b]" /> responde na hora · vendedoras das 9h às 19h
              </p>
            </div>
            <button onClick={() => setAberto(false)} className="p-2 -mr-2 rounded hover:bg-white/10" aria-label="Fechar chat">
              ✕
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3 bg-[#f7f7f5]">
            {msgs.map((m) =>
              m.sistema ? (
                <p key={m.id} className="text-center text-xs text-tinta/60 bg-white border border-linha rounded-full py-1 px-3 mx-auto w-fit">
                  {m.texto}
                </p>
              ) : (
                <div key={m.id} className={m.de === 'cliente' ? 'flex justify-end' : ''}>
                  <div
                    className={
                      'max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-snug ' +
                      (m.de === 'cliente' ? 'bg-mata text-papel rounded-br-md' : 'bg-white border border-linha rounded-bl-md')
                    }
                  >
                    {formatar(m.texto)}
                  </div>
                  {m.produtos && (
                    <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                      {m.produtos.map((id) => {
                        const p = porId(id)!
                        return (
                          <a key={id} href={`#/produto/${id}`} className="shrink-0 w-36 bg-white border border-linha rounded-xl p-2 hover:border-mata transition-colors">
                            <div className="aspect-square rounded-lg bg-[#eeede9] grid place-items-center">
                              <Arte categoria={p.categoria} cor={p.cores[0].hex} className="w-4/5" />
                            </div>
                            <p className="mt-1.5 text-xs font-medium leading-tight line-clamp-2">{p.nome}</p>
                            <p className="text-xs text-tinta/70">{precoBR(p.preco)}</p>
                          </a>
                        )
                      })}
                    </div>
                  )}
                </div>
              ),
            )}
            {digitando && (
              <div className="bg-white border border-linha rounded-2xl rounded-bl-md px-4 py-3 w-fit flex gap-1" aria-label="digitando">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-1.5 rounded-full bg-tinta/40 animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </div>
            )}
            <div ref={fim} />
          </div>

          {!digitando && ultima.de === 'loja' && ultima.sugestoes && (
            <div className="flex gap-1.5 overflow-x-auto px-3 py-2 border-t border-linha bg-white">
              {ultima.sugestoes.map((s) => (
                <button key={s} onClick={() => enviar(s)} className="shrink-0 text-[13px] px-3 py-1.5 rounded-full border border-mata/30 text-mata hover:bg-mata hover:text-papel transition-colors">
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault()
              enviar(texto)
              setTexto('')
            }}
            className="flex gap-2 p-3 border-t border-linha bg-white"
          >
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escreva sua dúvida…"
              aria-label="Mensagem"
              className="flex-1 rounded-full border border-linha px-4 py-2.5 text-[15px] outline-none focus:border-mata"
            />
            <button className="rounded-full bg-brasa text-white px-4 font-semibold hover:brightness-95" aria-label="Enviar">
              ➤
            </button>
          </form>
        </section>
      )}

      <button
        onClick={() => setAberto((v) => !v)}
        className={(aberto ? 'hidden sm:flex' : 'flex') + ' fixed z-50 bottom-5 right-5 sm:right-6 items-center gap-2 rounded-full bg-mata text-papel pl-3 pr-5 py-3 shadow-lg hover:bg-[#1f4038] transition-colors'}
      >
        <span className="size-8 rounded-full bg-brasa grid place-items-center font-titulo font-bold">L</span>
        <span className="font-semibold">{aberto ? 'Fechar' : 'Dúvidas? Fale com a Lia'}</span>
      </button>
    </>
  )
}
