// Catálogo fictício da Alinhavo Moda & Calçados.
// O chat (site e WhatsApp) só responde com base nestes dados.

export type Categoria =
  | 'camiseta'
  | 'camisa'
  | 'calca'
  | 'vestido'
  | 'jaqueta'
  | 'moletom'
  | 'tenis'
  | 'sandalia'
  | 'bota'

export type Grade = 'roupa' | 'calca' | 'calcado'

export interface Cor {
  nome: string
  hex: string
}

export interface Produto {
  id: string
  nome: string
  categoria: Categoria
  publico: 'feminino' | 'masculino' | 'unissex'
  preco: number
  precoAntigo?: number
  cores: Cor[]
  /** estoque[cor][tamanho] = unidades */
  estoque: Record<string, Record<string, number>>
  descricao: string
  tecido: string
  caimento: 'justo' | 'regular' | 'amplo' | 'forma pequena' | 'forma normal'
  ocasioes: string[]
}

export const GRADES: Record<Grade, string[]> = {
  roupa: ['PP', 'P', 'M', 'G', 'GG'],
  calca: ['36', '38', '40', '42', '44', '46'],
  calcado: ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44'],
}

export function gradeDe(c: Categoria): Grade {
  if (c === 'calca') return 'calca'
  if (c === 'tenis' || c === 'sandalia' || c === 'bota') return 'calcado'
  return 'roupa'
}

export const NOMES_CATEGORIA: Record<Categoria, string> = {
  camiseta: 'Camisetas',
  camisa: 'Camisas',
  calca: 'Calças',
  vestido: 'Vestidos',
  jaqueta: 'Jaquetas',
  moletom: 'Moletons',
  tenis: 'Tênis',
  sandalia: 'Sandálias',
  bota: 'Botas',
}

// Gera estoque determinístico com alguns tamanhos esgotados (para o chat ter o que avisar).
function est(cores: string[], tamanhos: string[], esgotados: string[] = [], base = 4): Record<string, Record<string, number>> {
  const r: Record<string, Record<string, number>> = {}
  cores.forEach((cor, i) => {
    r[cor] = {}
    tamanhos.forEach((t, j) => {
      const chave = `${cor}:${t}`
      r[cor][t] = esgotados.includes(chave) || esgotados.includes(`*:${t}`) ? 0 : ((i * 3 + j * 5 + base) % 7) + 1
    })
  })
  return r
}

const C = {
  preto: { nome: 'preto', hex: '#1d1d1f' },
  branco: { nome: 'branco', hex: '#f4f3ef' },
  areia: { nome: 'areia', hex: '#d8c6a5' },
  oliva: { nome: 'oliva', hex: '#6b6f3a' },
  azul: { nome: 'azul-marinho', hex: '#223a5e' },
  jeans: { nome: 'jeans médio', hex: '#5b7aa0' },
  terracota: { nome: 'terracota', hex: '#b5553a' },
  vinho: { nome: 'vinho', hex: '#6d2335' },
  cinza: { nome: 'cinza mescla', hex: '#a3a6a8' },
  caramelo: { nome: 'caramelo', hex: '#a8652e' },
  verde: { nome: 'verde-musgo', hex: '#3e5a46' },
}

const R = GRADES.roupa
const CA = GRADES.calca
const CL = GRADES.calcado

export const PRODUTOS: Produto[] = [
  {
    id: 'camiseta-algodao-pima',
    nome: 'Camiseta Algodão Pima',
    categoria: 'camiseta',
    publico: 'unissex',
    preco: 89.9,
    cores: [C.branco, C.preto, C.oliva],
    estoque: est(['branco', 'preto', 'oliva'], R, ['oliva:GG', 'preto:PP']),
    descricao: 'Camiseta básica de gola careca, toque macio e costura reforçada no ombro.',
    tecido: '100% algodão pima, 160 g/m²',
    caimento: 'regular',
    ocasioes: ['dia a dia', 'trabalho'],
  },
  {
    id: 'camiseta-oversized-listrada',
    nome: 'Camiseta Oversized Listrada',
    categoria: 'camiseta',
    publico: 'unissex',
    preco: 99.9,
    cores: [C.azul, C.terracota],
    estoque: est(['azul-marinho', 'terracota'], R, ['terracota:P', 'terracota:PP']),
    descricao: 'Modelagem ampla, ombro caído e listras fio tinto que não desbotam.',
    tecido: '100% algodão, 180 g/m²',
    caimento: 'amplo',
    ocasioes: ['dia a dia', 'passeio'],
  },
  {
    id: 'camisa-linho-manga-longa',
    nome: 'Camisa de Linho Manga Longa',
    categoria: 'camisa',
    publico: 'masculino',
    preco: 219.9,
    precoAntigo: 259.9,
    cores: [C.branco, C.areia, C.azul],
    estoque: est(['branco', 'areia', 'azul-marinho'], R, ['azul-marinho:GG']),
    descricao: 'Camisa fresca para calor, botões de madrepérola e bolso no peito.',
    tecido: '55% linho, 45% viscose',
    caimento: 'regular',
    ocasioes: ['trabalho', 'casamento', 'festa', 'passeio'],
  },
  {
    id: 'calca-jeans-reta',
    nome: 'Calça Jeans Reta',
    categoria: 'calca',
    publico: 'feminino',
    preco: 189.9,
    cores: [C.jeans, C.preto],
    estoque: est(['jeans médio', 'preto'], CA, ['preto:46', 'jeans médio:36']),
    descricao: 'Cintura alta e perna reta, com elastano para não apertar ao sentar.',
    tecido: '98% algodão, 2% elastano',
    caimento: 'regular',
    ocasioes: ['dia a dia', 'trabalho'],
  },
  {
    id: 'calca-alfaiataria-pregas',
    nome: 'Calça Alfaiataria com Pregas',
    categoria: 'calca',
    publico: 'masculino',
    preco: 249.9,
    cores: [C.areia, C.preto, C.oliva],
    estoque: est(['areia', 'preto', 'oliva'], CA, ['areia:38', 'oliva:44', 'oliva:46']),
    descricao: 'Pregas frontais, barra italiana e cós com regulagem lateral.',
    tecido: 'Sarja de viscose com linho',
    caimento: 'regular',
    ocasioes: ['trabalho', 'casamento', 'festa'],
  },
  {
    id: 'vestido-midi-viscose',
    nome: 'Vestido Midi de Viscose',
    categoria: 'vestido',
    publico: 'feminino',
    preco: 229.9,
    cores: [C.terracota, C.verde, C.preto],
    estoque: est(['terracota', 'verde-musgo', 'preto'], R, ['terracota:M', 'verde-musgo:PP']),
    descricao: 'Comprimento midi, decote V e amarração na cintura. Não marca e não amassa fácil.',
    tecido: '100% viscose',
    caimento: 'regular',
    ocasioes: ['festa', 'casamento', 'passeio'],
  },
  {
    id: 'vestido-chemise-linho',
    nome: 'Vestido Chemise de Linho',
    categoria: 'vestido',
    publico: 'feminino',
    preco: 259.9,
    cores: [C.areia, C.branco],
    estoque: est(['areia', 'branco'], R, ['branco:G', 'branco:GG']),
    descricao: 'Chemise com botões até a barra e cinto do mesmo tecido.',
    tecido: '60% linho, 40% viscose',
    caimento: 'amplo',
    ocasioes: ['trabalho', 'passeio', 'dia a dia'],
  },
  {
    id: 'jaqueta-jeans-classica',
    nome: 'Jaqueta Jeans Clássica',
    categoria: 'jaqueta',
    publico: 'unissex',
    preco: 279.9,
    cores: [C.jeans, C.preto],
    estoque: est(['jeans médio', 'preto'], R, ['preto:PP']),
    descricao: 'Jaqueta trucker com bolsos de lapela. Fica boa por cima de vestido ou camiseta.',
    tecido: '100% algodão (jeans 12 oz)',
    caimento: 'regular',
    ocasioes: ['dia a dia', 'passeio', 'viagem'],
  },
  {
    id: 'moletom-careca-felpado',
    nome: 'Moletom Careca Felpado',
    categoria: 'moletom',
    publico: 'unissex',
    preco: 179.9,
    precoAntigo: 209.9,
    cores: [C.cinza, C.verde, C.vinho],
    estoque: est(['cinza mescla', 'verde-musgo', 'vinho'], R, ['vinho:G', 'vinho:GG']),
    descricao: 'Moletom pesado por dentro, punho canelado e gola que não deforma.',
    tecido: '80% algodão, 20% poliéster, felpado',
    caimento: 'amplo',
    ocasioes: ['dia a dia', 'viagem', 'frio'],
  },
  {
    id: 'tenis-couro-branco',
    nome: 'Tênis de Couro Branco',
    categoria: 'tenis',
    publico: 'unissex',
    preco: 299.9,
    cores: [C.branco, C.preto],
    estoque: est(['branco', 'preto'], CL, ['branco:39', 'preto:34', 'preto:35']),
    descricao: 'Tênis casual de couro legítimo, sola costurada e palmilha de látex.',
    tecido: 'Couro bovino, forro em algodão',
    caimento: 'forma normal',
    ocasioes: ['dia a dia', 'trabalho', 'passeio'],
  },
  {
    id: 'tenis-corrida-leve',
    nome: 'Tênis de Corrida Leve',
    categoria: 'tenis',
    publico: 'unissex',
    preco: 349.9,
    cores: [C.cinza, C.preto],
    estoque: est(['cinza mescla', 'preto'], CL, ['cinza mescla:42', 'cinza mescla:43']),
    descricao: 'Cabedal respirável e entressola com amortecimento para treinos de até 10 km.',
    tecido: 'Tela em malha, entressola EVA',
    caimento: 'forma pequena',
    ocasioes: ['academia', 'corrida', 'esporte'],
  },
  {
    id: 'sandalia-tiras-couro',
    nome: 'Sandália de Tiras em Couro',
    categoria: 'sandalia',
    publico: 'feminino',
    preco: 159.9,
    cores: [C.caramelo, C.preto],
    estoque: est(['caramelo', 'preto'], CL.slice(0, 8), ['caramelo:36']),
    descricao: 'Sandália rasteira com tiras cruzadas e fivela ajustável.',
    tecido: 'Couro, palmilha acolchoada',
    caimento: 'forma normal',
    ocasioes: ['passeio', 'praia', 'festa'],
  },
  {
    id: 'bota-chelsea',
    nome: 'Bota Chelsea',
    categoria: 'bota',
    publico: 'unissex',
    preco: 389.9,
    cores: [C.caramelo, C.preto],
    estoque: est(['caramelo', 'preto'], CL, ['caramelo:44', 'preto:40']),
    descricao: 'Bota cano curto com elástico lateral e solado tratorado antiderrapante.',
    tecido: 'Couro camurça',
    caimento: 'forma pequena',
    ocasioes: ['frio', 'trabalho', 'viagem', 'festa'],
  },
]

export const POLITICAS = {
  freteGratisAcima: 299,
  pixDesconto: 0.05,
  parcelas: 6,
  trocaDias: 30,
  enderecoLoja: 'Rua Halfeld, 640, Centro, Juiz de Fora (MG)',
  horario: 'segunda a sábado, das 9h às 19h',
}

export function precoBR(v: number): string {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function porId(id: string): Produto | undefined {
  return PRODUTOS.find((p) => p.id === id)
}
