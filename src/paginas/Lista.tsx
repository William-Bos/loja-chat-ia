import { Cartao } from '../componentes/Cartao'
import { NOMES_CATEGORIA, PRODUTOS, gradeDe, type Categoria } from '../dados/catalogo'

type Filtro = Categoria | 'roupas' | 'calcados' | 'promocoes'

const TITULOS: Record<string, string> = { roupas: 'Roupas', calcados: 'Calçados', promocoes: 'Promoções' }

export function Lista({ filtro }: { filtro: Filtro }) {
  const itens = PRODUTOS.filter((p) =>
    filtro === 'roupas' ? gradeDe(p.categoria) !== 'calcado'
    : filtro === 'calcados' ? gradeDe(p.categoria) === 'calcado'
    : filtro === 'promocoes' ? !!p.precoAntigo
    : p.categoria === filtro,
  )
  return (
    <section className="max-w-6xl mx-auto px-5 pt-12">
      <h1 className="titulo-largo text-6xl text-mata">{TITULOS[filtro] ?? NOMES_CATEGORIA[filtro as Categoria]}</h1>
      <p className="mt-2 text-tinta/60">{itens.length} peças</p>
      <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
        {itens.map((p, i) => (
          <Cartao key={p.id} p={p} i={i} />
        ))}
      </div>
    </section>
  )
}
