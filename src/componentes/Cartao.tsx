import { type Produto, precoBR } from '../dados/catalogo'
import { Arte } from './Arte'

const FUNDOS = ['#e8e7e2', '#e3e6e2', '#ebe6e1', '#e2e5e8']

export function Cartao({ p, i = 0 }: { p: Produto; i?: number }) {
  return (
    <a href={`#/produto/${p.id}`} className="group block">
      <div className="relative aspect-[4/5] rounded-xl grid place-items-center overflow-hidden" style={{ background: FUNDOS[i % FUNDOS.length] }}>
        <Arte categoria={p.categoria} cor={p.cores[0].hex} className="w-3/4 transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-2" />
        {p.precoAntigo && (
          <span className="absolute top-3 left-3 bg-brasa text-white text-xs font-semibold px-2 py-1 rounded">
            -{Math.round((1 - p.preco / p.precoAntigo) * 100)}%
          </span>
        )}
        <div className="absolute bottom-3 left-3 flex gap-1">
          {p.cores.map((c) => (
            <span key={c.nome} title={c.nome} className="size-3.5 rounded-full border border-black/15" style={{ background: c.hex }} />
          ))}
        </div>
      </div>
      <p className="mt-3 text-[15px] leading-snug group-hover:text-brasa transition-colors">{p.nome}</p>
      <p className="text-[15px]">
        <span className="font-semibold">{precoBR(p.preco)}</span>
        {p.precoAntigo && <span className="ml-2 text-sm text-tinta/50 line-through">{precoBR(p.precoAntigo)}</span>}
      </p>
      <p className="text-xs text-tinta/60">ou {precoBR(p.preco * 0.95)} no Pix</p>
    </a>
  )
}
