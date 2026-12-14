// Ilustrações planas das peças (no lugar de fotos), pintadas na cor escolhida.
import type { Categoria } from '../dados/catalogo'

function sombra(hex: string, f = 0.82): string {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f))
  return `rgb(${c.join(',')})`
}

const FORMAS: Record<Categoria, (cor: string, s: string) => React.ReactNode> = {
  camiseta: (c, s) => (
    <>
      <path d="M70 40 L40 52 L22 86 L44 96 L54 78 L54 162 L146 162 L146 78 L156 96 L178 86 L160 52 L130 40 Q100 58 70 40Z" fill={c} />
      <path d="M70 40 Q100 58 130 40 Q100 66 70 40Z" fill={s} />
      <path d="M54 150 H146" stroke={s} strokeWidth="3" />
    </>
  ),
  camisa: (c, s) => (
    <>
      <path d="M72 36 L40 50 L28 150 L50 154 L56 84 L58 166 L142 166 L144 84 L150 154 L172 150 L160 50 L128 36 L100 52Z" fill={c} />
      <path d="M72 36 L100 52 L88 66Z M128 36 L100 52 L112 66Z" fill={s} />
      <path d="M100 52 V166" stroke={s} strokeWidth="2" />
      {[76, 98, 120, 142].map((y) => <circle key={y} cx="104" cy={y} r="2.4" fill={s} />)}
      <rect x="114" y="78" width="18" height="16" rx="2" fill="none" stroke={s} strokeWidth="2" />
    </>
  ),
  calca: (c, s) => (
    <>
      <path d="M62 30 H138 L148 170 H110 L100 78 L90 170 H52Z" fill={c} />
      <rect x="62" y="30" width="76" height="12" fill={s} />
      <path d="M100 42 V78" stroke={s} strokeWidth="2" />
      <path d="M70 48 Q80 60 92 50 M130 48 Q120 60 108 50" stroke={s} strokeWidth="2" fill="none" />
    </>
  ),
  vestido: (c, s) => (
    <>
      <path d="M80 26 L76 60 Q70 70 74 82 L42 172 H158 L126 82 Q130 70 124 60 L120 26 L108 28 L100 50 L92 28Z" fill={c} />
      <path d="M72 84 Q100 92 128 84 L127 92 Q100 100 73 92Z" fill={s} />
      <path d="M100 92 L94 120 M100 92 L106 120" stroke={s} strokeWidth="2.5" />
    </>
  ),
  jaqueta: (c, s) => (
    <>
      <path d="M68 34 L36 50 L24 156 L48 160 L56 86 L56 164 L144 164 L144 86 L152 160 L176 156 L164 50 L132 34 L100 46Z" fill={c} />
      <path d="M68 34 L100 46 L84 74Z M132 34 L100 46 L116 74Z" fill={s} />
      <path d="M100 46 V164 M56 112 H144" stroke={s} strokeWidth="2" />
      <rect x="64" y="84" width="24" height="18" rx="2" fill={s} />
      <rect x="112" y="84" width="24" height="18" rx="2" fill={s} />
    </>
  ),
  moletom: (c, s) => (
    <>
      <path d="M70 38 L38 52 L22 150 Q22 160 34 160 L46 160 L56 90 L56 154 L144 154 L144 90 L154 160 L166 160 Q178 160 178 150 L162 52 L130 38 Q100 56 70 38Z" fill={c} />
      <path d="M70 38 Q100 56 130 38 Q100 64 70 38Z" fill={s} />
      <rect x="56" y="148" width="88" height="14" rx="3" fill={s} />
      <rect x="20" y="152" width="28" height="10" rx="3" fill={s} />
      <rect x="152" y="152" width="28" height="10" rx="3" fill={s} />
    </>
  ),
  tenis: (c, s) => (
    <>
      <path d="M26 128 Q24 98 44 92 L80 84 Q96 66 112 74 L130 96 Q170 104 176 128 Z" fill={c} />
      <path d="M22 128 H180 Q182 146 168 146 H34 Q20 146 22 128Z" fill={s} />
      <path d="M86 90 L118 100 M90 82 L122 92 M96 76 L124 86" stroke={s} strokeWidth="2.5" />
      <path d="M34 112 Q70 116 110 110" stroke={s} strokeWidth="2" fill="none" />
    </>
  ),
  sandalia: (c, s) => (
    <>
      <path d="M24 136 Q24 120 46 118 H170 Q182 120 180 134 Q178 146 164 146 H40 Q24 146 24 136Z" fill={s} />
      <path d="M52 118 Q70 70 112 92 M80 118 Q100 82 140 104 M120 118 Q140 96 160 112" stroke={c} strokeWidth="10" fill="none" strokeLinecap="round" />
      <circle cx="140" cy="104" r="5" fill={s} />
    </>
  ),
  bota: (c, s) => (
    <>
      <path d="M70 30 H118 L120 104 Q168 108 176 136 L176 142 H40 L44 110 Q56 92 60 60Z" fill={c} />
      <path d="M118 50 Q100 64 120 92 L120 50Z" fill={s} />
      <path d="M38 142 H178 Q180 158 166 158 H48 Q36 158 38 142Z" fill={s} />
      <rect x="66" y="28" width="56" height="8" rx="3" fill={s} />
    </>
  ),
}

export function Arte({ categoria, cor, className }: { categoria: Categoria; cor: string; className?: string }) {
  const s = sombra(cor, cor.toLowerCase() === '#f4f3ef' ? 0.8 : 0.72)
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-hidden="true">
      {FORMAS[categoria](cor, s)}
    </svg>
  )
}
