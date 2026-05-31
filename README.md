<div align="center">
  <img src="https://raw.githubusercontent.com/listune/.github/refs/heads/main/assets/listune.png" alt="Listune Banner" width="800">
  
  <strong>
    <p>Secure Data Gateway for Listune.</p>
    <p>The official Listune REST API. A secure, read-only gateway exposing database metrics for external projects and widgets.</p>
  </strong>

  <h3 align="center">
    <a href="https://listune.app/invite">
      <img src="https://img.shields.io/badge/Invite_Bot-5865F2.svg?&style=for-the-badge&logo=discord&logoColor=white" alt="Invite Listune">
    </a>
    <a href="https://listune.app/support">
      <img src="https://img.shields.io/badge/Join_Support-5865F2.svg?&style=for-the-badge&logo=discord&logoColor=white" alt="Join Support">
    </a>
    <a href="https://listune.app">
      <img src="https://img.shields.io/badge/Website-Visit%20Now-blue?style=for-the-badge&logo=About.me&logoColor=white" alt="Website">
    </a>
  </h3>
</div>

---

## Authentication

Protected endpoints require the configured admin secret. Provide it in one of these headers:

```text
Authorization: Bearer YOUR_ADMIN_SECRET
```
or
```text
x-admin-secret: YOUR_ADMIN_SECRET
```

## Environment

Important environment variables to configure in your `.env`:

* **Database Connection:** `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME`, `DATABASE_SSL`, `DATABASE_CONNECTION_LIMIT`
* **Admin Secret:** `ADMIN_SECRET` (Required to access protected endpoints)
* **Allowed Origins/IPs:** `ALLOWED_ORIGINS`, `ALLOWED_IPS`
* **Port/Runtime:** `PORT`, `NODE_ENV`

## How to Run

1. Copy `.env.example` to `.env` and fill in your variables.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## API Reference

For complete endpoint documentation, request examples, response JSON examples, and curl examples, see:

[API.md](./API.md)

## Notes

* API.md contains the full endpoint documentation.
* README is only a compact overview.
* Do not expose database credentials or admin secret.
