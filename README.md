## PayPal Advanced Card Fields (No 3DS forced)

Quick Node + Express demo that integrates PayPal Advanced Card Fields. The server creates and captures orders with minimal risk controls, not proactively requesting 3D Secure challenges.

### Local Setup

This version lets users paste Client ID/Secret in the browser and calls backend endpoints per request.

1. Install and run:

```
npm install
npm run start
```

Open `http://localhost:3000`.

### Vercel Deployment

1. Create a new Vercel project pointing at this folder.
2. No server environment variables are required; users will paste credentials in the UI.
3. Project is split into `client/` and `server/`. Root serves `client/index.html`.
4. The Express server runs as a single server on Vercel (use Node Serverless function or deploy as a standalone), but you can also use the included Vercel Functions:
   - API routes used by the UI:
     - `POST /api/client-token` → body: `{ clientId, clientSecret, env }`
     - `POST /api/orders` → body: `{ amount, currency?, clientId, clientSecret, env }`
     - `POST /api/orders/:id/capture` → body: `{ clientId, clientSecret, env }`

### Notes
- This demo intentionally does not configure 3DS auth options. PayPal may still apply risk checks based on compliance and issuer behavior.
- Use with care; follow your compliance obligations.
