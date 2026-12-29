# TaskFlow – Full Stack (Next.js + Spring Boot + MySQL)

```
taskflow-fullstack/
├── backend/    Spring Boot 3 + MySQL + JWT   -> deploy on Render (Docker)
├── frontend/   Next.js 14 (App Router)       -> deploy on Vercel
└── render.yaml optional Render blueprint
```

Do the steps IN ORDER. Do not go to the next step until the check passes.

---------------------------------------------------------------
## STEP 1 – Run everything on your laptop first
---------------------------------------------------------------
**Backend** (MySQL running locally, password set in backend/src/main/resources/application.properties
or via env vars DB_USERNAME / DB_PASSWORD):
```bash
cd backend
mvn spring-boot:run
```
CHECK: http://localhost:8080/health shows {"status":"UP"}

**Frontend**
```bash
cd frontend
cp .env.local.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:8080
npm install
npm run dev
```
CHECK: open http://localhost:3000 -> register -> create a project -> create a task.

---------------------------------------------------------------
## STEP 2 – Push the code to GitHub (one repo, two folders)
---------------------------------------------------------------
```bash
cd taskflow-fullstack
git init
git add .
git commit -m "TaskFlow full stack"
git branch -M main
git remote add origin https://github.com/<you>/taskflow.git
git push -u origin main
```
CHECK: the repo shows `backend/` and `frontend/` folders. `.env` files must NOT be in the repo.

---------------------------------------------------------------
## STEP 3 – Create the cloud MySQL database
---------------------------------------------------------------
Render has no free MySQL (its free database is Postgres only, and it expires after 30 days),
and Aiven has retired its free MySQL. A free MySQL-compatible option is **TiDB Cloud Starter**.

1. Sign up at tidbcloud.com -> create a **Starter** (free) cluster.
2. Open the cluster -> **Connect**. Note: host, port (4000), username (looks like `xxxx.root`), password.
   Use exactly the values shown in that dialog.
3. Open the SQL editor and run:  `CREATE DATABASE taskflow_db;`
4. Your three values for Render:
   - DB_URL      = `jdbc:mysql://<HOST>:4000/taskflow_db?sslMode=VERIFY_IDENTITY`
   - DB_USERNAME = the user from the dialog
   - DB_PASSWORD = the password from the dialog

CHECK (optional but recommended): put these 3 values in env vars on your laptop, run the backend
locally again, register a user. If it works locally against TiDB it will work on Render.

Any other MySQL host also works (Railway, a paid Aiven/DigitalOcean DB, etc.) – only DB_URL changes.

---------------------------------------------------------------
## STEP 4 – Deploy the backend on Render
---------------------------------------------------------------
1. render.com -> **New +** -> **Web Service** -> connect your GitHub repo.
2. Settings:
   - Name: `taskflow-api`
   - **Root Directory: `backend`**
   - **Runtime / Language: Docker**   (Dockerfile Path: `./Dockerfile`)
   - Instance type: **Free**
   - Advanced -> Health Check Path: `/health`
3. Environment variables:

| Key | Value |
|---|---|
| DB_URL | jdbc:mysql://<HOST>:4000/taskflow_db?sslMode=VERIFY_IDENTITY |
| DB_USERNAME | from TiDB |
| DB_PASSWORD | from TiDB |
| JWT_SECRET | any random string, 32+ characters |
| CORS_ORIGINS | `http://localhost:3000` for now (we change it in Step 6) |

4. **Create Web Service**. First build takes several minutes.

CHECK: open `https://taskflow-api.onrender.com/health` -> `{"status":"UP"}`.
Copy this URL – the frontend needs it. In Render -> Logs you should see "Started TaskflowApplication".

Free plan notes: the service sleeps after 15 minutes without traffic and takes about a minute to wake up
on the next request. That is normal on the free plan.

---------------------------------------------------------------
## STEP 5 – Deploy the frontend on Vercel
---------------------------------------------------------------
1. vercel.com -> **Add New -> Project** -> import the same GitHub repo.
2. **Root Directory: `frontend`**  (Framework preset is detected as Next.js).
3. Environment Variables:
   - `NEXT_PUBLIC_API_URL` = `https://taskflow-api.onrender.com`   (your Render URL, no trailing slash)
4. **Deploy**.

CHECK: Vercel gives you a URL like `https://taskflow-xyz.vercel.app`. The login page opens.
(Login will show a network/CORS error until Step 6 – that is expected.)

IMPORTANT: `NEXT_PUBLIC_` variables are baked in at build time. If you change it, press **Redeploy** in Vercel.

---------------------------------------------------------------
## STEP 6 – Connect them (CORS) – the most common mistake
---------------------------------------------------------------
Render -> your service -> Environment -> edit `CORS_ORIGINS`:
```
https://taskflow-xyz.vercel.app,https://*.vercel.app
```
(use your real Vercel URL; no trailing slash). Save -> Render redeploys automatically.

FINAL CHECK on the Vercel URL: Register -> Login -> Create project -> Create task -> Dashboard counts update.

---------------------------------------------------------------
## Troubleshooting
---------------------------------------------------------------
| Problem | Fix |
|---|---|
| Browser console: CORS error | `CORS_ORIGINS` must contain the exact Vercel URL (https, no trailing slash). Redeploy Render. |
| "Cannot reach the server" on login | Render free service is waking up – wait 1 minute and retry. Also check NEXT_PUBLIC_API_URL. |
| Render logs: "Communications link failure" / SSL error | Wrong DB_URL/host/port, or missing `sslMode=VERIFY_IDENTITY` for TiDB. |
| Render logs: "Access denied" | Wrong DB_USERNAME / DB_PASSWORD (TiDB username includes the prefix, e.g. `xxxx.root`). |
| Render logs: "Unknown database taskflow_db" | You skipped `CREATE DATABASE taskflow_db;` in Step 3. |
| Render: out of memory | Keep `JAVA_OPTS` small (already `-Xmx300m` in Dockerfile). |
| Changed NEXT_PUBLIC_API_URL but nothing changed | Redeploy on Vercel (build-time variable). |
| 401 after some time | JWT expires after 24h – log in again. |

## API summary
POST /api/auth/register · POST /api/auth/login · GET /api/dashboard · GET/POST /api/projects ·
GET/PUT/DELETE /api/projects/{id} · GET/POST /api/tasks · GET/PUT/DELETE /api/tasks/{id} ·
PATCH /api/tasks/{id}/status · GET /api/users · GET /health
