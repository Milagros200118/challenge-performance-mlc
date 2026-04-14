import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    tps_100: {
      executor: 'constant-arrival-rate',
      rate: 100,
      timeUnit: '1s',
      duration: '1m',
      startTime: '70s',
      preAllocatedVUs: 110,
      maxVUs: 200,
      tags: { scenario: '100_TPS' },
    },

   
  },
  thresholds: {
    http_req_duration: ['p(95)<10000'],
    http_req_failed: ['rate<0.05'],
  },
};

export function setup() {
  const response = http.post(
    'https://dummyjson.com/auth/login',
    JSON.stringify({ username: 'emilys', password: 'emilyspass' }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  if (response.status !== 200) {
    throw new Error(`No se pudo obtener token: ${response.status}`);
  }

  const token = JSON.parse(response.body).accessToken;
  console.log('Token obtenido correctamente en setup');
  return { token };
}

export default function (data) {
  const uniqueTitle = `product-${__VU}-${__ITER}-${Date.now()}`;

  const payload = JSON.stringify({
    title: uniqueTitle,
    price: parseFloat((Math.random() * 100 + 1).toFixed(2)),
  });

  const params = {
    headers: {
      Authorization: `Bearer ${data.token}`,
      'Content-Type': 'application/json',
    },
  };

  const response = http.post('https://dummyjson.com/products/add', payload, params);

  check(response, {
    'status es 201': (r) => r.status === 201,
    'respuesta tiene id': (r) => {
      try { return JSON.parse(r.body).id !== undefined; } catch { return false; }
    },
    'título es correcto': (r) => {
      try { return JSON.parse(r.body).title === uniqueTitle; } catch { return false; }
    },
    'tiempo de respuesta < 10s': (r) => r.timings.duration < 10000,
  });

  sleep(0);
}