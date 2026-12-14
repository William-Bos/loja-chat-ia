import { useState } from 'react'
import { Arte } from '../componentes/Arte'
import { GRADES, NOMES_CATEGORIA, gradeDe, porId, precoBR } from '../dados/catalogo'
import { perguntarNoChat, useLoja } from '../loja'

export function PaginaProduto({ id }: { id: string }) {
  const p = porId(id)
  const loja = useLoja()
  const [cor, setCor] = useState(p?.cores[0].nome ?? '')
  const [tam, setTam] = useState<string>()
  const [aviso, setAviso] = useState('')
  if (!p) return <p className="max-w-6xl mx-auto px-5 py-20">Produto não encontrado.</p>

  const grade = gradeDe(p.categoria)
  const tamanhos = Object.keys(p.estoque[cor] ?? {}).length ? Object.keys(p.estoque[cor]) : GRADES[grade]
  const hex = p.cores.find((c) => c.nome === cor)?.hex ?? p.cores[0].hex
  const qtd = tam ? (p.estoque[cor]?.[tam] ?? 0) : undefined
  const perguntaTamanho =
    grade === 'calcado' ? `Calço 38, qual número pego no ${p.nome}?`
    : grade === 'calca' ? `Minha cintura é 78 cm, qual tamanho da ${p.nome}?`
    : `Tenho 1,70 e 68 kg, qual tamanho ${p.categoria === 'vestido' ? 'do' : 'da'} ${p.nome}?`

  return (
    <section className="max-w-6xl mx-auto px-5 pt-8">
      <p className="text-sm text-tinta/60">
        <a href="#/" className="hover:underline">Início</a> / <a href={`#/categoria/${p.categoria}`} className="hover:underline">{NOMES_CATEGORIA[p.categoria]}</a>
      </p>
      <div className="mt-6 grid md:grid-cols-2 gap-10">
        <div className="rounded-2xl bg-[#e8e7e2] aspect-square grid place-items-center">
          <Arte categoria={p.categoria} cor={hex} className="w-3/4" />
        </div>
        <div>
          <h1 className="titulo-largo text-5xl text-mata">{p.nome}</h1>
          <p className="mt-4 text-2xl">
            <strong>{precoBR(p.preco)}</strong>
            {p.precoAntigo && <span className="ml-3 text-lg text-tinta/50 line-through">{precoBR(p.precoAntigo)}</span>}
          </p>
          <p className="text-sm text-tinta/70">{precoBR(p.preco * 0.95)} no Pix ou 6x de {precoBR(p.preco / 6)} sem juros</p>

          <p className="mt-8 text-sm font-semibold">Cor: <span className="font-normal">{cor}</span></p>
          <div className="mt-2 flex gap-2">
            {p.cores.map((c) => (
              <button
                key={c.nome}
                onClick={() => {
                  setCor(c.nome)
                  setTam(undefined)
                }}
                aria-label={c.nome}
                className={'size-10 rounded-full border-2 ' + (c.nome === cor ? 'border-mata ring-2 ring-offset-2 ring-mata/30' : 'border-black/10')}
                style={{ background: c.hex }}
              />
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm font-semibold">Tamanho</p>
            <button onClick={() => perguntarNoChat(perguntaTamanho)} className="text-sm text-brasa font-medium underline underline-offset-4">
              Qual meu tamanho? Pergunte à Lia
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {tamanhos.map((t) => {
              const n = p.estoque[cor]?.[t] ?? 0
              return (
                <button
                  key={t}
                  disabled={n === 0}
                  onClick={() => setTam(t)}
                  className={
                    'min-w-12 h-12 px-3 rounded-lg border text-[15px] ' +
                    (n === 0 ? 'border-linha text-tinta/30 line-through cursor-not-allowed' : t === tam ? 'border-mata bg-mata text-papel' : 'border-tinta/25 hover:border-mata')
                  }
                >
                  {t}
                </button>
              )
            })}
          </div>
          <p className="mt-2 h-5 text-sm text-brasa">{qtd !== undefined && qtd <= 2 ? (qtd === 1 ? 'Última peça!' : `Só ${qtd} em estoque`) : ''}</p>

          <button
            disabled={!tam}
            onClick={() => {
              loja.adicionar({ produtoId: p.id, cor, tamanho: tam!, qtd: 1 })
              setAviso('Adicionado à sacola.')
              loja.setCarrinhoAberto(true)
            }}
            className="mt-3 w-full rounded-full bg-brasa text-white py-4 font-semibold disabled:opacity-40 hover:brightness-95"
          >
            {tam ? 'Adicionar à sacola' : 'Escolha o tamanho'}
          </button>
          {aviso && <p className="mt-2 text-sm text-mata">{aviso}</p>}

          <dl className="mt-10 border-t border-linha divide-y divide-linha text-[15px]">
            {[
              ['Descrição', p.descricao],
              ['Tecido', p.tecido],
              ['Caimento', p.caimento],
              ['Troca', 'Grátis em até 30 dias, pelo correio ou na loja.'],
            ].map(([k, v]) => (
              <div key={k} className="py-3 grid grid-cols-[110px_1fr] gap-3">
                <dt className="text-tinta/60">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
