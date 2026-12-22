# TerraTile

TerraTile is a responsive fictional roofing-tile business website and lightweight staff ERP demo. It demonstrates the customer journey from browsing a tile to submitting an enquiry, followed by staff lead triage, quote review, stock visibility, order status, delivery scheduling, and an activity feed.

> **Demo notice:** TerraTile, its customers, addresses, prices, contact details, stock levels, and activity records are fictional sample content. The ERP is a front-end demonstration, not a production system.

## Run locally

Requirements: Node.js 20+ and npm.

```sh
npm install
npm run dev
```

Vite prints the local URL, normally `http://localhost:5173`. Create a production build with `npm run build`; preview it with `npm run preview`. On Windows PowerShell, if script execution blocks `npm.ps1`, run the same commands as `npm.cmd install`, `npm.cmd run dev`, and so on.

## Website and demo ERP

- `/` — brand home, featured products, benefits, service area, and contact CTA
- `/catalogue` — search/filter the tile collection
- `/products/:id` — product material, dimensions, finish, guidance price, and availability caveat
- `/planner` — validated project/quote request form
- `/contact` — sample contact information
- `/erp` — staff demo workspace; no real authentication or demo credentials are required

The ERP includes an overview dashboard, enquiries, products and stock, quotes and orders, deliveries, and an activity feed. Staff can update enquiry and delivery statuses. Updates and new locally submitted leads are kept in browser `localStorage` under the `terratile.*` keys. Use the same browser profile to see the records again. Clearing site storage resets the sample data. Seed data includes example records for demonstration.

Quote requests are sent to the configured n8n webhook. A request is reported as successful only after the webhook returns a 2xx response with JSON containing `"success": true`. Without a configured webhook, or if the response does not confirm success, the form shows an error rather than claiming the request was saved.

## Connect n8n

1. In n8n, create a workflow with a **Webhook** trigger. Use `POST`, select the production webhook URL, and activate the workflow.
2. Add the downstream actions you need, for example email/CRM notification and internal lead capture. Do not treat the browser as a trusted system of record.
3. Configure the public webhook URL as `VITE_N8N_WEBHOOK_URL`. The production build uses `.env.production`, currently set to the provided endpoint. For local development, copy `.env.example` to `.env.local` and set:

   ```dotenv
   VITE_N8N_WEBHOOK_URL=https://your-n8n-host/webhook/your-production-webhook-id
   ```

   Restart the Vite dev server after changing the value.
4. For GitHub Pages, build with `npm run build` and publish the generated `dist/` contents. `.env.production` supplies the production webhook URL automatically. To configure it in a Pages build workflow instead, set the `VITE_N8N_WEBHOOK_URL` environment variable (a GitHub Actions repository variable is suitable) and run the same build. If building locally in PowerShell, run:

   ```powershell
   $env:VITE_N8N_WEBHOOK_URL = "https://your-n8n-host/webhook/your-production-webhook-id"
   npm.cmd run build
   ```

   Vite embeds this URL in the public frontend at build time; a GitHub repository variable is appropriate, not a secret. The configured Pages site base path is `/Terra_tiles/`. Rebuild and republish after changing the URL. The webhook must allow browser requests from the GitHub Pages origin (including CORS preflight for JSON `POST` requests).

The form sends `Content-Type: application/json` with exactly these fields:

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "phone": "+44 7700 900123",
  "product": "Heritage Clay",
  "roofArea": 120,
  "location": "Bath, BA1 2NT",
  "notes": "Victorian terrace renovation"
}
```

The webhook should return a 2xx response with a JSON body such as `{"success": true}` to indicate that n8n accepted the request. Configure the n8n Webhook response mode to return this JSON after processing. A webhook URL embedded in a frontend build is public; do not put credentials, API keys, or privileged n8n endpoints in this variable. For production, put a trusted server-side API between the browser and the workflow, and add authentication, validation, spam controls, durable storage, audit logging, and role-based access.

## Scope and limitations

- This is a front-end certification/demo project with sample records; it has no backend, real authentication, transactional database, or durable multi-user synchronization.
- ERP status changes are stored only in the current browser's local storage. Quote/order screens contain clearly identified sample workflow entries; manager approval and final price, stock, and delivery commitments remain staff responsibilities.
- The n8n webhook setting is public frontend configuration. The demo posts the customer's submitted fields directly to the configured endpoint.
- Product imagery is loaded from Unsplash and requires an internet connection. Replace the image URLs with owned/licensed assets for production.
- Contact and service-area details are sample content and must be replaced before real use.
