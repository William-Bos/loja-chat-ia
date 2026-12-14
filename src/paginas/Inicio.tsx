import { Arte } from '../componentes/Arte'
import { Cartao } from '../componentes/Cartao'
import { PRODUTOS } from '../dados/catalogo'
import { perguntarNoChat } from '../loja'

const PERGUNTAS = [
  'Tenho 1,65 e 58 kg, qual tamanho do vestido midi?',
  'Calço 39, qual número pego no tênis de corrida?',
  'O que vocês têm para casamento até R$ 260?',
  'Meu CEP é 30140-071, quanto fica o frete?',
]

export function Inicio() {
  return (
    <>
      <section className="max-w-6xl mx-auto px-5 pt-10 sm:pt-16 grid lg:grid-cols-[1.1fr_1fr] gap-10 items-center">
        <div>
          <p className="text-sm uppercase tracking-[.2em] text-brasa font-semibold">Coleção de verão</p>
          <h1 className="titulo-largo text-[64px] sm:text-[96px] mt-3 text-mata">
            Roupa boa,<br />no seu tamanho.
          </h1>
          <p className="mt-6 text-lg max-w-md text-tinta/80">
            Linho, algodão e couro de verdade. Não sabe seu número? A Lia olha o estoque e te diz na hora, aqui no site ou no WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#/categoria/roupas" className="rounded-full bg-mata text-papel px-6 py-3.5 font-semibold hover:bg-[#1f4038]">
              Ver roupas
            </a>
            <a href="#/categoria/calcados" className="rounded-full border border-mata text-mata px-6 py-3.5 font-semibold hover:bg-mata hover:text-papel">
              Ver calçados
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            ['vestido', '#b5553a', '#efe2da'],
            ['tenis', '#f4f3ef', '#dfe3df'],
            ['camisa', '#d8c6a5', '#e7e7e2'],
            ['bota', '#a8652e', '#e9e3dc'],
          ].map(([cat, cor, fundo], i) => (
            <div key={cat} className={'rounded-2xl grid place-items-center aspect-square ' + (i % 2 ? 'translate-y-6' : '')} style={{ background: fundo }}>
              <Arte categoria={cat as 'vestido'} cor={cor} className="w-3/4" />
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 mt-24">
        <div className="text-mata costura" />
        <div className="py-10 grid md:grid-cols-[1fr_1.4fr] gap-8 items-start">
          <div>
            <h2 className="titulo-largo text-4xl sm:text-5xl text-mata">Pergunte como perguntaria no balcão</h2>
            <p className="mt-4 text-tinta/75">
              A Lia consulta o estoque de cada cor e tamanho, sugere o número certo pela sua medida e coloca a peça na sacola. Quando a dúvida é
              mais delicada, chama uma vendedora.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {PERGUNTAS.map((p) => (
              <button
                key={p}
                onClick={() => perguntarNoChat(p)}
                className="text-left rounded-xl bg-white border border-linha p-4 hover:border-brasa transition-colors group"
              >
                <span className="text-[15px]">“{p}”</span>
                <span className="block mt-2 text-sm text-brasa font-medium group-hover:underline underline-offset-4">Perguntar à Lia →</span>
              </button>
            ))}
          </div>
        </div>
        <div className="text-mata costura" />
      </section>

      <section className="max-w-6xl mx-auto px-5 mt-16">
        <div className="flex items-end justify-between">
          <h2 className="titulo-largo text-4xl text-mata">Mais vendidos</h2>
          <a href="#/categoria/roupas" className="text-sm underline underline-offset-4">ver tudo</a>
        </div>
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {[PRODUTOS[5], PRODUTOS[9], PRODUTOS[2], PRODUTOS[8], PRODUTOS[3], PRODUTOS[12], PRODUTOS[0], PRODUTOS[11]].map((p, i) => (
            <Cartao key={p.id} p={p} i={i} />
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 mt-24">
        <div className="rounded-3xl bg-mata text-papel p-8 sm:p-12 grid md:grid-cols-[1.3fr_1fr] gap-8 items-center">
          <div>
            <p className="text-sm uppercase tracking-[.2em] text-brasa font-semibold">Também no WhatsApp</p>
            <h2 className="titulo-largo text-4xl sm:text-5xl mt-3">A mesma Lia, no seu celular</h2>
            <p className="mt-4 text-papel/80 max-w-lg">
              Mande mensagem para (32) 3215-0640. Ela responde com as mesmas informações do site: estoque, tamanho, frete e pedido com Pix.
            </p>
          </div>
          <a href="#/whatsapp" className="justify-self-start md:justify-self-end rounded-full bg-brasa text-white px-6 py-3.5 font-semibold hover:brightness-95">
            Ver conversa no WhatsApp
          </a>
        </div>
      </section>
    </>
  )
}
