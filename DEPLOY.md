# Deploying FlowForge (free tier)

| Part | Folder | Host |
|---|---|---|
| Database | — | Neon (free Postgres) |
| Message queue | — | Aiven (free Kafka) |
| Email | — | Brevo (free SMTP) |
| API | `primary-backend` | Render (free web service) |
| Webhook receiver | `hooks` | Render (free web service) |
| Outbox → Kafka | `processor` | Railway (free plan) |
| Action runner | `worker` | Railway (free plan) |
| Website | `frontend` | Vercel (Hobby) |

Every service lists the variables it needs in its `.env.example`.

## 1. Neon: database
1. Create a project and copy the **connection string** (`postgresql://...?sslmode=require`). This is `DATABASE_URL` for every backend service.
2. Create the tables and seed data from your machine (requires Node.js):
   ```sh
   cd primary-backend
   npm install
   DATABASE_URL="<neon url>" npm run migrate
   DATABASE_URL="<neon url>" npm run seed
   ```
   Alternatively, add `npm run migrate && npm run seed &&` to the start of the Render start command for `primary-backend`.

## 2. Aiven: Kafka
1. Create a **free Apache Kafka** service.
2. Under *Service settings → Advanced configuration*, enable **`kafka_authentication_methods.sasl`**.
3. On the *Overview* page, pick **SASL** and copy the **Service URI** (`KAFKA_BROKER`), **User** (`KAFKA_USERNAME`), **Password** (`KAFKA_PASSWORD`) and download the **CA certificate** (paste its contents into `KAFKA_CA_CERT`).
4. Under *Topics*, create a topic named **`zap-events`** (the processor also tries to create it).
5. A free service powers off when idle. Power it back on from the console if the processor/worker cannot connect.

## 3. Brevo: email
1. *Senders, Domains & Dedicated IPs → Senders*: add and verify your sender address (`EMAIL_FROM`).
2. *SMTP & API → SMTP*: copy the **SMTP login** (`BREVO_SMTP_USER`) and generate an **SMTP key** (`BREVO_SMTP_PASSWORD`).

## 4. Render: `primary-backend` and `hooks`
Create two **Web Services** from the GitHub repo:

| Setting | primary-backend | hooks |
|---|---|---|
| Root Directory | `primary-backend` | `hooks` |
| Build Command | `npm install && npm run build` | `npm install && npm run build` |
| Start Command | `npm start` | `npm start` |
| Env vars | `DATABASE_URL`, `JWT_PASSWORD` | `DATABASE_URL` |

Free services sleep after 15 minutes idle; the first request then takes about a minute.

## 5. Railway: `processor` and `worker`
Create one project with two services from the GitHub repo:

| Setting | processor | worker |
|---|---|---|
| Root Directory | `/processor` | `/worker` |
| Build Command | `npm run build` | `npm run build` |
| Start Command | `npm start` | `npm start` |
| Env vars | `DATABASE_URL`, Kafka vars | `DATABASE_URL`, Kafka vars, Brevo vars |

## 6. Vercel: `frontend`
1. Import the repo and set **Root Directory** to `frontend`.
2. Env vars: `NEXT_PUBLIC_BACKEND_URL` = Render URL of `primary-backend`, `NEXT_PUBLIC_HOOKS_URL` = Render URL of `hooks`.

## Local development
Copy each `.env.example` to `.env`, fill it in, then run `npm install && npm run dev` in each folder. Without `KAFKA_CA_CERT`/`KAFKA_USERNAME`, services connect to a plain local Kafka at `localhost:9092`.
