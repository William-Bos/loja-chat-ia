<!-- Parte técnica (antigo README). O README.md da raiz é a vitrine para clientes. -->

# Alinhavo Moda & Calçados: loja com atendente de IA no site e no WhatsApp

Loja virtual de roupas e calçados (empresa fictícia, dados fictícios) com um atendente, a **Lia**, que conversa pelo chat do site e por um **simulador de WhatsApp**. Os dois canais usam o mesmo "cérebro": mesmo catálogo, mesmo estoque, mesmas respostas.

![Início](prints/01-inicio.png)

## O que o atendente faz
- Responde dúvidas sobre produto (tecido, caimento, cores) e mostra opções por ocasião, público e faixa de preço.
- Confere o estoque por cor e tamanho e avisa quando acabou, oferecendo outra cor.
- Sugere o tamanho: roupa por altura e peso, calça pela cintura, calçado pelo número (sobe um número quando a forma é pequena).
- Coloca na sacola, calcula o frete pelo CEP, fecha o pedido com Pix (5% off) ou cartão e baixa o estoque.
- Passa para uma vendedora quando o cliente pede ou quando não entende duas vezes.

| Tamanho e sacola pelo chat | Recomendação | WhatsApp com pedido fechado |
|---|---|---|
| ![](prints/03-adicionou.png) | ![](prints/04-recomendacao.png) | ![](prints/05-whatsapp.png) |

## Como funciona (parte técnica)
- **Regras primeiro** (`src/cerebro/regras.ts`): entendem a intenção, consultam `src/dados/catalogo.ts` e decidem as ações (adicionar, fechar pedido, chamar humano). São a fonte da verdade.
- **IA depois** (`api/chat.ts`, função da Vercel com Groq): reescreve o texto de forma natural usando só os fatos das regras, e responde perguntas abertas com o catálogo. Passos com número de pedido, total e Pix não passam pela IA. Sem `GROQ_API_KEY`, ou se a Groq falhar/demorar 7 s, vale o texto das regras.
- **Um cérebro, dois canais**: `src/cerebro/index.ts#responder` é chamado pelo chat do site (`ChatSite.tsx`) e pelo simulador (`paginas/WhatsApp.tsx`). Em produção, o webhook da API oficial do WhatsApp chamaria a mesma função.

Stack: Vite + React 19 + TypeScript + Tailwind 4, Vitest, função serverless na Vercel. O WhatsApp é simulado.

## Rodar
```bash
npm install
npm run dev        # http://localhost:5173 (sem IA: só regras)
npm test           # testes do cérebro
```
Na Vercel: importar o repositório e, opcionalmente, criar a variável `GROQ_API_KEY` (e `GROQ_MODEL`, padrão `llama-3.3-70b-versatile`).
