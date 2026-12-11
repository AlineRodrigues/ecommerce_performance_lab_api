import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config.js';
import {
  responseTime,
  failedRequests,
  successfulOrders,
} from './metrics.js';

// Monta o cabeçalho de autenticação JWT.
function authParams(token) {
  return {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  };
}

// Registra o tempo e o resultado de cada operação.
function recordMetrics(response, success) {
  responseTime.add(response.timings.duration);
  failedRequests.add(!success);
}

// Consulta a lista de produtos.
export function getProducts() {
  const response = http.get(`${BASE_URL}/products?limit=20`);

  const success = check(response, {
    'consulta de produtos retorna 200': (r) => r.status === 200,
  });

  recordMetrics(response, success);
  return response;
}

// Pesquisa produtos.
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

// Consulta os pedidos do usuário autenticado.
export function getOrders(token) {
  const response = http.get(
    `${BASE_URL}/orders`,
    authParams(token)
  );

  const success = check(response, {
    'consulta de pedidos retorna 200': (r) => r.status === 200,
  });

  recordMetrics(response, success);
  return response;
}


export function clearCart(token) {
  const response = http.del(`${BASE_URL}/cart`, null, authParams(token));
  const success = check(response, {
  'carrinho limpo com sucesso': (r) => r.status === 204,
});

  recordMetrics(response, success);
  return response;
}

// Adiciona um produto ao carrinho.
export function addCartItem(token, productId, quantity) {
  const payload = JSON.stringify({
    productId,
    quantity,
  });

  const response = http.post(
    `${BASE_URL}/cart/items`,
    payload,
    authParams(token)
  );

  const success = check(response, {
    'produto adicionado ao carrinho': (r) => r.status === 201,
  });

  recordMetrics(response, success);
  return response;
}

// Finaliza um pedido.
export function createOrder(token) {
  const response = http.post(
    `${BASE_URL}/orders`,
    null,
    authParams(token)
  );

  const success = check(response, {
    'pedido criado com sucesso': (r) => r.status === 201,
  });

  recordMetrics(response, success);

  if (success) {
    successfulOrders.add(1);
  }

  return response;
}
