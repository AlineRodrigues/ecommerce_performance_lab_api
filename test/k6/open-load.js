import { openScenario } from './scenarios/open.js';

// Configuração do teste de carga aberta.
export const options = {
  scenarios: {
    open_load: {
      executor: 'ramping-arrival-rate',

      // Começa com 5 requisições por segundo.
      startRate: 5,
      timeUnit: '1s',

      // Usuários virtuais disponíveis para atender à taxa de chegada.
      preAllocatedVUs: 70,
      maxVUs: 150,

      // Aumenta e reduz progressivamente a taxa de requisições.

stages: [
  { duration: '5s', target: 65 },
  { duration: '20s', target: 65 },
  { duration: '5s', target: 5 },
],

startTime: '2s',
    },
  },

  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2500'],
  },
};

// Executa a consulta ao endpoint escolhido.
export default function () {
  openScenario();
}