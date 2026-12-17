<p align="center"><img src="docs/brand/banner.png" alt="ITXINFEI TAKEOUT" width="100%"/></p>

<div align="center">

<h3>A full-stack restaurant system covering dine-in, takeaway, purchasing and stock, membership marketing and delivery, with an AI engine built in</h3>

Admin console, customer ordering H5 and rider delivery H5 share one backend and one database, packaged as a single Jar

<p>
<img src="docs/badges/shield-01.svg" alt="JDK 25">&nbsp;
<img src="docs/badges/shield-02.svg" alt="Spring Boot 4.0.10">&nbsp;
<img src="docs/badges/shield-13.svg" alt="Vue 3.5.44">&nbsp;
<img src="docs/badges/shield-07.svg" alt="MySQL 8.4.13">&nbsp;
<img src="docs/badges/shield-08.svg" alt="Redis 8.10.3">&nbsp;
<img src="docs/badges/shield-32.svg" alt="AGPL-3.0">
</p>

<p>
<img src="docs/badges/shield-34.svg" alt="41 business modules">&nbsp;
<img src="docs/badges/shield-35.svg" alt="136 database tables">&nbsp;
<img src="docs/badges/shield-36.svg" alt="1160 automated tests">&nbsp;
<img src="docs/badges/shield-37.svg" alt="104 frontend pages">
</p>

<p>
<a href="https://itxinfei-takeout.pages.dev/"><img src="docs/badges/shield-39.svg" alt="Project site"></a>&nbsp;
<a href="https://gitee.com/itxinfei/itxinfei-takeout"><img src="docs/badges/shield-40.svg" alt="Gitee repository"></a>&nbsp;
<a href="https://gitee.com/itxinfei/itxinfei-takeout"><img src="docs/badges/shield-41.svg" alt="Star"></a>&nbsp;
<a href="https://github.com/itxinfei/itxinfei-takeout"><img src="docs/badges/shield-github.svg" alt="GitHub mirror"></a>
</p>

<p align="center">
  <b>GitHub Pages</b>　
  <a href="https://itxinfei.github.io/itxinfei-takeout/"><b>🌐 Home</b></a> ·
  <a href="https://itxinfei.github.io/itxinfei-takeout/demo/admin/"><b>🖥 Admin Demo</b></a> ·
  <a href="https://itxinfei.github.io/itxinfei-takeout/demo/app/"><b>📱 Ordering H5</b></a> ·
  <a href="https://itxinfei.github.io/itxinfei-takeout/demo/rider/login"><b>🛵 Rider Demo</b></a> ·
  <a href="https://itxinfei.github.io/itxinfei-takeout/demo/miniapp/"><b>🧩 WeChat Ordering Demo</b></a>
</p>

<p align="center">
  <b>Cloudflare</b>　
  <a href="https://itxinfei-takeout.pages.dev/"><b>🌐 Home</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/admin/"><b>🖥 Admin Demo</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/app/"><b>📱 Ordering H5</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/rider/login"><b>🛵 Rider Demo</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/miniapp/"><b>🧩 WeChat Ordering Demo</b></a>
</p>

<p align="center"><a href="README.md">简体中文</a> · <b>English</b></p>

<p align="center"><sub>The demos are static mock data and do not call a real backend. Entry code <code>itxinfei</code> (identical on Cloudflare and GitHub Pages); demo account <code>admin / 123456</code> is prefilled — just click login on each portal. A full backend deployment follows "Quick start". GitHub Pages is the backup mirror.</sub></p>

</div>

<table align="center">
<tr>
<td align="center" width="100%">
<b>Licensed under AGPL-3.0 (dual licensing): free to use, modify and distribute, including commercial use; serving the public over a network requires publishing the modified source. A commercial licence is available for closed-source use</b><br>
Commercial licensing, custom development, private deployment, feature work and project walkthroughs are available — see "Contact the author" at the end.
</td>
</tr>
</table>

---

## 1. Introduction

**ITXINFEI Takeout** is a full-stack restaurant management system built from the real operating needs of a restaurant, based on a **Spring Boot + Vue monolith**. One instance and one Jar carry the admin console, the customer ordering front and the rider delivery front, covering dine-in, takeaway, purchasing and stock, membership marketing, multi-channel payment, receipt printing and business reporting.

- **Admin console** — Vue 3 + Element Plus, 70 pages; the main place staff run the day
- **Customer ordering H5** — Vue 3 + Vant 4, 26 pages: scan to order, delivery, member centre
- **Rider delivery H5** — Vue 3 + Vant 4, 8 pages: grab and receive orders, live GPS tracking

All three fronts are build-free native-JS static assets served directly by Spring Boot, so a change shows on refresh.

The data layer uses a **MyBatis-Plus row-level tenant plugin** that injects `tenant_id` automatically and rejects queries when tenant context is missing rather than degrading to a full scan — one system can serve several brands and stores without mixing their data. Integration skeletons for Meituan, JD, Ele.me and Douyin are stubbed behind a factory + adapter and disabled by default; implement the protocol layer per each platform's official docs when needed.

> ### Scale
>
> **41 modules (40 business + 1 demo) · 136 tables · 1,160 `@Test` methods · 954 Java files**. Multi-tenant isolation, money safety, stock cost, fulfillment delivery, concurrent ordering and idempotent refunds are implemented along real business paths. Clone it, create the database, and it runs — see Quick start.

---

## 2. Core advantages

<table>
<tr>
<td width="50%">

### AI capabilities

Connected to DeepSeek, Qwen, OpenAI and Zhipu GLM, with SSE streaming for smart ordering recommendations, dish copy generation, business analysis, multi-turn chat and user profiling. Providers fail over and can be hot-swapped in the admin; the first token times out and trips a circuit breaker; with no provider configured it automatically falls back to Mock.

### Multi-tenant

The MyBatis-Plus row-level tenant plugin injects `tenant_id` automatically; tenant context lives in `ThreadLocal` and a missing context rejects the query. One system serves multiple merchants or brands and can be delivered as SaaS.

### Rider delivery

Delivery does not depend on a third-party platform. Riders grab orders, managers dispatch manually, and pickup/delivery status flows through a state machine; rider location is reported via GPS, delivery fees are tiered by fence and distance, and completed orders post to the ledger automatically.

</td>
<td width="50%">

### Money chain

WeChat Pay V3, Alipay and cash-on-delivery channels, with payment callbacks driven by a state machine; refunds are idempotent, full refunds automatically restock inventory, and partial refunds are supported. Cashier daily settlement, offline payment vouchers, merchant withdrawal and invoicing all live on the same ledger.

### Purchasing & stock

Raw-material archives support BOM recipes; suppliers, purchase inbound, stocktaking, inventory flow and cost accounting form one chain. Dishes deduct ingredients automatically by recipe on sale and restore them on refund; business reports and financial profit analysis read the same stock-cost data.

### Security & quality

Row-level tenant isolation, CSRF tokens, Redis sliding-window rate limiting, BCrypt passwords (compatible with legacy MD5 and upgraded at login), `#{}` prepared statements, XSS escaping, log masking and Jasypt config encryption. Rate limiting degrades to local in-memory sliding window when Redis is down but still rejects rather than allowing through. **1,160 `@Test` methods and a JaCoCo coverage report** — run the suite after changes to see if anything broke.

</td>
</tr>
</table>

---

## 3. Interface preview

### Admin console

<p align="center">
  <img src="docs/screenshots/02-dashboard.png" width="90%" alt="Dashboard"
       style="border-radius:10px; border:1px solid #e5e7eb; box-shadow:0 2px 8px rgba(0,0,0,.06);">
  <br><sub>Dashboard: today's orders, revenue, todos, 7-day trend, top dishes, status distribution</sub>
</p>

<table align="center">
<tr>
<td align="center" width="25%"><img src="docs/screenshots/01-login.png" width="96%" alt="Login" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Login</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/03-orders.png" width="96%" alt="Orders" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Order management</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/04-dishes.png" width="96%" alt="Dishes" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Dish management</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/05-setmeals.png" width="96%" alt="Set meals" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Set-meal management</sub></td>
</tr>
<tr>
<td align="center" width="25%"><img src="docs/screenshots/06-categories.png" width="96%" alt="Categories" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Categories</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/07-employees.png" width="96%" alt="Employees" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Employees</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/08-dining.png" width="96%" alt="Dining tables" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Dining tables</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/09-cashier.png" width="96%" alt="Cashier" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Cashier</sub></td>
</tr>
<tr>
<td align="center" width="25%"><img src="docs/screenshots/10-inventory.png" width="96%" alt="Purchase inbound" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Purchase inbound</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/11-reports.png" width="96%" alt="Reports" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Business reports</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/13-ai.png" width="96%" alt="AI assistant" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>AI assistant</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/15-marketing.png" width="96%" alt="Marketing" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Marketing campaigns</sub></td>
</tr>
<tr>
<td align="center" width="25%"><img src="docs/screenshots/12-evaluations.png" width="96%" alt="Reviews" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Review management</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/14-roles.png" width="96%" alt="Roles" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Roles & permissions</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/16-payment.png" width="96%" alt="Payment config" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Payment configuration</sub></td>
<td align="center" width="25%"><sub>70 admin pages in total<br>(representative pages shown)</sub></td>
</tr>
</table>

### Customer ordering H5

<table align="center">
<tr>
<td align="center" width="25%"><img src="docs/screenshots/c-02-home.png" width="96%" alt="Home" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Home</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/c-03-menu.png" width="96%" alt="Menu" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Ordering</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/c-04-orders.png" width="96%" alt="Orders" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Orders</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/c-06-member.png" width="96%" alt="Member centre" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Member centre</sub></td>
</tr>
<tr>
<td align="center" width="25%"><img src="docs/screenshots/c-07-ai.png" width="96%" alt="AI assistant" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>AI assistant</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/c-05-profile.png" width="96%" alt="Profile" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Profile</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/c-10-qrcode.png" width="96%" alt="Scan to order" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Scan-to-order QR</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/c-12-message.png" width="96%" alt="Messages" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Message centre</sub></td>
</tr>
</table>

### Rider delivery H5

<table align="center">
<tr>
<td align="center" width="25%"><img src="docs/screenshots/rider-02-hall.png" width="96%" alt="Order hall" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Order grab hall</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/rider-03-my-tasks.png" width="96%" alt="My tasks" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>My tasks</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/rider-04-detail.png" width="96%" alt="Task detail" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Task detail</sub></td>
<td align="center" width="25%"><img src="docs/screenshots/rider-01-login.png" width="96%" alt="Rider login" style="border-radius:8px;border:1px solid #e5e7eb;"><br><sub>Rider login</sub></td>
</tr>
</table>

---

## 4. Feature list

| Category | Modules |
|------|------|
| Transaction core | Dish categories, dish management (multiple flavours/specs/images/BOM recipes), set meals, cart, delivery address, order placement, order state machine, order notes, order urging, user reviews, reorder |
| Fulfillment & delivery | Fence validation, tiered/distance delivery fees, own rider system (grab hall, manager dispatch, live GPS), dine-in table opening, kitchen KDS screen, cashier/kitchen receipt printing, self-pickup verification |
| Cashier & payment | WeChat Pay V3, Alipay, cash on delivery, multi-channel backend config, payment callback reconciliation, full/partial refunds (idempotent), cashier, daily settlement, offline payment voucher upload, invoice title/records, merchant withdrawal |
| Purchasing & stock | Raw-material archives, supplier management, purchase inbound, stocktaking, inventory flow ledger, dish BOM auto-deduction, cost accounting, refund auto-restock |
| Membership & marketing | Member levels, points, balance stored value, coupons (full-reduction/discount/no-threshold), flash sale, full-reduction, gift-with-purchase, new-customer discount, group buying, referral rewards, favorites, user profiling |
| Operations management | Data dashboard, business reports (revenue/orders/average order value/top sellers), financial profit analysis, multi-store management, staff attendance, scheduling, overdue-order alerts, Excel/PDF export |
| Platform & system | AI engine, multi-platform takeaway integration skeletons (Meituan/JD/Ele.me/Douyin), notifications (SMS/in-app/SSE push), RBAC roles, operation log audit, scheduled jobs, administrative regions, data dictionary |

### Security

Session + HttpOnly Cookie authentication (HttpSession in Redis, shared login state across replicas) · MyBatis-Plus row-level tenant isolation (fail-closed when context missing) · CSRF token · Redis sliding-window rate limiting `@RateLimit` (auto-degrades to local memory when Redis fails, still rejects) · all SQL via `#{}` prepared statements · XSS output escaping · security response headers · BCrypt password hashing (compatible with legacy MD5 and auto-upgraded at login) · login/key-operation audit logs · sensitive log masking · Jasypt `ENC()` config encryption.

---

## 5. Who it is for

| You are… | What ITXINFEI Takeout gives you |
|---|---|
| CS student | Three fronts, AI, multi-tenancy and real payments in one project — great for reading source, graduation projects and resume |
| Restaurant owner / entrepreneur | Private deployment after a commercial licence; data stays on your own machine, one system runs the store without yearly SaaS fees |
| Full-stack developer | Layering, multi-tenancy, payments and 1,160 `@Test` methods — ready for secondary development or as a scaffold |
| Outsourcing / tech team | Commercial licence available for client delivery; no need to build the skeleton from scratch |

---

## 6. Tech stack

### Backend

| Layer | Selection |
|---|---|
| Core framework | JDK 25 · Spring Boot 4.0.10 · Spring Framework 7 · Spring MVC · Spring AOP (AspectJ) · Jakarta EE 11 |
| Persistence | MyBatis-Plus 3.5.18.1 (spring-boot4-starter + jsqlparser) · MySQL Connector/J 9.7.0 · HikariCP 7.0.2 |
| Cache & locks | Redis · Spring Data Redis · Spring Session Redis (HttpSession in Redis) · Commons Pool2 · distributed locks · sliding-window rate limiting |
| Data migration | Flyway 12.4.0 (spring-boot-flyway + flyway-mysql) |
| Business utilities | Hutool 5.8.48 · Commons Lang3 · Commons Text 1.15.0 · Lombok 1.18.48 · Bean Validation |
| Payments | WeChat Pay V3 (wechatpay-java 0.2.17) · Alipay SDK 4.40.1044.ALL · cash on delivery |
| Messaging & real-time | Aliyun SMS SDK 4.7.10 · SSE (SseEmitter) · WebSocket · Spring async executor |
| Docs & export | SpringDoc OpenAPI 3.1.1 · Apache POI 5.5.1 (Excel) · iText 5.5.13.6 + Asian fonts 5.2.0 (PDF) · ZXing 3.5.4 (QR codes) |
| Serialization | Jackson 3 (`tools.jackson`, fully replacing Jackson 2) |
| Security & ops | Jasypt 4.0.4 config encryption · Spring Security Crypto · Actuator · global exception handling · TraceId |

### Frontend

| Front | Selection |
|---|---|
| Admin console | Vue 3.5.44 · Element Plus 2.14.7 · Axios · ECharts 5 · native JS (build-free) |
| Customer ordering H5 | Vue 3.5.44 · Vant 4.10.2 · Remix Icon · Axios · native JS (build-free) |
| Rider delivery H5 | Vue 3.5.44 · Vant 4.10.2 · Remix Icon · GPS · Axios |
| Design system | Shared design tokens across the three fronts · unified `crud-table` / `crud-dialog` component conventions |

### AI & testing

| Category | Selection |
|---|---|
| AI engine | DeepSeek · Qwen · OpenAI · Zhipu GLM; adapter + factory pattern, multi-provider failover, hot switch in admin |
| Test framework | JUnit 5 · Mockito 5.23 · Spring Boot Test · MockMvc · real MySQL + Redis integration tests |
| Quality | JaCoCo 0.8.13 coverage · maven-surefire 3.5.6 (reuses JVM, JaCoCo agent loaded once) |

---

## 7. Quick start

### Requirements

| Dependency | Version |
|---|---|
| JDK | **25** (`java.version=25` in pom, compiled with `release=25`; make sure `JAVA_HOME` points to JDK 25, JDK 21 or below fails to compile) |
| MySQL | 8.0 |
| Redis | 8.10.3 (Docker image `redis:8.10.3-alpine`) |
| Maven | 3.9+ (Boot 4 minimum 3.6.3; tested with 3.9.16) |

> All three fronts are build-free static assets (Vue 3 global build + browser-native JS); Node.js is not required to run. Node is only needed for the UI-convention pre-commit gate (`scripts/lint-ui-conventions.js`). The Playwright E2E suite lives in the local `tests/` directory and is not published per `.gitignore`.

> For contributors, run `bash hooks/install.sh` once to install the UI-convention pre-commit gate: ERROR-level violations block commits; rules and exemptions are documented at the top of `scripts/lint-ui-conventions.js`.

### Startup steps

```bash
# 1. Clone
git clone https://gitee.com/itxinfei/itxinfei-takeout.git
cd xinfei

# 2. Create the database (utf8mb4 is mandatory, otherwise Chinese data is garbled)
mysql -uroot -p -e "CREATE DATABASE IF NOT EXISTS xinfei CHARACTER SET utf8mb4;"

# 3. Start: dev profile lets Flyway create tables + write minimal seed (V1 full schema
#    129 tables, V2 tenant/store/super-admin, V3+ incremental, currently V17)
mvn spring-boot:run
```

> **Migration mechanism**: schema scripts live in `src/main/resources/db/migration/`; `V1` is the full baseline (129 tables), `V2` is minimal login data, new changes increment from `V3`, currently latest `V17`; together with 7 tables added by later migrations the database totals 136 tables. Conventions and the known schema-drift list are in `docs/FLYWAY_MIGRATION.md`.
> An existing database (e.g. restored from the full demo dump `db/xinfei.sql`) only records a version=2 baseline row on first start; it does **not** replay V1/V2 or overwrite existing data.
>
> The legacy manual path also works (`src/test/resources/schema*.sql` + `db/seed-minimal.sql`, `CREATE TABLE IF NOT EXISTS` idempotent): create tables manually then start, Flyway only records a baseline. This fixture has been verified against the V1 baseline since 2026-10-16 (129 tables, zero drift in columns, indexes and collation); either path is valid — see section 7 of `docs/FLYWAY_MIGRATION.md`.
>
> For a full environment with demo data: the complete dump with all tables and per-front demo data is not published (large and contains local customisation); contact the author via the end of this README. Importing an empty database and starting only records a baseline.

After startup:

| App | URL | Default account |
|---|---|---|
| Admin console | http://localhost:8080/backend/index.html | `admin` / `123456` |
| Customer ordering | http://localhost:8080/front/index.html | phone SMS code login (new numbers auto-register; dev code in logs) |
| Rider app | http://localhost:8080/rider/login.html | no rider data in a fresh DB; create riders in admin first |
| API docs | http://localhost:8080/swagger-ui.html | — |

> **Change the default password immediately after first login.**

### One-click Docker deployment (no JDK/MySQL/Redis install)

For a self-hosted server or a small shop's cashier machine (Docker with compose plugin required):

```bash
cp .env.example .env        # adjust DB password / port / public URL (phone scan uses LAN IP)
bash docker/up.sh   # build image + start MySQL 8 / Redis 7 / app + auto-create database
```

- On first start `docker/db-init.sh` only ensures the `xinfei` database exists; creating 136 tables + minimal seed (`admin`/`123456`) is done by Flyway during app startup (`FLYWAY_ENABLED` defaults true, see `.env.example`). An existing database only records a baseline row and does not touch business data.
- Default `prod` profile: SMS and payment mocks are on (codes only logged, orders use simulated payment). Turn them off via environment variables after connecting real WeChat/Alipay.
- Persistence: `mysql-data` / `redis-data` / `app-uploads` Docker volumes; uploaded images live in `app-uploads`.
- Daily operations:

```bash
bash docker/backup.sh                                     # back up the whole DB to backups/
bash docker/restore.sh backups/xinfei-xxx.sql.gz          # restore (overwrites data, with confirmation)
docker compose logs -f app                                # view logs
docker compose down                                       # stop (volumes kept)
```

<details>
<summary><b>Frontend changes not taking effect?</b></summary>

`spring-boot:run` serves static assets from `target/classes`; after editing HTML/JS/CSS sync once and hard-refresh (`Ctrl + Shift + R`):

```bash
mvn process-resources
```

</details>

### Production deployment

```bash
mvn clean package -DskipTests
java -jar target/xinfei_takeout-1.0-SNAPSHOT.jar --spring.profiles.active=prod
```

Production parameters come from `application-prod.yml` (environment-variable injection; sensitive values support Jasypt `ENC(...)`).

---

## 8. AI configuration

- **Works with zero config**: with no AI provider configured, capabilities automatically use Mock mode and the system runs normally.
- **Connect a real model (recommended)**: fill in provider and API key in admin "AI Provider Management" (stored in the `ai_provider_config` table). Providers fail over and can be switched without restart.
- Supported providers: DeepSeek, Qwen, OpenAI, Zhipu GLM; capabilities cover smart ordering recommendations, dish copy, business analysis, multi-turn chat and user profiling.
- SMS and push also default to `mock-mode=true` (only logged, not actually sent); see `application.yml` for real channels.

---

## 9. Testing

> **Tests and development share the local `xinfei` database**, isolated by "tenant + namespace": demo data belongs to tenant 1, automated test data to tenant 999 (high ID to avoid collision).
> **Red line: never point tests at a public / production database.** Test cleanup (`TestDatabaseCleaner` and `@Sql`) only deletes tenant 999 data or the `test:` namespace and does not affect tenant 1 demo data; explicit primary keys for new tests should use the 990000+ high segment (`TestIdGuard` fails fast on collision).

```bash
# Full test suite (local MySQL + Redis required)
mvn test

# Compile check (mandatory after Java changes)
mvn clean compile
```

The backend has **157 executable test classes (plus one abstract base `BaseControllerTest`) and 1,160 `@Test` methods**, including unit tests, Spring integration tests and concurrency load tests; JaCoCo produces a coverage report. Surefire reuses the JVM and fixes the heap at 4096m to avoid crashes from repeated forks with the JaCoCo agent and Spring context.

---

## 10. Project structure

```
xinfei/
├── src/main/java/com/xinfei/
│   ├── XinfeiApplication.java     # entry class
│   ├── common/                    # shared components
│   │   ├── R.java                 #   unified response
│   │   ├── BaseContext.java       #   ThreadLocal user/tenant context
│   │   ├── GlobalExceptionHandler.java   # global exception handling
│   │   ├── RateLimit(+Aspect).java       # Redis sliding-window rate limit
│   │   ├── MyMetaObjectHandler.java      # auto-fill createTime/updateUser
│   │   ├── PasswordUtils / CsrfTokenUtil / LogMaskUtils
│   │   ├── annotation/ aspect/ event/ validation/ utils/
│   ├── config/                    # WebMvc / MyBatis / Redis / Session Redis / Jackson /
│   │                              #   OpenAPI / CORS / async / scheduling / filters / Jasypt / WebSocket
│   ├── filter/                    # login check, security headers, trace id
│   ├── dto/  enums/  utils/
│   └── module/                    # 41 business modules, each with controller/service/mapper/model/dto
│       ├── [Transaction core] order/ dish/ setmeal/ category/ shopping/ address/ payment/ groupbuy/
│       ├── [Fulfillment] delivery/ platform/ dining/ printer/ kds/
│       ├── [Operations] store/ dashboard/ report/ cost/ finance/ withdraw/ cashier/ attendance/ schedule/ urgency/
│       ├── [Membership] member/ user/ customer/ marketing/ recommend/ notification/ invoice/ favorite/ subsidy/
│       └── [Platform] ai/ auth/ sys/ tenant/ region/ common/ export/ inventory/ concurrency/
├── src/main/resources/
│   ├── backend/                    # admin console (Element Plus, 70 pages)
│   ├── front/                     # customer ordering H5 (Vant 4, 26 pages)
│   ├── rider/                     # rider delivery H5 (Vant 4, 8 pages)
│   ├── shared/                    # shared across fronts (CSRF core, status dict, design tokens)
│   ├── scripts/rate_limit.lua     # Redis rate-limit Lua script
│   └── application.yml / application-dev.yml / application-prod.yml
├── src/main/resources/db/migration/   # Flyway migrations (V1 baseline / V2 seed / V3~V17 increments)
├── src/test/                      # JUnit 5 tests (157 classes / 1160 @Test)
│   └── resources/schema*.sql      # test fixtures (@Sql; structure follows db/migration)
├── db/
│   └── seed-minimal.sql           # minimal init data (legacy manual path; Flyway path merged into V2)
├── docs/                          # architecture / data model / module API docs + screenshots/
├── scripts/                       # only lint-ui-conventions.js is published; other local tools stay out of git
└── pom.xml
```

---

## 11. Extended documentation

| Document | Description |
|---|---|
| [Project overview](docs/项目总览.md) | Business background and overall design |
| [Modules & APIs](docs/模块与接口.md) | Module and interface list |
| [Data model](docs/数据模型.md) | 136 tables and relationships |
| [Architecture design](docs/架构设计.md) | Key technical choices and decisions |
| [Admin page list](docs/后台页面清单.md) | All admin pages index |
| [Wiki](docs/wiki/) | Three onboarding tracks: quick start, deployment ops, secondary development |

> The repository also ships a self-built documentation site (zero-dependency GFM renderer); after starting locally you can browse module APIs and general docs.

---

## 12. FAQ

<details>
<summary><b>Garbled Chinese / table creation errors when importing SQL?</b></summary>

1. Missing `--default-character-set=utf8mb4` (most common) — without it the MySQL client interprets the script as GBK;
2. Database created without a charset: `CREATE DATABASE xinfei CHARACTER SET utf8mb4;` (or `ALTER DATABASE xinfei CHARACTER SET utf8mb4;`);
3. The Flyway path (recommended) avoids garbling: `spring.flyway.encoding=UTF-8` is fixed; to start over, `DROP DATABASE xinfei;` and rebuild, V1/V2 replay on next start;
4. Manual `schema*.sql` is idempotent — "table already exists" is normal.
</details>

<details>
<summary><b>Cannot log in after creating tables / wrong username or password?</b></summary>

The Flyway path avoids this: V2 writes the tenant, store and `admin` (password 123456). Only when manually importing `schema*.sql` without `db/seed-minimal.sql` is the `employee` table empty.
</details>

<details>
<summary><b>How to reset the admin password?</b></summary>

Passwords use BCrypt (strength 10), compatible with legacy MD5 and auto-upgraded at login. If you forget it, update the database directly (`password_type` = `BCRYPT`):

```sql
UPDATE employee SET password = '<BCrypt hash>', password_type = 'BCRYPT' WHERE username = 'admin';
```

After login you can also change it via API (old password required, new password at least 6 chars):

```bash
curl -c c.txt -X POST http://localhost:8080/employee/login \
  -H "Content-Type: application/json" -d '{"username":"admin","password":"原密码"}'
curl -b c.txt -X PUT http://localhost:8080/employee/password \
  -H "Content-Type: application/json" -d '{"oldPassword":"原密码","newPassword":"新密码"}'
```
</details>

<details>
<summary><b>AI assistant does not work / gives wrong answers?</b></summary>

1. With no provider configured, Mock mode returns placeholder content — expected;
2. If configured, check that the provider is enabled in admin "AI Provider Management" and the API key is valid with balance;
3. Check AI call errors in application logs. SMS and push also default to `mock-mode=true`; set them explicitly in `application.yml` for real channels.
</details>

<details>
<summary><b>Scheduled platform takeaway task throws UnknownHostException?</b></summary>

Multi-platform integration is only a placeholder skeleton, controlled by `xinfei.platform.sync-enabled=false` and sends no requests by default. Seeing this log means the switch was turned on; keep it `false` until the protocol layer is implemented per official docs.
</details>

<details>
<summary><b>API reports "table does not exist"?</b></summary>

Structure follows Flyway: add tables/columns as `src/main/resources/db/migration/V<n>__description.sql` (auto-executed in dev, inject `FLYWAY_ENABLED=true` in prod) and sync `src/test/resources/schema*.sql` for test fixtures. If an API reports a missing table, first check whether `flyway_schema_history` is missing this version, then confirm the test fixture is in sync.
</details>

<details>
<summary><b>mvn compile reports a JDK version error?</b></summary>

The project requires JDK 25 (`java.version=25` in pom, compiled with maven-compiler-plugin `release`). If the local `java` is an older version and `JAVA_HOME` is empty, you get `release version 25 not supported` or `invalid target release: 25`. Point `JAVA_HOME` at JDK 25 and rebuild:

```bash
export JAVA_HOME=/path/to/jdk-25                    # Windows: set JAVA_HOME=D:\Program Files\Java\jdk-25
mvn clean compile
```
</details>

<details>
<summary><b>API returns 429 / Redis errors?</b></summary>

Rate limiting is based on the Redis sliding window. When Redis is unavailable it degrades to a local in-memory sliding window (fail-closed, never directly allowing through); a warning is logged and it self-heals when Redis recovers. In dev you can lower the threshold for specific APIs in `application-dev.yml`.
</details>

---

## 13. Commercial services & contact

<div align="center">

<table>
<tr>
<td align="center" width="50%">

### Paid technical services

This project uses dual licensing: default [AGPL-3.0](./LICENSE), free to use, modify and distribute including commercial use; serving the public over a network requires publishing the modified full source per article 13. Closed-source commercial use (private deployment without source disclosure, secondary-development resale, closed-source SaaS) requires a commercial licence — see [LICENSE-COMMERCIAL.md](./LICENSE-COMMERCIAL.md). The author also provides paid technical support:

- Secondary development and feature customisation (platform integration, new business, UI adjustments)
- Private deployment delivery (servers, domains, payment merchant configuration)
- Project walkthroughs and graduation-project Q&A (architecture, source, interview points)
- Full database dump and demo data
- Daily technical Q&A and long-term maintenance

</td>
<td align="center" width="50%">

### Join the community

<img src="docs/心飞为你飞.jpg" width="170" alt="ITXINFEI WeChat official account QR code" style="border-radius:8px;border:1px solid #e5e7eb;">

<sub>Scan to follow the WeChat official account "心飞为你飞"</sub>

<br>

Repository: [gitee.com/itxinfei/itxinfei-takeout](https://gitee.com/itxinfei/itxinfei-takeout)　·　[github.com/itxinfei/itxinfei-takeout](https://github.com/itxinfei/itxinfei-takeout)<br>
Site: [itxinfei.github.io/itxinfei-takeout](https://itxinfei.github.io/itxinfei-takeout/)　·　[itxinfei-takeout.pages.dev](https://itxinfei-takeout.pages.dev/)<br>
API docs: [GitHub Pages](https://itxinfei.github.io/itxinfei-takeout/api.html)　·　[Cloudflare](https://itxinfei-takeout.pages.dev/api.html)　·　Docs site: [GitHub Pages](https://itxinfei.github.io/itxinfei-takeout/doc.html)　·　[Cloudflare](https://itxinfei-takeout.pages.dev/doc.html)

</td>
</tr>
</table>

<br>

### If this project helps you, welcome to star

<a href="https://gitee.com/itxinfei/itxinfei-takeout"><img src="docs/badges/shield-41.svg" alt="Star"></a>

<br>

### Contact the author

<p align="center">
  <img src="docs/badges/contact-qq.svg" height="28" alt="QQ 747011882">　
  <img src="docs/badges/contact-mail.svg" height="28" alt="Email itxinfei@gmail.com">　
  <a href="https://qm.qq.com/cgi-bin/qm/qr?k=gNgch-wCkfUu-QbI7DZSudrax2BN7vY0"><img src="docs/badges/contact-group.svg" height="28" alt="QQ group 661543188"></a>
</p>

<p align="center"><sub>Deployment, secondary development and graduation-project Q&A — add QQ or email; the group answers faster; for business cooperation add QQ directly.</sub></p>
<p align="center"><sub>Gitee <a href="https://gitee.com/itxinfei">itxinfei</a> · GitHub <a href="https://github.com/itxinfei">itxinfei</a></sub></p>

</div>
