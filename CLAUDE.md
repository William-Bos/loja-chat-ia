# Loja com chat IA (Alinhavo)
- Vite + React + TS + Tailwind 4. Testar: `npm test && npm run build`.
- Regras em `src/cerebro/regras.ts` são a fonte da verdade; a IA (`api/chat.ts`) só reescreve com os fatos. Intenções transacionais (`SO_REGRAS` em `src/cerebro/index.ts`) não passam pela IA.
- Catálogo e políticas em `src/dados/catalogo.ts`. Empresa e dados fictícios; WhatsApp simulado.
- Registrar mudanças em `docs/planejamento.md`.
