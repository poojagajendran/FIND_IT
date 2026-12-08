
# FindIt Lost & Found

FindIt is a Spring Boot and React application for reporting lost/found items, submitting ownership claims, reviewing evidence, and administering handovers and reports.

## Requirements

- Java 17 or newer
- MySQL with permission to create the `lost_found_db` database
- Node.js and npm

## Configure and run

Configure these environment variables in the shell that will run the backend. Do not commit credentials or signing keys:

| Variable | Purpose |
| --- | --- |
| `SPRING_DATASOURCE_USERNAME` | MySQL account (defaults to `root`) |
| `SPRING_DATASOURCE_PASSWORD` | MySQL password (may be empty for a local development database) |
| `APP_JWT_SECRET` | Base64-encoded random key of at least 256 bits |
| `APP_ADMIN_EMAIL` | Email address for the bootstrapped administrator |
| `APP_ADMIN_PASSWORD` | Strong password for the bootstrapped administrator |
| `APP_ADMIN_NAME` | Optional administrator display name |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Web client ID (also set as `VITE_GOOGLE_CLIENT_ID` for Vite) |

To enable Google sign-in, create an OAuth 2.0 Web client in Google Cloud Console and add your Vite origin (for example `http://localhost:5173`) to its authorized JavaScript origins. Set the same client ID for both the backend and frontend; the backend verifies the Google ID token before creating or signing in a user. If the frontend client ID is not configured, the sign-in page displays a setup notice instead of the Google button. Administrator accounts must continue using password sign-in.

For example, generate a fresh JWT signing key in PowerShell:

```powershell
$keyBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($keyBytes)
$env:APP_JWT_SECRET = [Convert]::ToBase64String($keyBytes)
$rng.Dispose()
```

Set the database and administrator variables, then start Spring Boot from the repository root:

```powershell
$env:SPRING_DATASOURCE_USERNAME = "root"
$env:SPRING_DATASOURCE_PASSWORD = "<your-mysql-password>"
$env:APP_ADMIN_EMAIL = "admin@example.com"
$env:APP_ADMIN_PASSWORD = "<a-strong-password>"
$env:GOOGLE_CLIENT_ID = "<your-google-web-client-id>"
.\mvnw.cmd spring-boot:run
```

The backend listens on `http://localhost:8080`. From a second terminal:

```powershell
Set-Location .\frontend
$env:VITE_GOOGLE_CLIENT_ID = "<your-google-web-client-id>"
npm install
npm run dev
```

Open the Vite URL printed in the terminal. The development server proxies `/api` requests to the backend. Email delivery is simulated unless `APP_MAIL_ENABLED=true` and SMTP credentials are configured.

## Validation

```powershell
.\mvnw.cmd test
Set-Location .\frontend
npm run build
```

## Deploy the frontend to GitHub Pages

The React/Vite frontend is deployed from `frontend/dist` by the GitHub Actions workflow in `.github/workflows/deploy-pages.yml` whenever changes are pushed to `main`. The backend and MySQL database are not part of this static deployment.

1. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
2. Deploy Spring Boot separately to a public Java-capable hosting service (such as a VM, container platform, or managed application host), and provide it with a separately hosted MySQL database. Configure the backend's CORS allowlist to include `https://poojagajendran.github.io`.
3. In **Settings → Secrets and variables → Actions → Variables**, add `VITE_API_BASE_URL` with the public backend API URL ending in `/api` (for example, `https://api.example.com/api`). Optionally add `VITE_GOOGLE_CLIENT_ID` with the public Google OAuth client ID. These frontend variables are embedded in public static files; never put database credentials, JWT signing keys, or other secrets in `VITE_*` variables.
   If Google sign-in is enabled, also add `https://poojagajendran.github.io` as an authorized JavaScript origin in the Google OAuth client.
4. Push a commit to `main` or run **Actions → Deploy frontend to GitHub Pages → Run workflow**. Confirm the workflow's build and deploy jobs succeed, then open `https://poojagajendran.github.io/FIND_IT/`.

The workflow builds the existing React application with the repository-specific Vite base path and publishes only `frontend/dist`. It also publishes the built `index.html` as `404.html`, allowing browser refreshes on React Router routes to load the SPA. Set the API variable after deploying the backend; GitHub Pages cannot host the Spring Boot service or MySQL.
