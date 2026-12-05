# Alipay Merchant Payment Integration

Two independent backend starters are provided: `node/` (Node.js 20 + TypeScript + Express) and `java/` (Java 17 + Spring Boot 3).

## Current implementation status

- Health checks and local order creation are implemented.
- Payment creation and payment-notification acceptance deliberately return `501` until the exact Alipay product contract is confirmed.
- This project does **not** pretend that generic page-pay or JSAPI is interchangeable with the merchant product described in the supplied Alipay onboarding guide.
- Never commit application private keys, Alipay public keys, certificates, or production secrets.

## Known configuration

- App ID: `2021004134675067`
- Domain: `ls0723.cn`
- Requested product context: merchant collection order / AI-initiated payment (per user-provided onboarding material)

## Run Node.js

```bash
cd node
cp .env.example .env
npm install
npm run dev
```

## Run Java

```bash
cd java
cp .env.example .env
mvn spring-boot:run
```

## Required before enabling real payments

1. Confirm the exact Alipay product API and current merchant onboarding status for this App ID.
2. Confirm signing algorithm, key/certificate mode, Alipay gateway/public-key verification method, and required request fields from the product-specific official guide.
3. Configure HTTPS callback URLs under `https://ls0723.cn/...` and verify domain ownership/routing.
4. Put secrets in environment variables or a secret manager; never in Git.
5. Implement signature verification, idempotent notification processing, amount/currency checks, and query/reconciliation before marking an order paid.

Until those product-specific details are verified, payment endpoints fail closed by design.
