import { ChatSite } from './componentes/ChatSite'
import { Carrinho } from './componentes/Carrinho'
import { NOMES_CATEGORIA, type Categoria } from './dados/catalogo'
import { totalItens, useLoja, useRota } from './loja'
import { Inicio } from './paginas/Inicio'
import { Lista } from './paginas/Lista'
import { PaginaProduto } from './paginas/Produto'
import { PaginaWhatsApp } from './paginas/WhatsApp'

const MENU: [string, string][] = [
  ['#/categoria/roupas', 'Roupas'],
  ['#/categoria/calcados', 'Calçados'],
  ['#/categoria/promocoes', 'Promoções'],
  ['#/whatsapp', 'Atendimento no WhatsApp'],
]

export default function App() {
  const rota = useRota()
  const loja = useLoja()
  const [, secao, param] = rota.split('/')

  let pagina = <Inicio />
  if (secao === 'produto' && param) pagina = <PaginaProduto id={param} />
  else if (secao === 'categoria') pagina = <Lista filtro={(param as Categoria | 'roupas' | 'calcados' | 'promocoes') ?? 'roupas'} />
  else if (secao === 'whatsapp') pagina = <PaginaWhatsApp />

  return (
    <div className="min-h-dvh flex flex-col">
      <div className="bg-mata text-papel text-[13px] text-center py-2 px-4">
        Frete grátis acima de R$ 299 · 5% off no Pix · troca grátis em 30 dias
      </div>
      <header className="sticky top-0 z-40 bg-papel/95 backdrop-blur border-b border-linha">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center gap-6">
          <a href="#/" className="flex items-baseline gap-1.5">
            <span className="titulo-largo text-[28px] text-mata">Alinhavo</span>
            <span className="hidden sm:inline text-xs uppercase tracking-[.18em] text-tinta/60">moda & calçados</span>
          </a>
          <nav className="hidden md:flex gap-5 text-[15px] ml-4">
            {MENU.map(([href, nome]) => (
              <a key={href} href={href} className={'hover:text-brasa transition-colors ' + (rota === href.slice(1) ? 'text-brasa font-medium' : '')}>
                {nome}
              </a>
            ))}
          </nav>
          <button
            onClick={() => loja.setCarrinhoAberto(true)}
            className="ml-auto flex items-center gap-2 rounded-full border border-tinta/20 px-4 py-2 text-[15px] hover:border-mata"
          >
            Sacola
            <span className="min-w-6 h-6 px-1.5 rounded-full bg-brasa text-white text-sm grid place-items-center">{totalItens(loja.carrinho)}</span>
          </button>
        </div>
        <nav className="md:hidden flex gap-4 overflow-x-auto px-5 pb-3 text-sm">
          {MENU.map(([href, nome]) => (
            <a key={href} href={href} className="shrink-0">
              {nome}
            </a>
          ))}
        </nav>
      </header>

      <main className="flex-1">{pagina}</main>

      <footer className="bg-tinta text-papel/80 mt-24">
        <div className="max-w-6xl mx-auto px-5 py-12 grid gap-8 sm:grid-cols-3 text-sm">
          <div>
            <p className="titulo-largo text-3xl text-papel">Alinhavo</p>
            <p className="mt-2">Rua Halfeld, 640, Centro<br />Juiz de Fora (MG)</p>
          </div>
          <div>
            <p className="text-papel font-semibold mb-2">Categorias</p>
            {(Object.keys(NOMES_CATEGORIA) as Categoria[]).slice(0, 6).map((c) => (
              <a key={c} href={`#/categoria/${c}`} className="block hover:text-papel">
                {NOMES_CATEGORIA[c]}
              </a>
            ))}
          </div>
          <div>
            <p className="text-papel font-semibold mb-2">Atendimento</p>
            <p>Lia responde 24 h pelo site e WhatsApp. Vendedoras de segunda a sábado, das 9h às 19h.</p>
            <a href="#/whatsapp" className="inline-block mt-3 underline underline-offset-4 hover:text-papel">
              Ver como funciona no WhatsApp
            </a>
          </div>
        </div>
      </footer>

      <Carrinho />
      {secao !== 'whatsapp' && <ChatSite />}
    </div>
  )
}
