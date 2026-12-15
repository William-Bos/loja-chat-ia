# Alinhavo · loja de roupas com atendente de IA no site e no WhatsApp

Uma loja virtual de roupas e calçados com uma vendedora virtual, a **Lia**, que atende pelo chat do site e pelo WhatsApp. Ela tira dúvidas, sugere o tamanho certo, confere o estoque, monta a sacola e fecha o pedido, a qualquer hora.

**[Ver a demonstração](https://loja-chat-ia.vercel.app)**

![Início da loja](docs/prints/01-inicio.png)

## O que resolve
- **Cliente sem resposta fora do horário**: a Lia responde na hora, no site e no WhatsApp, com as mesmas informações nos dois canais.
- **Troca por tamanho errado**: sugere o tamanho pela altura e peso, pela cintura ou pelo número do calçado (e avisa quando a forma é pequena).
- **Venda perdida por falta de estoque**: confere cor e tamanho e oferece outra opção quando acabou.
- **Pedido que não fecha**: coloca na sacola, calcula o frete pelo CEP e fecha com Pix (5% de desconto) ou cartão.
- **Quando precisa de gente**: passa para uma vendedora quando o cliente pede ou quando não entende a pergunta.
- **Sem respostas inventadas**: preço, estoque e pedido vêm sempre do cadastro da loja; a IA só deixa a conversa mais natural.

| Tamanho e sacola pelo chat | Recomendação | Pedido fechado no WhatsApp |
|---|---|---|
| ![](docs/prints/03-adicionou.png) | ![](docs/prints/04-recomendacao.png) | ![](docs/prints/05-whatsapp.png) |

**Tecnologias:** React, TypeScript, Tailwind CSS e IA (modelos Llama pela Groq), com testes automatizados.

> Demonstração: a Alinhavo é uma loja fictícia, os produtos e clientes são inventados e o WhatsApp é simulado.

<sub>Documentação técnica: [docs/TECNICO.md](docs/TECNICO.md)</sub>
