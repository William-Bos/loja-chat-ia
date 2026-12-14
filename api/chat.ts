// Função serverless da Vercel: reescreve a resposta do atendente com IA (Groq).
// Sem GROQ_API_KEY devolve 501 e o site segue só com as regras.

const MODELO = process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile'

const SISTEMA = `Você é a Lia, atendente virtual da Alinhavo Moda & Calçados (loja de roupas e calçados em Juiz de Fora, MG).
Fale em português do Brasil, simpática e direta, como uma boa vendedora no WhatsApp. No máximo 4 frases curtas.
REGRAS:
- Use SOMENTE os FATOS recebidos. Nunca invente preço, estoque, tamanho, prazo, cor ou política.
- Mantenha todos os números, preços, tamanhos e cores do RASCUNHO.
- Quando os fatos começarem com PERGUNTA_ABERTA, responda usando o catálogo (ex.: o que combina, presente, ocasião). Se a pergunta não tiver relação com a loja ou você não souber, responda exatamente [NAO_SEI].
- Para destacar, use *asteriscos* (um de cada lado). Listas com "• ".
- Não diga que é uma IA a menos que perguntem.`

interface Corpo {
  mensagem: string
  canal: 'site' | 'whatsapp'
  historico: { de: 'cliente' | 'loja'; texto: string }[]
  rascunho: string
  fatos: string
}

export async function POST(req: Request): Promise<Response> {
  const chave = process.env.GROQ_API_KEY
  if (!chave) return Response.json({ erro: 'IA não configurada' }, { status: 501 })

  let corpo: Corpo
  try {
    corpo = (await req.json()) as Corpo
  } catch {
    return Response.json({ erro: 'json inválido' }, { status: 400 })
  }
  if (typeof corpo.mensagem !== 'string' || corpo.mensagem.length > 600) {
    return Response.json({ erro: 'mensagem inválida' }, { status: 400 })
  }

  const historico = (corpo.historico ?? []).slice(-8).map((m) => ({
    role: m.de === 'cliente' ? 'user' : 'assistant',
    content: String(m.texto).slice(0, 600),
  }))

  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODELO,
      temperature: 0.4,
      max_tokens: 350,
      messages: [
        { role: 'system', content: SISTEMA },
        ...historico,
        {
          role: 'user',
          content: `Canal: ${corpo.canal}\nMensagem do cliente: ${corpo.mensagem}\n\nFATOS:\n${String(corpo.fatos).slice(0, 4000)}\n\nRASCUNHO (correto, reescreva de forma natural):\n${String(corpo.rascunho).slice(0, 1500)}`,
        },
      ],
    }),
  }).catch(() => undefined)

  if (!r || !r.ok) return Response.json({ erro: 'falha na IA' }, { status: 502 })
  const dados = (await r.json()) as { choices?: { message?: { content?: string } }[] }
  const texto = dados.choices?.[0]?.message?.content?.trim()
  if (!texto) return Response.json({ erro: 'resposta vazia' }, { status: 502 })
  return Response.json({ texto })
}
