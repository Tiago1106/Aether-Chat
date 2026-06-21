# Aether Chat

Aplicação de chat com IA construída para portfólio de desenvolvedor. Demonstra integração real com a API da Anthropic, streaming de respostas, histórico persistido e autenticação — com design sofisticado inspirado no Notion.

## Screenshots

![Tela de chat](docs/screenshots/chat-conversa.png)
![Tela de chat](docs/screenshots/chat-vazio.png)

## Stack

- **Frontend:** Vite + React + TypeScript + Tailwind CSS v3 + shadcn/ui
- **Backend:** NestJS + TypeScript + Prisma
- **Banco de dados:** PostgreSQL via Neon (serverless)
- **IA:** @anthropic-ai/sdk (Claude Sonnet / Haiku)

## Estrutura

```
aether-chat/
├── frontend/   ← Vite + React
└── backend/    ← NestJS
```

## Instalação

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Acessa em: http://localhost:5173

### Backend

```bash
cd backend
npm install
# Preencha as variáveis em backend/.env (copie de .env.example)
npm run start:dev
```

Acessa em: http://localhost:3000  
Swagger: http://localhost:3000/docs

## Variáveis de ambiente

Copie `backend/.env.example` para `backend/.env` e preencha:

| Variável | Descrição |
|----------|-----------|
| `ANTHROPIC_API_KEY` | Chave da API da Anthropic |
| `DATABASE_URL` | Connection string do Neon (formato Prisma) |
| `PORT` | Porta do servidor (padrão: 3000) |
| `FRONTEND_URL` | URL do frontend para CORS (padrão: http://localhost:5173) |
| `JWT_SECRET` | Segredo para assinar tokens JWT (Sessão 4) |
| `JWT_EXPIRES_IN` | Expiração do token JWT (padrão: 7d) |

## Sessões de desenvolvimento

| Sessão | Descrição | Status |
|--------|-----------|--------|
| 0 | Scaffold + configuração + health check | ⏳ |
| 1 | Chat com streaming | ⏳ |
| 2 | Histórico com Neon + Prisma | ⏳ |
| 3 | Múltiplos modelos | ⏳ |
| 4 | Autenticação JWT | ⏳ |
