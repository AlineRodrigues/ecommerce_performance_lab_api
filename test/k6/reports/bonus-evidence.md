# Evidências do Bônus — Testes de Performance com K6

## 1. Objetivo

Identificar pelo menos dois endpoints da API com latência média superior a 400 ms, utilizando testes de carga aberta com K6.

Os testes foram realizados na API Ecommerce Performance Lab, fornecida pelo professor.

## 2. Configuração dos testes

- Ferramenta: Grafana K6 2.4.0
- Modelo de carga: Open Model
- Executor: ramping-arrival-rate
- Taxa inicial: 5 iterações por segundo
- Taxa-alvo de pico: 65 iterações por segundo
- Estágios: 5 segundos de subida, 20 segundos no pico e 5 segundos de redução.
- Usuários virtuais previamente alocados: 70
- Limite máximo de usuários virtuais: 150

## 3. Endpoint 1 — GET /products

**Resultado:** latência média superior a 400 ms.

| Métrica | Resultado |
|---|---:|
| Requisições concluídas | 1.649 |
| Taxa média efetiva | 51,53 req/s |
| Latência média | 687,37 ms |
| Percentil 95 (p95) | 815,28 ms |
| Falhas HTTP | 0% |
| Iterações descartadas | 0 |

**Requisição realizada:**

- Método HTTP: GET
- URL: `http://localhost:3000/products?limit=20`
- Arquivo do teste: `test/k6/lib/requests.js`

**Trecho do código do teste:**

export function getProducts() {
  const response = http.get(`${BASE_URL}/products?limit=20`);

  const success = check(response, {
    'consulta de produtos retorna 200': (r) => r.status === 200,
  });

  recordMetrics(response, success);
  return response;
}

**Análise:**

O endpoint utiliza o perfil `gradual-latency`, que aumenta progressivamente o tempo de resposta conforme a taxa de requisições recebidas pela API.

O resultado médio de 687,37 ms ultrapassou o limite de 400 ms estabelecido para o bônus.


**Implementação do perfil de latência na API:**

Arquivo: `src/utils/performance.js`

```javascript
if (profile === 'gradual-latency')
  delay = rate <= 30 ? 50 : rate <= 60 ? 200 : rate <= 100 ? 800 : 2500;
```

O código demonstra que o tempo de espera aumenta progressivamente conforme a taxa de requisições recebidas pela API.

**Dashboard:** `products-dashboard.html`

## 4. Endpoint 2 — GET /search/products

**Resultado:** latência média superior a 400 ms.

| Métrica | Resultado |
|---|---:|
| Requisições concluídas | 1.590 |
| Taxa média efetiva | 49,69 req/s |
| Latência média | 1.130 ms |
| Percentil 95 (p95) | 2.010 ms |
| Falhas HTTP | 0% |
| Iterações descartadas | 59 |

**Requisição realizada:**

- Método HTTP: GET
- URL: `http://localhost:3000/search/products?q=Notebook&limit=20`
- Arquivo do teste: `test/k6/lib/requests.js`

**Trecho do código do teste:**

export function searchProducts() {
  const response = http.get(
    `${BASE_URL}/search/products?q=Notebook&limit=20`
  );

  const success = check(response, {
    'pesquisa de produtos retorna 200': (r) => r.status === 200,
  });

  recordMetrics(response, success);
  return response;
}

**Análise:**

O endpoint utiliza o perfil `abrupt-latency`, que introduz aproximadamente 2 segundos de atraso quando a taxa de requisições ultrapassa 60 requisições por segundo.

O resultado médio de 1.130 ms ultrapassou o limite de 400 ms estabelecido para o bônus.

O perfil `abrupt-latency` avalia a quantidade de requisições recebidas em uma janela móvel de um segundo. Portanto, mesmo que a taxa média efetiva de todo o teste tenha ficado abaixo de 60 requisições por segundo, podem ocorrer picos momentâneos acima desse limite, acionando o atraso configurado no perfil.


**Implementação do perfil de latência na API:**

Arquivo: `src/utils/performance.js`

```javascript
if (profile === 'abrupt-latency')
  delay = rate <= 60 ? 50 : 2000;
```

O código demonstra a aplicação de um atraso de 2.000 ms quando a taxa de requisições recebidas ultrapassa 60 por segundo.

**Dashboard:** `search-dashboard.html`

## 5. Comparação dos resultados

Os dois endpoints apresentaram latência média superior a 400 ms durante os testes de carga aberta.

| Endpoint | Latência média | p95 |
|---|---:|---:|
| GET /products | 687,37 ms | 815,28 ms |
| GET /search/products | 1.130 ms | 2.010 ms |

O endpoint `GET /search/products` apresentou a maior latência média entre os dois endpoints avaliados.

## 6. Considerações sobre a execução

A taxa-alvo configurada foi de 65 iterações por segundo. Entretanto, a taxa média efetivamente alcançada ficou abaixo desse valor.

No teste de `GET /search/products`, foram registradas 59 iterações descartadas. Esse resultado indica que o gerador de carga não conseguiu iniciar todas as iterações programadas.

Apesar dessa limitação, os dois testes registraram latência média superior a 400 ms, com 0% de falhas HTTP.


### 6.1 Monitoramento da taxa de requisições

A API utiliza uma janela móvel de um segundo para calcular a taxa de requisições recebidas. Esse monitoramento é implementado no arquivo `src/services/requestRateMonitor.js`.

**Trecho do código:**

```javascript
function recordRequest(now = Date.now()) {
  arrivals.push(now);
  prune(now);
}

function getRequestsPerSecond(now = Date.now()) {
  prune(now);
  return arrivals.length;
}
```

A função `recordRequest()` registra os instantes de chegada das requisições, enquanto `getRequestsPerSecond()` retorna a quantidade de registros existentes na janela de um segundo.

Esse mecanismo é utilizado pelos perfis de desempenho da API para determinar os atrasos aplicados aos endpoints.

## 7. Arquivos de evidência

As evidências visuais dos testes estão armazenadas na pasta `screenshots/`. Os relatórios completos também estão disponíveis nos formatos HTML e PDF.

### 7.1 Endpoint GET /products


- [Dashboard HTML](reference/products-dashboard.html)
- [Relatório PDF — GET /products](reference/GET-products-dashboard.pdf)

**Capturas de tela:**

- ![GET products - Overview](screenshots/GET-products-overview.png)
- ![GET products - Timings 1](screenshots/GET-products-timings%201.png)
- ![GET products - Timings 2](screenshots/GET-products-timings%202.png)
- ![GET products - Timings 3](screenshots/GET-products-timings%203.png)
- ![GET products - Summary](screenshots/GET-products-summary.png)

### 7.2 Endpoint GET /search/products

- [Dashboard HTML](reference/search-dashboard.html)
- [Relatório PDF — GET /search/products](reference/GET-search-dashboard.pdf)

**Capturas de tela:**

- ![GET search products - Overview](screenshots/GET-search-products-overview.png)
- ![GET search products - Timings 1](screenshots/GET-search-products-timings%201.png)
- ![GET search products - Timings 2](screenshots/GET-search-products-timings%202.png)
- ![GET search products - Timings 3](screenshots/GET-search-products-timings%203.png)
- ![GET search products - Summary](screenshots/GET-search-products-summary.png)

## 8. Conclusão

Os testes permitiram identificar dois endpoints com latência média superior a 400 ms:

- `GET /products`: 687,37 ms.
- `GET /search/products`: 1.130 ms.

Os resultados demonstram a aplicação do modelo de carga aberta e permitem observar os diferentes comportamentos de latência implementados na API.

Os valores apresentados nos dashboards podem aparecer arredondados, conforme a formatação automática do relatório. Os valores com maior precisão foram registrados a partir dos resultados da execução do K6.