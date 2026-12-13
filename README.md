# E-commerce Performance Lab API

API REST local para aulas de testes de performance com K6 e JMeter. A aplicação utiliza Node.js, Express e armazenamento exclusivamente em memória. Não depende de banco de dados nem de serviços externos. Os dados iniciais são criados novamente a cada inicialização.

## Requisitos e instalação

- Node.js 18 ou superior e npm.

Na pasta do projeto, execute:

```bash
npm ci
npm start
```

O serviço inicia em `http://localhost:3000`.

Para desenvolvimento com reinício automático:

```bash
npm run dev
```

## Usuário de demonstração e autenticação

Credenciais:

- E-mail: `admin@ecommerce.local`
- Senha: `123456`

Exemplo de autenticação:

```bash
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"admin@ecommerce.local","password":"123456"}'
```

A resposta inclui `token` e `user`. Envie o token nas rotas protegidas utilizando o cabeçalho:

`Authorization: Bearer <token>`

Também é possível criar uma conta utilizando `POST /auth/register`.

## Endpoints

| Método | Rota | Acesso |
|---|---|---|
| GET | `/status` | Público |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | JWT |
| GET, POST | `/categories` | POST exige JWT |
| GET | `/categories/:id` | Público |
| GET, POST | `/products` | POST exige JWT |
| GET, PATCH, DELETE | `/products/:id` | PATCH/DELETE exigem JWT |
| GET | `/products/:id/stock` | Público |
| GET | `/search/products` | Público |
| GET, DELETE | `/cart` | JWT |
| POST | `/cart/items` | JWT |
| PATCH, DELETE | `/cart/items/:productId` | JWT |
| GET, POST | `/orders` | JWT |
| GET | `/orders/:id` | JWT |
| PATCH | `/orders/:id/status` | JWT |
| GET, PATCH | `/users/me` | JWT |

As listas de produtos aceitam os parâmetros `category`, `minPrice`, `maxPrice`, `search`, `page` e `limit`.

A busca aceita `q`, `category`, `minPrice`, `maxPrice`, `page` e `limit`.

A rota `GET /orders` aceita o filtro `status`.

## Exemplos de requisições

```bash
curl 'http://localhost:3000/products?category=Computers&minPrice=500&maxPrice=5000&page=1&limit=10'

curl 'http://localhost:3000/search/products?q=notebook&category=Computers&minPrice=1000&maxPrice=5000'

curl http://localhost:3000/status

curl http://localhost:3000/cart -H 'Authorization: Bearer SEU_TOKEN'

curl -X POST http://localhost:3000/cart/items -H 'Authorization: Bearer SEU_TOKEN' -H 'Content-Type: application/json' -d '{"productId":10,"quantity":2}'

curl -X POST http://localhost:3000/orders -H 'Authorization: Bearer SEU_TOKEN'
```

Exemplo de resposta paginada:

```json
{
  "items": [
    {
      "id": 1,
      "name": "Notebook Pro 15 1",
      "categoryId": 1,
      "price": 49.9,
      "stock": 20,
      "createdAt": "..."
    }
  ],
  "page": 1,
  "limit": 10,
  "total": 100,
  "totalPages": 10
}
```

Um pedido contém `id`, `userId`, `items`, `total`, `status` e `createdAt`.

## Swagger / OpenAPI

A documentação interativa está disponível em:

[http://localhost:3000/api-docs](http://localhost:3000/api-docs)

A especificação JSON pode ser acessada em:

`/api-docs/openapi.json`

No Swagger UI, utilize **Authorize** e informe o JWT para explorar as rotas protegidas.

## Testes automatizados

Os testes automatizados utilizam Jest e Supertest.

Para executar:

```bash
npm test
```

Os testes executam localmente sem serviços externos.

---

# Testes de Performance com K6

Os testes de performance foram desenvolvidos com Grafana K6 e estão organizados na pasta `test/k6`.

O objetivo é avaliar o comportamento da API sob diferentes modelos de carga, aplicando conceitos de testes de performance, reutilização de dados, autenticação, métricas e modularização.

## Pré-requisitos

- Node.js e npm instalados.
- Grafana K6 instalado. Consulte o [guia oficial de instalação](https://grafana.com/docs/k6/latest/set-up/install-k6/).
- API em execução em `http://localhost:3000`.

Para iniciar a API, abra um terminal PowerShell na pasta do projeto e execute:

```powershell
npm start
```

Mantenha esse terminal aberto durante os testes.

Abra um segundo terminal PowerShell na mesma pasta para executar os testes K6.

## Organização dos arquivos

| Arquivo ou pasta | Responsabilidade |
|---|---|
| `config.js` | Centraliza a URL da API, as credenciais de demonstração e os thresholds utilizados pelo cenário integrado. |
| `main.js` | Reúne os cenários de carga fechada e aberta em uma execução integrada. |
| `closed-load.js` | Executa o teste de carga fechada, baseado em usuários virtuais. |
| `open-load.js` | Executa o teste de carga aberta, baseado em taxa de chegada. |
| `smoke.js` | Realiza verificações básicas da API. |
| `journey-smoke.js` | Executa uma jornada básica de utilização da API. |
| `scenarios/` | Contém a lógica dos cenários de carga. |
| `lib/` | Reúne funções reutilizáveis de autenticação, requisições, dados e métricas. |
| `data/catalog.csv` | Contém dados externos utilizados nos testes. |
| `reports/` | Armazena relatórios e evidências dos testes. |

## Conceitos de performance aplicados

| Conceito | Onde foi aplicado |
|---|---|
| Ramp-up e ramp-down | Propriedade `stages` nos arquivos de carga, controlando o aumento e a redução progressiva da carga. |
| Think Time | Função `sleep()` em `scenarios/closed.js`, simulando o intervalo entre as ações do usuário. |
| Checks | Verificações de status HTTP em `lib/auth.js` e `lib/requests.js`. |
| Thresholds | Limites de falhas e duração das requisições configurados nos cenários de carga. |
| Dados dinâmicos | `lib/users.js` gera e-mails únicos para os cadastros realizados durante a preparação dos testes. |
| Reutilização de dados | O token JWT obtido no login é reutilizado nas requisições autenticadas. |
| Variáveis de ambiente | `config.js` utiliza `BASE_URL` para definir o endereço da API. A variável `TARGET_ENDPOINT`, utilizada em `scenarios/open.js`, permite selecionar o endpoint do teste de carga aberta. |
| SharedArray | `lib/data.js` utiliza `SharedArray` para carregar os dados externos de `data/catalog.csv`. |
| setup() | `closed-load.js` utiliza a função `setup()` para preparar os usuários antes da execução do cenário. |
| Métricas customizadas | `lib/metrics.js` define métricas de tempo de resposta, falhas e pedidos concluídos. |
| Modelo de carga fechado | `closed-load.js` utiliza o executor `ramping-vus`, baseado em usuários virtuais. |
| Modelo de carga aberto | `open-load.js` utiliza o executor `ramping-arrival-rate`, baseado em taxa de chegada de iterações. |
| Modularização | Separação entre configuração, autenticação, requisições, métricas, dados e cenários. |

## Execução dos testes

Com a API em execução, utilize o segundo terminal PowerShell.

### 1. Teste de carga fechada

```powershell
k6 run .\test\k6\closed-load.js
```

Esse teste utiliza o executor `ramping-vus`, que controla a quantidade de usuários virtuais durante a execução.

### 2. Teste de carga aberta — GET /products

```powershell
k6 run -e TARGET_ENDPOINT=products .\test\k6\open-load.js
```

Esse teste utiliza o executor `ramping-arrival-rate` para controlar a taxa de chegada das iterações.

### 3. Teste de carga aberta — GET /search/products

```powershell
k6 run -e TARGET_ENDPOINT=search .\test\k6\open-load.js
```

A variável `TARGET_ENDPOINT` seleciona o endpoint que será exercitado pelo cenário aberto.

### 4. Execução integrada

```powershell
k6 run .\test\k6\main.js
```

O arquivo `main.js` reúne os cenários de carga fechada e aberta em uma única execução, permitindo observar os diferentes modelos de carga no mesmo teste.

### 5. Testes de verificação

Teste básico:

```powershell
k6 run .\test\k6\smoke.js
```

Jornada básica:

```powershell
k6 run .\test\k6\journey-smoke.js
```

## Relatórios e evidências

Os relatórios e documentos de evidência estão organizados em `test/k6/reports`.

| Pasta ou arquivo | Descrição |
|---|---|
| `reference/` | Relatórios HTML e PDF das execuções utilizadas como evidência. |
| `screenshots/` | Capturas de tela dos dashboards, incluindo Overview, Timings e Summary. |
| `new-run/` | Destino dos relatórios gerados em novas execuções. |
| `bonus-evidence.md` | Documento com metodologia, requisições, trechos de código, métricas e análise dos endpoints identificados. |

### Relatórios de referência

**GET /products**

- `reference/products-dashboard.html`
- `reference/GET-products-dashboard.pdf`

**GET /search/products**

- `reference/search-dashboard.html`
- `reference/GET-search-dashboard.pdf`

As capturas de tela correspondentes estão disponíveis na pasta `screenshots/`.

### Gerar novos relatórios HTML

Para preservar os relatórios originais, novas execuções com exportação do dashboard devem utilizar a pasta `new-run/`.

**GET /products:**

```powershell
$env:K6_WEB_DASHBOARD = "true"
$env:K6_WEB_DASHBOARD_EXPORT = ".\test\k6\reports\new-run\products-dashboard.html"
k6 run -e TARGET_ENDPOINT=products .\test\k6\open-load.js
```

**GET /search/products:**

```powershell
$env:K6_WEB_DASHBOARD = "true"
$env:K6_WEB_DASHBOARD_EXPORT = ".\test\k6\reports\new-run\search-dashboard.html"
k6 run -e TARGET_ENDPOINT=search .\test\k6\open-load.js
```

Os novos relatórios ficam separados dos arquivos de referência, evitando que as evidências originais sejam sobrescritas pelos comandos acima.

## Bônus — Identificação de endpoints com latência elevada

Durante os testes de carga aberta, foram identificados dois endpoints com latência média superior ao limite de 400 ms estabelecido no SLO da atividade:

| Endpoint | Latência média | Percentil 95 |
|---|---:|---:|
| `GET /products` | 687,37 ms | 815,28 ms |
| `GET /search/products` | 1.130 ms | 2.010 ms |

Os resultados e as evidências estão documentados em:

`test/k6/reports/bonus-evidence.md`

O documento apresenta as requisições realizadas, os trechos de código dos testes e da API, os resultados obtidos e as capturas dos dashboards.