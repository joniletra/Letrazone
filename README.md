
# Letrazone — Loja Online Fullstack

Projeto Final da unidade de Programação Web.

## 1. Descrição

A Letrazone é uma loja online de equipamentos de futebol, desenvolvida com React, Node.js, Express e SQLite.

A aplicação permite que compradores consultem produtos, adicionem artigos ao carrinho e realizem encomendas simuladas.

Os vendedores podem adicionar, editar e eliminar os seus próprios produtos, além de consultar encomendas e atualizar os seus estados.

## 2. Tecnologias utilizadas

- Frontend: React e Vite
- Backend: Node.js e Express
- Base de dados: SQLite (better-sqlite3)
- Autenticação: JWT
- Segurança das passwords: bcryptjs
- Navegação: React Router
- Controlo de versões: Git e GitHub

## 3. Estrutura do projeto

- client/ — Interface React
- client/src/pages/ — Páginas da aplicação
- client/src/services/ — Comunicação com a API
- client/public/imagens/ — Imagens dos produtos
- server/src/routes/ — Rotas da API
- server/src/controllers/ — Lógica dos pedidos
- server/src/repositories/ — Consultas SQL
- server/src/middleware/ — Autenticação
- server/src/db/ — Base de dados, esquema e seed

## 4. Instalação e execução

É necessário ter o Node.js e o npm instalados.

### Backend

Abrir um terminal na pasta server e executar:

```bash
npm install
```

Criar o ficheiro `.env` a partir do `.env.example`.

No `.env`, configurar:

```env
PORT=6013
JWT_SECRET=colocar_uma_chave_secreta_aleatoria
```

Preparar a base de dados:

```bash
npm run db:setup
```

Iniciar o servidor:

```bash
npm run dev
```

O backend funciona em:

http://localhost:6013

### Frontend

Abrir outro terminal na pasta client:

```bash
npm install
npm run dev -- --port 5184 --strictPort
```

Abrir no navegador:

http://localhost:5184

No PowerShell do Windows, caso o comando npm esteja bloqueado, utilizar npm.cmd.

## 5. Contas de teste

### Vendedor

Email: vendedor@example.com

Password: Teste1234!

### Comprador

Email: comprador@example.com

Password: Teste1234!

Estas contas são criadas pelo script seed.

## 6. Funcionalidades obrigatórias

- RF1 — Registo e login
- RF2 — Perfis de comprador e vendedor
- RF3 — Proteção de rotas e permissões
- RF4 — Consulta e edição do perfil
- RF5 — Gestão de produtos
- RF6 — Pesquisa, filtros, ordenação e paginação
- RF7 — Detalhes dos produtos e informação do vendedor
- RF8 — Carrinho de compras
- RF9 — Checkout simulado com atualização do stock
- RF10 — Histórico de encomendas do comprador e do vendedor

## 7. Funcionalidades avançadas

- Avaliações e comentários dos produtos
- Lista de produtos favoritos
- Gestão dos estados das encomendas pelo vendedor

## 8. Base de dados

A aplicação utiliza cinco tabelas principais:

### users
Guarda os utilizadores, passwords protegidas e tipos de conta.

### categories
Guarda as categorias dos produtos.

### products
Guarda os produtos, preços, stock, imagens e respetivos vendedores.

### orders
Guarda as encomendas realizadas pelos compradores.

### order_items
Guarda os produtos e quantidades de cada encomenda.

### Diagrama ER simplificado

```mermaid
erDiagram
    users ||--o{ products : vende
    users ||--o{ orders : compra
    categories ||--o{ products : contem
    orders ||--|{ order_items : inclui
    products ||--o{ order_items : aparece_em
```


As tabelas utilizam chaves primárias e estrangeiras.

O checkout utiliza transações SQLite para garantir a consistência das encomendas e do stock.

## 9. Segurança

- Passwords protegidas com bcrypt.
- Autenticação através de JWT.
- Rotas protegidas por autenticação e perfil.
- Cada vendedor só pode alterar os seus produtos.
- Consultas SQL parametrizadas.
- Validação de dados no servidor.
- Chave secreta guardada no ficheiro .env.
- Base de dados e ficheiros privados excluídos do Git.

## 10. Decisões técnicas

Foi utilizado React com componentes funcionais e useState para gerir o estado da aplicação.

O carrinho utiliza sessionStorage para manter os produtos durante a sessão.

O backend está organizado em rotas, controllers e repositories, para separar responsabilidades.

Foi escolhida a base de dados SQLite por ser simples e adequada a uma aplicação académica.

As imagens são referenciadas por caminhos ou URLs, sem upload direto para o servidor.

O checkout é simulado, sem pagamentos reais.


## 11. API REST

O backend utiliza uma API REST com respostas em JSON.

Endereço base: http://localhost:6013

### Autenticação

| Método | Endpoint | Descrição |
|---|---|---|
| POST | /api/auth/register | Registar utilizador |
| POST | /api/auth/login | Iniciar sessão |
| GET | /api/auth/me | Consultar perfil |
| PUT | /api/auth/me | Editar perfil |

### Produtos e categorias

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/products | Listar produtos |
| GET | /api/products/categories | Listar categorias |
| GET | /api/products/:id | Consultar produto |
| POST | /api/products | Criar produto |
| PUT | /api/products/:id | Editar produto |
| DELETE | /api/products/:id | Eliminar produto |

### Encomendas

| Método | Endpoint | Descrição |
|---|---|---|
| POST | /api/orders | Criar encomenda |
| GET | /api/orders | Consultar encomendas |
| PATCH | /api/orders/:id/status | Atualizar estado |

### Favoritos

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/favorites | Consultar favoritos |
| POST | /api/favorites/:id | Adicionar favorito |
| DELETE | /api/favorites/:id | Remover favorito |

### Avaliações

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/reviews/:id | Consultar avaliações |
| PUT | /api/reviews/:id | Criar ou atualizar avaliação |
| DELETE | /api/reviews/:id | Eliminar avaliação |

### Estado do servidor

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/status | Verificar o servidor |

### Segurança da API

As operações protegidas utilizam um token JWT no cabeçalho Authorization.

Os compradores podem realizar encomendas e os vendedores podem gerir os seus próprios produtos.

As permissões são verificadas no backend.


## 12. Autor

João Francisco Mendes Letra

Licenciatura em Informática — ISMT

Ano letivo 2026/2027
