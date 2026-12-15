# Planejamento

## Vaga (Workana, 14/12/2026)
Bot de WhatsApp com IA para loja de roupas e calçados (dúvidas, ajuda na venda, conversa natural) + site do zero com o mesmo chat. O profissional sugere as tecnologias.

## Decisões
- Empresa fictícia "Alinhavo Moda & Calçados" (Juiz de Fora, MG). Ilustrações SVG no lugar de fotos.
- Um cérebro para os dois canais: regras como fonte da verdade + IA (Groq) só para deixar o texto natural. Evita a IA inventar preço/estoque, que é o maior risco em loja.
- Fechamento do pedido pela conversa (CEP → frete → Pix/cartão), porque é o que a vaga chama de "auxiliar no processo de vendas".
- Transferência para humano quando o cliente pede ou após 2 "não sei".
- Sem backend/banco: estoque em memória do navegador, para rodar na Vercel sem custo. Num projeto real: catálogo vindo de Nuvemshop/Shopify/Bling e WhatsApp pela API oficial da Meta chamando `responder`.

## Status
- 14/12: site (início, listas, produto com grade, sacola), chat da Lia, simulador de WhatsApp com roteiro, função Groq, 9 testes, prints em docs/prints.

- 15/12/2026: README virou vitrine para clientes; a parte técnica (comandos, variáveis, estrutura, deploy) foi para `docs/TECNICO.md`.
