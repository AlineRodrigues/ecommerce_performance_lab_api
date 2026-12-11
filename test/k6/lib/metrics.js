import { Counter, Rate, Trend } from 'k6/metrics';

// Registra o tempo de resposta das operações em milissegundos.
export const responseTime = new Trend('custom_response_time', true);

// Registra a proporção de requisições que falharam.
export const failedRequests = new Rate('custom_failed_requests');

// Conta quantos pedidos foram criados com sucesso.
export const successfulOrders = new Counter('successful_orders');
