
import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config.js';

// Realiza o cadastro de um usuário.
export function registerUser(name, email, password) {
  const payload = JSON.stringify({
    name,
    email,
    password,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = http.post(
    `${BASE_URL}/auth/register`,
    payload,
    params
  );

  const success = check(response, {
    'cadastro realizado com status 201': (r) => r.status === 201,
  });

  return {
    success,
    response,
  };
}

// Realiza login e retorna o token JWT.
export function login(email, password) {
  const payload = JSON.stringify({
    email,
    password,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = http.post(
    `${BASE_URL}/auth/login`,
    payload,
    params
  );

  const success = check(response, {
    'login realizado com status 200': (r) => r.status === 200,
    'token JWT recebido': (r) => Boolean(r.json('token')),
  });

  return {
    success,
    token: success ? response.json('token') : null,
    response,
  };
}
