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

## Deploy to GitHub Pages

The repository includes a GitHub Actions workflow that builds and deploys the site when changes are pushed to `main`. In the repository settings, open **Pages** and set the build and deployment source to **GitHub Actions**. The project base path is configured for `https://smkzhosmkzho-hash.github.io/Terra_tiles/`, and the workflow publishes a `404.html` fallback for client-side routes.

## Website and demo ERP

- `/` — brand home, featured products, benefits, service area, and contact CTA
- `/catalogue` — search/filter the tile collection
- `/products/:id` — product material, dimensions, finish, guidance price, and availability caveat
- `/planner` — validated project/quote request form
- `/contact` — sample contact information
- `/erp` — staff demo workspace; no real authentication or demo credentials are required

The ERP includes an overview dashboard, enquiries, products and stock, quotes and orders, deliveries, and an activity feed. Staff can update enquiry and delivery statuses. Updates and new locally submitted leads are kept in browser `localStorage` under the `terratile.*` keys. Use the same browser profile to see the records again. Clearing site storage resets the sample data. Seed data includes example records for demonstration.

Quote requests created locally appear in the Enquiries list. If the optional webhook is configured, the form posts to n8n instead; successful webhook submissions are acknowledged clearly, and do not claim a lead was saved in the ERP. Network and non-2xx webhook failures are shown as failures, not successes.

## Connect n8n

1. In n8n, create a workflow with a **Webhook** trigger. Use `POST`, configure a test or production webhook URL, and activate the workflow when ready.
2. Add the downstream actions you need, for example email/CRM notification and internal lead capture. Do not treat the browser as a trusted system of record.
3. Copy the webhook URL into a local `.env` file:

   ```dotenv
   VITE_N8N_WEBHOOK_URL=https://your-n8n-host/webhook/your-webhook-id
   ```

4. Restart the Vite dev server after changing environment variables. For a deployed frontend, configure this public URL at build/deployment time and rebuild.

The form sends `Content-Type: application/json` with this shape:

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "phone": "+44 7700 900123",
  "address": "Bath, BA1 2NT",
  "product": "Heritage Clay",
  "area": 120,
  "unit": "m²",
  "timeframe": "1–3 months",
  "notes": "Victorian terrace renovation",
  "source": "TerraTile website",
  "submittedAt": "2026-12-14T12:00:00.000Z"
}
```

The webhook should return a 2xx response to indicate that n8n accepted the request. Configure n8n CORS/webhook response behavior as needed for the browser origin. A webhook URL embedded in a frontend build is public; do not put credentials, API keys, or privileged n8n endpoints in this variable. For production, put a trusted server-side API between the browser and the workflow, and add authentication, validation, spam controls, durable storage, audit logging, and role-based access.

## Scope and limitations

- This is a front-end certification/demo project with sample records; it has no backend, real authentication, transactional database, or durable multi-user synchronization.
- ERP status changes are stored only in the current browser's local storage. Quote/order screens contain clearly identified sample workflow entries; manager approval and final price, stock, and delivery commitments remain staff responsibilities.
- The n8n webhook setting is public frontend configuration. The demo posts the customer's submitted fields directly to the configured endpoint.
- Product imagery is loaded from Unsplash and requires an internet connection. Replace the image URLs with owned/licensed assets for production.
- Contact and service-area details are sample content and must be replaced before real use.
