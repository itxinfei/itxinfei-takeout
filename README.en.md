# Xinfei Takeaway (itxinfei-takeout)

[中文](README.md) · English

A full-stack restaurant management system grown from the real operating needs of a restaurant, built as a Spring Boot + Vue monolith: one instance, one Jar, serving the admin console, the customer ordering front and the rider delivery front. It covers dine-in, takeaway, purchasing and stock, membership marketing, multi-channel payment, receipt printing and business reporting.

- **Admin console** — Vue 3 + Element Plus, 70 pages, where staff run the day
- **Customer ordering H5** — Vue 3 + Vant 4, 26 pages: scan to order, delivery, member centre
- **Rider delivery H5** — Vue 3 + Vant 4, 8 pages: grab and receive orders, live GPS tracking

All three fronts are build-free static assets served directly by Spring Boot, so a change shows on refresh. The data layer uses a MyBatis-Plus row-level tenant plugin that injects `tenant_id` automatically and rejects queries when tenant context is missing rather than degrading to a full scan — one system can serve several brands and stores without mixing their data. Integration skeletons for Meituan, JD, Ele.me and Douyin are stubbed behind a factory + adapter and disabled by default.

## Scale

41 modules (40 business + 1 demo), 136 tables, 1,160 `@Test` methods, 954 Java files. Tenant isolation, money safety, stock cost, fulfillment, concurrent ordering and idempotent refunds are implemented along real business paths. Clone it, create the database, and it runs — see the quick start.

## Tech stack

JDK 25, Spring Boot 4.0.10, Spring Framework 7, Spring MVC / AOP, Jakarta EE 11, MyBatis-Plus 3.5.18.1 (Boot 4 starter), MySQL 8.4, HikariCP, Redis + Spring Session, Flyway 12.4.0, Hutool, SpringDoc OpenAPI 3.1.1, Apache POI, iText, ZXing, Jackson 3, Jasypt, Spring Security Crypto, Actuator. Payments: WeChat Pay V3, Alipay, cash on delivery. Real-time: SSE and WebSocket.

## License

GNU AGPL-3.0, with a commercial licence available for closed-source use — see [LICENSE](LICENSE). If you run a modified version as a public service, the modified source must be published; commercial licensing, custom development, private deployment and feature work are available.
## Contact

Questions, bug reports, cooperation and commercial licensing — reach me directly:

- Email: [itxinfei@gmail.com](mailto:itxinfei@gmail.com)
- QQ: 747011882 · QQ group: [661543188](https://qm.qq.com/cgi-bin/qm/qr?k=gNgch-wCkfUu-QbI7DZSudrax2BN7vY0)
- WeChat official account: 心飞为你飞 · scan to follow
  <img src="docs/心飞为你飞.jpg" alt="Xinfei WeChat official account QR code" width="160">
- Gitee: [gitee.com/itxinfei](https://gitee.com/itxinfei) · GitHub: [github.com/itxinfei](https://github.com/itxinfei)