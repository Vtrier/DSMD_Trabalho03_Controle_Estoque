# Sistema Distribuído de Controle de Estoque — SENAI PoC

**Projeto Integrador · Curso de Análise e Desenvolvimento de Sistemas**

---

## Arquitetura Geral

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTE                              │
│                                                             │
│   React Native + Expo (Mobile / Web via react-native-web)   │
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ TanStack Query (Cache Local — Conceito Distribuído) │   │
│   │  • staleTime 30s: dados frescos por 30 segundos     │   │
│   │  • refetchOnFocus: sincroniza ao retornar à tela    │   │
│   │  • invalidateQueries: invalida cache após mutações  │   │
│   └──────────────────────────┬──────────────────────────┘   │
│                              │ HTTP + JWT                   │
└──────────────────────────────┼──────────────────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │   BACK-END (Node.js)│
                    │                     │
                    │  Express + CORS     │
                    │  JWT Middleware     │
                    │  RBAC (perfis)      │
                    │                     │
                    │  ┌───────────────┐  │
                    │  │  lowdb / JSON │  │  ← Em produção:
                    │  │  (PoC local)  │  │    Prisma ORM + SQLite
                    │  └───────────────┘  │
                    └─────────────────────┘
```

---

## Como Rodar

### Pré-requisitos
- Node.js 18+
- npm ou yarn

### 1. Back-end

```bash
cd backend

# Instalar dependências
npm install

# Popular banco de dados com usuários e produtos de exemplo
node src/prisma/seed.js

# Iniciar servidor (porta 3001)
npm start
```

O servidor estará disponível em `http://localhost:3001`

---

### 2. Front-end

```bash
cd frontend

# Instalar dependências
npm install --legacy-peer-deps

# Rodar no navegador (Web)
npx expo start --web

# Rodar no Android
npx expo start --android

# Rodar no iOS
npx expo start --ios
```

> ⚠️ **Dispositivos físicos:** edite `frontend/src/services/api.js` e altere
> `BASE_URL` para o IP da sua máquina na rede local.
> Exemplo: `const BASE_URL = 'http://192.168.1.100:3001'`

---

## Credenciais de Teste

| Perfil       | Email               | Senha     |
|-------------|---------------------|-----------|
| ADMIN     | admin@senai.com     | admin123  |
| FUNCIONÁRIO| joao@senai.com     | func123   |

---

## Controle de Acesso (RBAC)

| Ação                        | ADMIN | FUNCIONÁRIO |
|-----------------------------|:-----:|:-----------:|
| Listar produtos             |  ✅   |     ✅      |
| Visualizar produto          |  ✅   |     ✅      |
| Criar produto               |  ✅   |     ❌      |
| Editar produto (nome/preço) |  ✅   |     ❌      |
| **Alterar quantidade**      |  ✅   |     ✅      |
| Deletar produto             |  ✅   |     ❌      |

---

## API REST — Endpoints

### Autenticação
```
POST /auth/login
Body: { "email": "...", "senha": "..." }
Retorna: { "token": "JWT...", "usuario": { id, nome, email, perfil } }
```

### Produtos (requer Bearer Token)
```
GET    /produtos                    → Lista todos
GET    /produtos/:id                → Busca por ID
POST   /produtos                    → Cria (ADMIN)
PUT    /produtos/:id                → Atualiza completo (ADMIN)
PATCH  /produtos/:id/quantidade     → Altera quantidade (ADMIN | FUNCIONÁRIO)
DELETE /produtos/:id                → Remove (ADMIN)
```

#### Exemplo — Alterar quantidade:
```json
PATCH /produtos/uuid-aqui/quantidade
{
  "operacao": "incrementar",  // ou "decrementar"
  "valor": 10
}
```

---

## Estrutura de Arquivos

```
projeto-estoque/
│
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        ← Schema Prisma (para migração futura)
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── produtosController.js
│   │   ├── middlewares/
│   │   │   └── auth.js          ← JWT + RBAC
│   │   ├── prisma/
│   │   │   └── seed.js          ← Dados iniciais
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   └── produtos.js
│   │   ├── db.js                ← Camada de dados (lowdb → Prisma ready)
│   │   └── server.js            ← Entry point Express
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ModalProduto.js   ← Criar/editar produto (ADMIN)
    │   │   └── ModalQuantidade.js← Ajustar estoque (ADMIN | FUNCIONÁRIO)
    │   ├── contexts/
    │   │   └── AuthContext.js    ← Estado global de autenticação
    │   ├── screens/
    │   │   ├── LoginScreen.js
    │   │   └── ProdutosScreen.js ← Lista com RBAC aplicado
    │   └── services/
    │       └── api.js            ← Chamadas HTTP centralizadas
    ├── App.js                    ← QueryClient + AuthProvider
    ├── app.json
    └── package.json
```

---

## Conceitos do Projeto Integrador

### Sistema Distribuído
O TanStack Query implementa **cache local no cliente**, simulando o conceito de
consistência eventual em sistemas distribuídos:

- **Cache local (30s):** o cliente mantém cópia dos dados sem re-consultar o servidor
- **Invalidação seletiva:** após uma mutação (criar/editar/deletar), apenas a query
  afetada é invalidada e re-buscada
- **Sincronização automática:** ao voltar para a janela, dados são re-validados

### Segurança
- **JWT:** token stateless com payload `{ id, nome, email, perfil }`, expiração 8h
- **bcryptjs:** hash de senhas com salt rounds 10 (resistente a brute-force)
- **RBAC no servidor:** as restrições são verificadas **sempre no back-end**,
  nunca apenas no front-end

### Migração para Prisma + SQLite (produção)
O arquivo `backend/src/db.js` documenta a interface equivalente em Prisma.
Para migrar:
1. Configurar `prisma/schema.prisma` (já incluso)
2. `npx prisma generate && npx prisma db push`
3. Substituir `db.get(...).find(...).value()` por `prisma.produto.findUnique(...)`

---

## Stack Tecnológica

| Camada       | Tecnologia                          |
|-------------|--------------------------------------|
| Mobile/Web  | React Native + Expo                  |
| Cache       | TanStack Query v5 (React Query)      |
| Back-end    | Node.js + Express                    |
| Banco       | lowdb/JSON (PoC) → Prisma + SQLite   |
| Auth        | JWT (jsonwebtoken) + bcryptjs        |
| CORS        | cors (liberado para desenvolvimento) |