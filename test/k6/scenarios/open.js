
import { getProducts, searchProducts } from '../lib/requests.js';

// Cenário de carga aberta.
export function openScenario() {
  // Define qual endpoint será testado.
  const target = __ENV.TARGET_ENDPOINT || 'products';

  if (target === 'search') {
    searchProducts();
  } else {
    getProducts();
  }
}
