import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { baseForEnv, generateClientToken, createOrderServer, captureOrderServer } from './paypal-sdk.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID || '';
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET || '';
const PAYPAL_ENV = (process.env.PAYPAL_ENV || 'sandbox').toLowerCase();

// helpers imported from ./paypal-sdk.js

// Serve static demo page (also used on Vercel)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'index.html'));
});

// Dynamic client token using provided credentials
app.post('/api/client-token', async (req, res) => {
  try {
    const { clientId, clientSecret, env } = req.body || {};
    const token = await generateClientToken({ clientId, clientSecret, env });
    res.status(200).json(token);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { amount, currency, clientId, clientSecret, env } = req.body || {};
    const { status, json } = await createOrderServer({ value: amount || '1.00', currency_code: currency || 'USD', clientId, clientSecret, env });
    res.status(status).json(json);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Optional unified capture endpoint for Vercel parity
app.post('/api/capture', async (req, res) => {
  try {
    const { orderID, clientId, clientSecret, env } = req.body || {};
    const { status, json } = await captureOrderServer(orderID, { clientId, clientSecret, env });
    res.status(status).json(json);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/orders/:id/capture', async (req, res) => {
  try {
    const { id } = req.params;
    const { clientId, clientSecret, env } = req.body || {};
    const { status, json } = await captureOrderServer(id, { clientId, clientSecret, env });
    res.status(status).json(json);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
