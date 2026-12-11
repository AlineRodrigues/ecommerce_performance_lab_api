
import { registerUser, login } from './auth.js';

// Prepara os usuários antes do início dos cenários de carga.
export function setupUsers() {
  const users = [];
  const timestamp = Date.now();

  // Prepara 20 usuários com e-mails únicos.
  for (let i = 1; i <= 20; i++) {
    const name = `Usuario K6 ${i}`;
    const email = `k6-${timestamp}-${i}@example.test`;
    const password = 'TesteK6@2026';

    // Cadastra o usuário.
    const registration = registerUser(name, email, password);

    if (!registration.success) {
      throw new Error(`Falha ao cadastrar o usuário ${email}`);
    }

    // Realiza login e obtém o token JWT.
    const authentication = login(email, password);

    if (!authentication.success || !authentication.token) {
      throw new Error(`Falha na autenticação do usuário ${email}`);
    }

    users.push({
      name,
      email,
      token: authentication.token,
    });
  }

  return users;
}
