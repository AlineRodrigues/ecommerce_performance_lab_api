export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const ADMIN_EMAIL =
  __ENV.ADMIN_EMAIL || 'admin@ecommerce.local';

export const ADMIN_PASSWORD =
  __ENV.ADMIN_PASSWORD || '123456';

// Limites de desempenho para o cenário de jornada.
export const THRESHOLDS = {
  http_req_failed: ['rate<0.05'],
  http_req_duration: ['p(95)<2500'],
};
