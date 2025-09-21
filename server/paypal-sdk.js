import fetch from 'node-fetch';

export function baseForEnv(env) {
  const e = (env || 'sandbox').toLowerCase();
  return e === 'live' ? 'https://api.paypal.com' : 'https://api.sandbox.paypal.com';
}

export async function generateAccessToken({ clientId, clientSecret, env } = {}) {
  if (!clientId || !clientSecret) {
    throw new Error('Missing clientId or clientSecret');
  }
  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const base = baseForEnv(env);
  const response = await fetch(`${base}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials'
  });
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get access token: ${error}`);
  }
  const data = await response.json();
  return data.access_token;
}

export async function generateClientToken({ clientId, clientSecret, env } = {}) {
  const accessToken = await generateAccessToken({ clientId, clientSecret, env });
  const base = baseForEnv(env);
  const response = await fetch(`${base}/v1/identity/generate-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get client token: ${error}`);
  }
  return response.json();
}

export async function createOrderServer({ value = '1.00', currency_code = 'USD', clientId, clientSecret, env } = {}) {
  const accessToken = await generateAccessToken({ clientId, clientSecret, env });
  const base = baseForEnv(env);
  const payload = {
    intent: 'CAPTURE',
    purchase_units: [
      {
        amount: { currency_code, value },
      },
    ],
    payment_source: {
      card: {
        attributes: { vault: false },
      },
    },
  };

  const response = await fetch(`${base}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  const json = await response.json();
  return { status: response.status, json };
}

export async function captureOrderServer(orderId, { clientId, clientSecret, env } = {}) {
  const accessToken = await generateAccessToken({ clientId, clientSecret, env });
  const base = baseForEnv(env);
  const response = await fetch(`${base}/v2/checkout/orders/${orderId}/capture`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const json = await response.json();
  return { status: response.status, json };
}


