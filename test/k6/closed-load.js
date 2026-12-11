import { setupUsers } from './lib/users.js';
import { closedScenario } from './scenarios/closed.js';

// Configuração do teste de carga fechada.
export const options = {
  scenarios: {
    closed_load: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '10s', target: 2 },
        { duration: '20s', target: 3 },
        { duration: '10s', target: 0 },
      ],
      startTime: '2s',
      gracefulRampDown: '5s',
    },
  },

  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2500'],
  },
};

// Prepara os usuários e seus tokens antes do teste.
export function setup() {
  return setupUsers();
}

// Executa a jornada de compra para cada usuário virtual.
export default function (users) {
  closedScenario(users);
}