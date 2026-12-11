import { setupUsers } from './lib/users.js';
import { closedScenario } from './scenarios/closed.js';
import { openScenario } from './scenarios/open.js';
import { THRESHOLDS } from './config.js';

// Preparação executada uma única vez antes dos cenários.
export function setup() {
  return setupUsers();
}

// Configurações de execução do K6.
export const options = {
  scenarios: {
    closed_load: {
      executor: 'ramping-vus',
      exec: 'closed_load',
      startVUs: 1,
      stages: [
        { duration: '10s', target: 2 },
        { duration: '20s', target: 3 },
        { duration: '10s', target: 0 },
      ],
      startTime: '2s',
      gracefulRampDown: '5s',
    },

    open_load: {
      executor: 'ramping-arrival-rate',
      exec: 'open_load',
      startRate: 5,
      timeUnit: '1s',
      preAllocatedVUs: 70,
      maxVUs: 150,
      stages: [
        { duration: '10s', target: 20 },
        { duration: '10s', target: 65 },
        { duration: '10s', target: 5 },
      ],
      startTime: '45s',
    },
  },

  thresholds: THRESHOLDS,
};

// Recebe os dados preparados pelo setup e repassa ao cenário fechado.
export function closed_load(data) {
  closedScenario(data);
}

// O cenário aberto não precisa de autenticação.
export function open_load() {
  openScenario();
}
