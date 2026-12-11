
import { sleep } from 'k6';
import { setupUsers } from './lib/users.js';
import { closedScenario } from './scenarios/closed.js';

export const options = {
  vus: 1,
  iterations: 1,
};

export function setup() {
  return setupUsers();
}

export default function (users) {
  sleep(1.2);
  closedScenario(users);
}
