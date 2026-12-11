import { sleep } from 'k6';
import {
  getProducts,
  clearCart,
  addCartItem,
  createOrder,
  getOrders,
} from '../lib/requests.js';
import { catalog } from '../lib/data.js';

// Cenário de carga fechada.
export function closedScenario(users) {
  // Cada VU utiliza um usuário autenticado.
  const user = users[(__VU - 1) % users.length];

  // Seleciona um produto do catálogo externo.
  const product = catalog[(__VU + __ITER - 1) % catalog.length];

  // 1. Consulta produtos.
  getProducts();

  // 2. Limpa o carrinho anterior.
  clearCart(user.token);

  // 3. Adiciona produto ao carrinho.
  addCartItem(user.token, product.productId, product.quantity);

  // 4. Finaliza o pedido.
  createOrder(user.token);

  // 5. Consulta os pedidos do usuário.
  getOrders(user.token);

  // 6. Think time: pausa de 2 segundos.
  sleep(2);
}