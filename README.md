# Voucher SaaS MVP

Minimal SaaS MVP for voucher issuance and redemption with three roles:

- `Admin`: manages merchants and activates subscriptions manually
- `Merchant`: creates vouchers, sees dashboard stats, tracks voucher status
- `Staff`: scans or enters voucher codes and redeems them

## Stack

- Next.js 16
- Node.js
- PostgreSQL
- Prisma

## Local Setup

1. Install dependencies

```bash
npm install
```

2. Ensure PostgreSQL is running on `localhost:5432`

3. Use the provided env values in `.env`

4. Push schema and seed demo data

```bash
npx prisma db push
npm run db:seed
```

5. Start the app

```bash
npm run dev
```

## Docker Setup

Start app + PostgreSQL:

```bash
docker compose up --build
```

Run demo seed data in Docker:

```bash
docker compose --profile seed run --rm seed
```

Docker URLs:

- App: `http://localhost:3000`
- Postgres: `localhost:5432`

## Demo Login

- Admin: `+998900000001`
- Merchant: `+998900000002`
- Staff: `+998900000003`
- Password: `demo12345`

## Core MVP Flow

- Merchant creates voucher batches with amount, expiry, and quantity
- Unique voucher codes are generated as `VCH-XXXXXX`
- Staff validates vouchers by QR scan or manual input
- Voucher redemption is protected against double-use and expiry
- Admin activates merchant subscriptions manually

## Verification

- `npm run lint`
- `npm run build`
- `npx prisma db push`
- `npm run db:seed`
- `docker compose up --build`
