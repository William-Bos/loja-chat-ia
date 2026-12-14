import { useCallback, useEffect, useRef, useState } from 'react'
import type { Acao, ItemCarrinho } from '../cerebro'
import { subtotalDe } from '../cerebro'
import { porId, precoBR } from '../dados/catalogo'
import { useLoja } from '../loja'
import { formatar, useConversa } from '../componentes/useConversa'

const ROTEIRO = ['Oi', 'Vocês têm tênis de corrida?', 'Calço 41, qual número pego?', 'Quero o 42 preto', 'Fechar pedido', '36015-200', 'Pix']

export function PaginaWhatsApp() {
  const loja = useLoja()
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([])
  const [humano, setHumano] = useState(false)
  const [texto, setTexto] = useState('')
  const fim = useRef<HTMLDivElement>(null)

  const aoAgir = useCallback(
    (a: Acao) => {
      if (a.tipo === 'adicionar') setCarrinho((c) => [...c, a.item])
      if (a.tipo === 'humano') setHumano(true)
      if (a.tipo === 'pedidoCriado') {
        loja.baixarEstoque(a.itens)
        loja.registrarPedido({ numero: a.numero, total: a.total, pagamento: a.pagamento, canal: 'whatsapp', itens: a.itens })
        setCarrinho([])
      }
    },
    [loja],
  )
  const { msgs, digitando, enviar } = useConversa('whatsapp', carrinho, aoAgir, 'Olá! Aqui é a Lia, da *Alinhavo Moda & Calçados* 👋\nComo posso te ajudar?')

  useEffect(() => { fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs, digitando])

  const passo = msgs.filter((m) => m.de === 'cliente').length
  const proxima = ROTEIRO[passo]

  return (
    <section className="max-w-6xl mx-auto px-5 pt-12 grid lg:grid-cols-[1fr_400px] gap-12 items-start">
      <div>
        <p className="text-sm uppercase tracking-[.2em] text-brasa font-semibold">Atendimento no WhatsApp</p>
        <h1 className="titulo-largo text-5xl sm:text-6xl text-mata mt-3">Um atendente só, no site e no WhatsApp</h1>
        <p className="mt-5 text-lg text-tinta/80 max-w-xl">
          O celular ao lado conversa com o mesmo atendente do chat do site. Ele lê o mesmo catálogo e o mesmo estoque, então a resposta é igual nos dois
          canais e o pedido feito aqui baixa o estoque da loja.
        </p>

        <ol className="mt-10 space-y-5">
          {[
            ['Entende o pedido', 'Reconhece produto, cor, tamanho, medida, CEP e forma de pagamento escritos do jeito que o cliente escreve.'],
            ['Confere no estoque', 'Toda resposta sobre preço, tamanho ou prazo sai dos dados da loja. A IA só deixa o texto natural e não inventa número.'],
            ['Vende até o fim', 'Coloca na sacola, calcula frete pelo CEP, gera o Pix ou o link do cartão e avisa a equipe.'],
            ['Chama uma pessoa', 'Quando o cliente pede ou quando não tem certeza duas vezes, passa para uma vendedora com o histórico.'],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-4">
              <span className="titulo-largo text-3xl text-brasa w-8">{i + 1}</span>
              <div>
                <p className="font-semibold text-[17px]">{t}</p>
                <p className="text-tinta/70">{d}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 rounded-2xl border border-linha bg-white p-6">
          <p className="font-semibold">Pedidos que chegaram na loja</p>
          {!loja.pedidos.length && <p className="mt-2 text-sm text-tinta/60">Nenhum pedido ainda. Siga o roteiro no celular para fechar um.</p>}
          <ul className="mt-3 divide-y divide-linha">
            {loja.pedidos.map((p) => (
              <li key={p.numero} className="py-3 flex flex-wrap gap-x-4 gap-y-1 text-sm items-center">
                <strong>{p.numero}</strong>
                <span className={'px-2 py-0.5 rounded text-xs font-semibold ' + (p.canal === 'whatsapp' ? 'bg-[#dcf8c6] text-[#0b5c36]' : 'bg-mata/10 text-mata')}>
                  {p.canal === 'whatsapp' ? 'WhatsApp' : 'Site'}
                </span>
                <span className="text-tinta/70">{p.itens.map((i) => `${porId(i.produtoId)?.nome} ${i.cor} ${i.tamanho}`).join(', ')}</span>
                <span className="ml-auto font-semibold">{precoBR(p.total)} · {p.pagamento === 'pix' ? 'Pix' : 'cartão'}</span>
              </li>
            ))}
          </ul>
          {humano && <p className="mt-3 text-sm rounded-lg bg-brasa/10 text-brasa px-3 py-2">Uma conversa do WhatsApp entrou na fila das vendedoras.</p>}
        </div>
      </div>

      <div className="lg:sticky lg:top-24">
        <div className="mx-auto w-[360px] max-w-full rounded-[44px] bg-[#111] p-3 shadow-[0_30px_60px_-20px_rgba(0,0,0,.5)]">
          <div className="rounded-[34px] overflow-hidden h-[680px] flex flex-col bg-[#efeae2]">
            <div className="bg-[#075e54] text-white px-4 pt-6 pb-3 flex items-center gap-3">
              <span className="size-9 rounded-full bg-mata grid place-items-center titulo-largo text-lg">A</span>
              <div className="leading-tight">
                <p className="font-semibold text-[15px]">Alinhavo Moda & Calçados</p>
                <p className="text-xs text-white/75">{digitando ? 'digitando…' : 'conta comercial'}</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5 text-[14px]" style={{ backgroundImage: 'radial-gradient(#d9d2c7 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
              {msgs.map((m) =>
                m.sistema ? (
                  <p key={m.id} className="text-center text-[12px] bg-[#fff5c4] text-[#54656f] rounded-md px-2 py-1 mx-auto w-fit my-2">{m.texto}</p>
                ) : (
                  <div key={m.id} className={m.de === 'cliente' ? 'flex justify-end' : 'flex'}>
                    <div className={'max-w-[82%] rounded-lg px-2.5 pt-1.5 pb-1 shadow-sm ' + (m.de === 'cliente' ? 'bg-[#d9fdd3] rounded-tr-none' : 'bg-white rounded-tl-none')}>
                      <span className="whitespace-pre-wrap break-words">{formatar(m.texto)}</span>
                      <span className="block text-right text-[10.5px] text-[#667781] -mt-0.5">
                        {m.hora}
                        {m.de === 'cliente' && <span className="text-[#53bdeb] ml-1">✓✓</span>}
                      </span>
                    </div>
                  </div>
                ),
              )}
              <div ref={fim} />
            </div>
            {carrinho.length > 0 && (
              <div className="bg-white/90 text-[12px] px-3 py-1.5 text-[#54656f] border-t border-black/5">
                🛍️ {carrinho.length} item na sacola · {precoBR(subtotalDe(carrinho))}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                enviar(texto)
                setTexto('')
              }}
              className="flex gap-2 p-2 bg-[#f0f2f5]"
            >
              <input
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Mensagem"
                aria-label="Mensagem no WhatsApp"
                className="flex-1 rounded-full bg-white px-4 py-2.5 outline-none text-[14px]"
              />
              <button className="size-10 rounded-full bg-[#00a884] text-white grid place-items-center" aria-label="Enviar">➤</button>
            </form>
          </div>
        </div>
        {proxima && (
          <button onClick={() => enviar(proxima)} disabled={digitando} className="mt-4 mx-auto block text-sm rounded-full border border-mata/30 px-4 py-2 text-mata hover:bg-mata hover:text-papel disabled:opacity-50">
            Enviar próxima do roteiro: “{proxima}”
          </button>
        )}
      </div>
    </section>
  )
}
