# Pushti-hackathon
odoo hackathon

## Java Spring Boot Backend (root)
This repo contains a Spring Boot 3 (Java 17) backend for an Inventory Management System:

### Tech
- Spring Boot (Web, Security, Validation, Data JPA)
- PostgreSQL
- JWT auth

### Run
Set env vars (optional):
- `DB_URL` (default `jdbc:mysql://localhost:3306/pushti_inventory?...`)
- `DB_USERNAME` (default `root`)
- `DB_PASSWORD` (default `root`)
- `JWT_SECRET` (min 32 chars; default is insecure)
- `JWT_EXP_MIN` (default `120`)
- `MAIL_USERNAME` (Gmail address for SMTP)
- `MAIL_PASSWORD` (Gmail **App Password** for SMTP)
- `OTP_SECRET` (optional; defaults to `JWT_SECRET`)
- `OTP_TTL_SECONDS` (default `300`)
- `OTP_DIGITS` (default `6`)

Start the app (downloads Maven + deps on first run):
- Windows: `.\mvnw.cmd spring-boot:run`
- Mac/Linux: `./mvnw spring-boot:run`

### Using SQL Server (SSMS)
This project supports SQL Server via a Spring profile:
- Start with profile: `.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=sqlserver`
- Or: `java -jar target\inventory-0.0.1-SNAPSHOT.jar --spring.profiles.active=sqlserver`

Default SQL Server config is in `src/main/resources/application-sqlserver.yml`.

On first startup it seeds 2 warehouses (`MAIN`, `SEC`).

### Swagger UI
After starting the app, open:
- `http://localhost:8080/swagger-ui/index.html` (or `http://localhost:8080/swagger-ui.html`)

### APIs
Auth (public):
- `POST /auth/signup`
- `POST /auth/login` (returns JWT token)
- `POST /auth/forgot-password` (emails a 6-digit OTP)
- `POST /auth/reset-password` (email + otp + newPassword)

All below require `Authorization: Bearer <token>`:
- `GET /products` (optional `?sku=...`)
- `POST /products`
- `PUT /products/{id}`
- `DELETE /products/{id}`

- `GET /categories`
- `POST /categories`

- `GET /warehouses`
- `POST /warehouses`

- `GET /locations` (optional `?warehouseId=...`)

- `POST /receipts`, `GET /receipts` (receipt increases stock when `status=COMPLETED`)
- `POST /deliveries`, `GET /deliveries` (delivery decreases stock when `status=COMPLETED`)
- `POST /transfers`, `GET /transfers` (moves stock when `status=COMPLETED`)
- `POST /adjustments`, `GET /adjustments` (`INCREASE`/`DECREASE`/`SET` on `locationId`)

- `GET /dashboard` returns `{ totalProducts, lowStock, pendingReceipts, pendingDeliveries }`
