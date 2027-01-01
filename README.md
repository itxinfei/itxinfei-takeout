<p align="center"><img src="docs/brand/banner.png" alt="心飞外卖 · ITXINFEI TAKEOUT" width="100%"/></p>

<h1 align="center">心飞外卖 · itxinfei-takeout</h1>

<p align="center">
  <b>覆盖堂食、外卖、进销存与配送的餐饮全栈系统，后端内置 AI 助手模块</b><br/>
  Spring Boot 4.0.10 · JDK 25 · MyBatis-Plus · MySQL · Redis · Flyway · UniApp 多端 · AGPL-3.0 + 商业双许可
</p>

<p align="center">
  <b>GitHub Pages</b>　
  <a href="https://itxinfei-takeout.pages.dev/"><b>🌐 官网</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/admin/"><b>🖥️ 后台演示</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/app/"><b>📱 点餐 H5</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/rider/login"><b>🛵 骑手端</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/miniapp/"><b>🧩 微信点餐演示</b></a>
</p>

<p align="center">
  <b>Cloudflare Pages</b>　
  <a href="https://itxinfei-takeout.pages.dev/"><b>🌐 官网</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/admin/"><b>🖥️ 后台演示</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/app/"><b>📱 点餐 H5</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/rider/login"><b>🛵 骑手端</b></a> ·
  <a href="https://itxinfei-takeout.pages.dev/demo/miniapp/"><b>🧩 微信点餐演示</b></a>
</p>

<p align="center">
  <a href="https://gitee.com/itxinfei/itxinfei-takeout" target="_blank">Gitee</a> ·
  <a href="https://github.com/itxinfei/itxinfei-takeout" target="_blank">GitHub</a> ·
  <a href="https://gitee.com/itxinfei/itxinfei-takeout/releases">版本发布</a>
</p>

<p align="center">
  <a href="https://gitee.com/itxinfei/itxinfei-takeout/stargazers"><img src="https://gitee.com/itxinfei/itxinfei-takeout/badge/star.svg?theme=gvp" alt="star"></a>
  <a href="https://gitee.com/itxinfei/itxinfei-takeout/members"><img src="https://gitee.com/itxinfei/itxinfei-takeout/badge/fork.svg?theme=gvp" alt="fork"></a>
</p>

<p align="center">
  <img src="docs/badges/shield-01.svg" alt="JDK 25"/>
  <img src="docs/badges/shield-02.svg" alt="Spring Boot 4.0.10"/>
  <img src="docs/badges/shield-07.svg" alt="MySQL 8.4.13"/>
  <img src="docs/badges/shield-08.svg" alt="Redis 8.10.3"/>
  <img src="docs/badges/shield-32.svg" alt="AGPL-3.0"/>
</p>

<p align="center"><b>简体中文</b> · <a href="README.en.md">English</a></p>

<p align="center"><sub>在线演示为静态 mock 数据，不对接真实后端；入口访问码 <code>itxinfei</code>（Cloudflare 与 GitHub Pages 一致），演示账号 <code>admin / 123456</code> 已预填，各端登录页直接点「登录」即可。完整后端需按「快速启动」本地部署。GitHub Pages 为备用镜像。</sub></p>

---

> **⚠️ 先说清楚：克隆下来跑不起来是正常的**
>
> 本仓库只开放源码，不含建库脚本。数据库表结构与初始化数据随商业授权 / 私有化部署交付，克隆后启动连不上数据源属于预期现象，不是文件漏传。
>
> - **只想知道长什么样** → 点上面的演示地址，静态 mock 数据，不用装任何东西。
> - **要能真跑起来** → 拿预置虚拟机镜像（数据库、缓存、注册中心、消息队列全部配好，导入即用），或走私有化交付同时获取建库脚本。
> - **只想读代码、看架构** → 完全不受影响。
>
> 联系方式见文末。

## 60 秒看懂

心飞外卖（itxinfei-takeout）是一套覆盖**堂食、外卖、进销存与配送**的餐饮全栈教学系统：管理后台、用户点餐 H5、骑手配送 H5 与微信小程序共用一套后端与数据库，打成一个 Jar 部署；后端内置 AI 助手模块（OpenAI 兼容与百度适配器，支持多模态图片附件）。移动端采用 UniApp monorepo（顾客 / 骑手 / 员工三端 + 共享包），管理后台与 H5 由 Spring Boot 静态资源托管。项目采用 **AGPL-3.0 + 商业双许可**。

| 维度 | 说明 |
| --- | --- |
| 定位 | 餐饮外卖 / 堂食 / 进销存 / 配送全栈教学与二次开发骨架，含 AI 助手 |
| 后端 | Spring Boot 4.0.10 + JDK 25 单体应用，约 1118 个 Java 文件、174 个 Controller、132 个 Mapper，端口 8080 |
| 前端 | 后台 / 点餐 H5 / 骑手 H5 由 Jar 静态托管（`src/main/resources/backend|front|rider`）；`miniapp/` 为 UniApp monorepo（顾客 / 骑手 / 员工），Node 24.16.0 |
| 数据 | MySQL + Redis + Flyway 迁移，SQL 脚本 43 个（主库 `xinfei.sql` 与 V1/V10/V12/V13 等迁移） |
| 许可 | AGPL-3.0（默认）+ [商业许可](LICENSE-COMMERCIAL.md) 双授权 |

> **合规提示**：本仓为教学与技术演示，**不接真实资金、不提供支付清算 / 资金池 / 二清，也不提供餐饮经营资质**；支付、提现、外卖平台对接与 AI 输出的生产合规由使用方负责，详见「边界与限制」。

## 三条主线

1. **餐饮交易主线**：堂食 / 外卖下单、购物车、订单、优惠券、会员与微信小程序登录（`wechat-miniapp` 配置，未配置时登录 fail-closed），覆盖顾客点餐 H5 与小程序顾客端。
2. **履约与进销存主线**：骑手配送（骑手 H5 与小程序骑手端）、员工端、采购 / 库存 / 进销存、员工提成（V12 迁移）与财务 / 提现模块（finance 领域），形成下单到配送、采购到结算的闭环教学链路。
3. **平台与智能主线**：管理后台（`/backend/index.html`）统一运营，内置 AI 模块（`module/ai`：OpenAI 兼容 + 百度适配器、多模态附件、线程池与配置属性），并含多租户隔离、CSRF、限流、BCrypt、Jasypt 加密等安全实现。

## 关键数字

以下为 2026-12-19 对当前工作区的结构统计（非压测数据）：

- **后端结构**：根 POM 为**单体**（无 `<modules>`、无 Spring Cloud），约 **1118 个 Java 文件**、**174 个 Controller**、**132 个 Mapper**；主启动类为 `com.itxinfei.takeout.XinfeiApplication`（`src/main/java/com/itxinfei/takeout/XinfeiApplication.java`），服务端口 **8080**（`application.yml` / `application-dev.yml` / 测试配置一致）。
- **版本基线**：Spring Boot **4.0.10**、JDK **25**（根 POM 继承 `spring-boot-starter-parent`）；持久层 MyBatis-Plus、MySQL、Redis、Flyway，支付侧含支付宝 SDK（`alipay` 依赖）。
- **前端形态**：`src/main/resources/` 下 `backend`（管理后台，访问 `/backend/index.html`）、`front`（用户点餐 H5）、`rider`（骑手 H5）、`shared` 等静态资源目录，由后端 Jar 托管，**无独立 npm 构建工程**；`miniapp/` 为 UniApp monorepo：`apps/customer`（`@itxinfei/mini-customer`）、`apps/rider`（`@itxinfei/mini-rider`）、`apps/staff`（`@itxinfei/mini-staff`）、`packages/shared`（`@itxinfei/mini-shared`），另有 `tests/`（`itxinfei-takeout-e2e`）；根与 `miniapp/` 的 `.nvmrc` 均为 **24.16.0**。
- **AI 模块**：`module/ai` 下含 `adapter/AiModelAdapter`、`OpenAICompatibleAdapter`、`BaiduAdapter`、`BaseModelAdapter`、`config/AIConfigProperties`、`AIThreadPoolConfig`、`constant/AiPromptDefaults` 与 `controller/AiAttachmentController`（多模态图片附件）；通过 HTTP 客户端对接模型，**未引入 spring-ai 依赖**，模型与密钥由配置 / 环境变量注入。
- **数据脚本**：共 **43 个 `.sql`**，主库 `xinfei.sql`（约 124 张表 / 92 条 INSERT）、`V1__baseline_schema.sql`（约 129 张表纯 DDL）、`seed-minimal.sql`（最小种子）、`V10__add_user_openid.sql`、`V12__add_employee_commission.sql`、`V13__add_coupon_package.sql` 等 Flyway 迁移，以及 `scan-mojibake-*.sql` 编码扫描脚本；Flyway 开关 `flyway.enabled=${FLYWAY_ENABLED:false}`（当前 `application.yml` **默认关闭**，dev / 部署可经环境变量开启，约定见 `docs/FLYWAY_MIGRATION.md`）。
- **演示与素材**：`docs/demo/` 含 **admin / app / miniapp / rider / overlay / shared / assets** 七组静态演示；`docs/screenshots/` 共 **32 张**截图；`docs/paid/` 附商业交付方案（md + docx）；`docs/brand/banner.png` 为 Banner，`docs/心飞为你飞.jpg` 为公众号二维码，`docs/demo/assets/gate/qrcode.jpg` 为演示门禁二维码。
- **安全实现（项目自述，供参考）**：行级租户隔离（上下文缺失 fail-closed）、CSRF Token、Redis 滑动窗口限流（Redis 故障降级本地内存且仍拒绝）、BCrypt 密码（兼容历史 MD5 并在登录时升级）、`#{}` 预编译、XSS 转义、日志脱敏、Jasypt 配置加密、HttpSession 落 Redis 多副本共享；支付回调在生产须配置真实密钥与签名校验（密钥缺失拒绝回调，fail-closed）。
- **测试**：项目文档称包含千余个自动化测试（旧 README 提及约 1160 个 `@Test`，配置注释另提约 1019 个，口径随版本变化）；本轮**未执行测试**，实际数量与通过率以 `tests/` 与 `mvn test` 为准。
- **编译验证**：2026-12-19 在本机 JDK 25 环境执行 `mvn -DskipTests compile` **EXIT=0**。
- **许可**：默认 **AGPL-3.0**（见 [LICENSE](LICENSE)），并提供 [商业许可说明](LICENSE-COMMERCIAL.md)。

## 为什么选它

- **餐饮业务闭环完整**：堂食 / 外卖、点餐、订单、配送、骑手、员工、进销存、库存、优惠券、会员、提成与财务均有对应领域模块，适合学习餐饮 SaaS 全链路。
- **一套后端多端交付**：管理后台、点餐 H5、骑手 H5 由同一个 Jar 静态托管，移动端另有 UniApp monorepo 覆盖顾客 / 骑手 / 员工与微信小程序，部署形态简单。
- **内置 AI 助手**：自实现 OpenAI 兼容与百度模型适配器，支持多模态图片附件与提示词默认值，便于接入餐饮问答、图片识别等场景。
- **工程化与安全意识较强**：Flyway 版本化迁移、多租户隔离、限流降级、密码升级、配置加密与支付回调 fail-closed 等教学实现，便于二次开发时参考。
- **演示与交付材料齐全**：七组静态演示、32 张截图、商业交付方案与公众号素材，便于产品演示与方案沟通。
- **双许可灵活授权**：默认 AGPL-3.0 开源，闭源商用可购买商业许可（见 [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md)）。

## 界面预览

仓库自带截图位于 [docs/screenshots/](docs/screenshots/)（共 32 张，文件名以仓库实际文件为准），覆盖管理后台、点餐 H5、骑手端与小程序等界面。

在线静态演示（访问码 `itxinfei`，`admin / 123456`）：

- [后台演示（GitHub Pages）](https://itxinfei-takeout.pages.dev/demo/admin/) · [Cloudflare 镜像](https://itxinfei-takeout.pages.dev/demo/admin/)
- [点餐 H5（GitHub Pages）](https://itxinfei-takeout.pages.dev/demo/app/) · [Cloudflare 镜像](https://itxinfei-takeout.pages.dev/demo/app/)
- [骑手端（GitHub Pages）](https://itxinfei-takeout.pages.dev/demo/rider/login) · [Cloudflare 镜像](https://itxinfei-takeout.pages.dev/demo/rider/login)
- [微信点餐演示（GitHub Pages）](https://itxinfei-takeout.pages.dev/demo/miniapp/) · [Cloudflare 镜像](https://itxinfei-takeout.pages.dev/demo/miniapp/)

> 在线演示为静态 mock，不连接真实后端、支付或 AI 服务；完整功能以本地启动的 Jar 与前端资源为准。

## 系统架构

后端为 Spring Boot 单体（无 Spring Cloud 模块），按业务领域在 `com.itxinfei.takeout.module.*` 下组织；后台与 H5 静态资源由 Jar 托管，移动端为 UniApp monorepo。

```text
itxinfei-takeout/
├── pom.xml                                  Boot 4.0.10 / JDK25 单体（无 modules、无 Spring Cloud）
├── src/main/java/com/itxinfei/takeout/
│   ├── XinfeiApplication.java               主启动类（端口 8080）
│   └── module/                              餐饮业务领域（订单/配送/库存/会员/财务/AI 等）
│       └── ai/                              AI 模块：adapter(OpenAI 兼容/百度)、config、controller
├── src/main/resources/
│   ├── application.yml / application-dev.yml   端口 8080、Flyway、微信小程序、支付等配置
│   ├── backend/                             管理后台静态资源（/backend/index.html）
│   ├── front/                               用户点餐 H5 静态资源
│   ├── rider/                               骑手 H5 静态资源
│   └── shared/                              前后端共享静态资源
├── miniapp/                                 UniApp monorepo（Node 24.16.0）
│   ├── apps/customer/                       顾客端 @itxinfei/mini-customer
│   ├── apps/rider/                          骑手端 @itxinfei/mini-rider
│   ├── apps/staff/                          员工端 @itxinfei/mini-staff
│   └── packages/shared/                     共享包 @itxinfei/mini-shared
├── tests/                                   E2E 测试工程 itxinfei-takeout-e2e
├── db/ · docker/ · scripts/ · docs/         数据库脚本、Docker、初始化脚本与文档
├── docs/demo/                               admin/app/miniapp/rider/overlay/shared/assets 静态演示
└── .github/workflows/deploy-cf-pages.yml    演示站部署到 GitHub Pages / Cloudflare Pages
```

- **请求链路**：浏览器 / 小程序请求统一进入 8080 端口的 Spring Boot 应用，Controller（174 个）处理请求，Service + MyBatis-Plus Mapper（132 个）访问 MySQL，Redis 承担会话、缓存与限流；静态前端（backend / front / rider）由资源处理器直接托管。
- **AI 链路**：`AiAttachmentController` 接收文本 / 图片附件，经 `AIThreadPoolConfig` 与 `AIConfigProperties` 选择 `OpenAICompatibleAdapter` 或 `BaiduAdapter` 调用外部模型，`AiPromptDefaults` 提供默认提示词；模型密钥通过配置 / 环境变量注入。
- **移动端**：`miniapp/` 为 pnpm / npm workspace 风格 monorepo，顾客、骑手、员工三端共用 `packages/shared`，可构建 H5 与微信小程序等目标平台（具体脚本以各 `package.json` 为准）。
- **数据迁移**：Flyway 管理版本化迁移（V1、V10、V12、V13 等），`FLYWAY_ENABLED` 控制启动期是否自动迁移；`xinfei.sql` 为完整主库脚本，可手动导入。
- **演示部署**：`docs/demo/` 为纯静态站，由 `deploy-cf-pages.yml` 部署到 GitHub Pages / Cloudflare Pages。

## 技术栈

| 类别 | 选型（以根 POM、application.yml 与各 package.json 实际声明为准） |
| --- | --- |
| 后端框架 | Spring Boot **4.0.10**、JDK **25**（单体，无 Spring Cloud） |
| 持久层 / 缓存 | MyBatis-Plus、MySQL、Redis、Flyway |
| 支付 / 登录 | 支付宝 SDK（教学骨架）、微信小程序登录（`wechat-miniapp` 配置）；支付回调生产须验签 |
| AI | 自实现 HTTP 适配器：OpenAI 兼容、百度文心；多模态图片附件；未使用 spring-ai |
| 后台 / H5 前端 | 后端托管静态资源 `backend` / `front` / `rider`（无独立 npm 工程，页面技术以资源实际为准） |
| 移动端 | UniApp（Vue 3.4.x）monorepo：顾客 / 骑手 / 员工 + shared，Node **24.16.0** |
| 安全 | 行级租户隔离、CSRF、Redis 滑动窗口限流、BCrypt（兼容 MD5 升级）、XSS 转义、Jasypt、HttpSession 落 Redis |
| 演示与部署 | GitHub Pages + Cloudflare Pages、GitHub Actions（deploy-cf-pages.yml）、Docker / 初始化脚本（见 `docker/`、`scripts/`） |

## 快速启动

### 1. 准备环境

- JDK **25**、Maven 3.9+；MySQL 8.x（部署手册基线 8.4.13）、Redis 8.x（基线 8.10.3）。
- 移动端构建需 Node **24.16.0**（根与 `miniapp/` 的 `.nvmrc` 已锁定）。
- 按需准备微信小程序 AppID / Secret、支付宝 / 微信支付密钥、AI 模型 API Key（均通过环境变量或配置注入，勿提交真实密钥）。

### 2. 初始化数据库

- 方式一（推荐开发）：设置 `FLYWAY_ENABLED=true`，应用启动时由 Flyway 执行版本化迁移（当前 `application.yml` 默认 `false`，避免启动期 DDL 干扰测试）；迁移约定见 [docs/FLYWAY_MIGRATION.md](docs/FLYWAY_MIGRATION.md)。
- 方式二：手动导入主库脚本 `xinfei.sql`（含表结构与最小种子数据），或使用 `docker/db-init.sh` 等初始化脚本（以 `docker/`、`scripts/` 实际内容为准）。
- 种子管理员：`admin / 123456`（**首次登录后请立即修改默认密码**）。

### 3. 编译并启动后端

```bash
mvn -f pom.xml -DskipTests compile
mvn -f pom.xml spring-boot:run -Dspring-boot.run.profiles=dev
```

> **默认 profile = prod**（2026-12-28 起）：`application.yml` 的 `spring.profiles.active` 改为 `prod`，不带参数启动会按生产配置校验数据源与第三方密钥，缺环境变量将启动失败（有意快速失败）。本地开发必须显式指定 dev profile，即上面命令中的 `-Dspring-boot.run.profiles=dev`；IDEA 运行配置同理填 `--spring.profiles.active=dev`。

2026-12-19 本机 JDK 25 环境全量编译 **EXIT=0**。启动后服务监听 **8080**：

- 管理后台：<http://localhost:8080/backend/index.html>（`admin / 123456`）。
- 用户点餐 H5、骑手 H5：由 `front` / `rider` 静态资源映射提供，具体入口以资源目录与路由配置为准。

### 4. 启动移动端（UniApp monorepo）

```bash
cd miniapp
npm install
# 各端在 miniapp/apps/customer、miniapp/apps/rider、miniapp/apps/staff 下
# 按各自 package.json 的 scripts 启动（UniApp，如 dev:h5 / dev:mp-weixin）
```

### 5. 在线演示

访问 [GitHub Pages 演示站](https://itxinfei-takeout.pages.dev/) 或 [Cloudflare 镜像](https://itxinfei-takeout.pages.dev/)，输入访问码 `itxinfei`，使用 `admin / 123456` 查看后台、点餐 H5、骑手端与微信点餐静态演示；在线页面不连接真实后端、支付或 AI 服务。

## 文档与资源

- [项目官网（GitHub Pages）](https://itxinfei-takeout.pages.dev/) · [Cloudflare 镜像](https://itxinfei-takeout.pages.dev/)
- [docs/demo/](docs/demo/)：admin / app / miniapp / rider / overlay / shared 静态演示；[docs/screenshots/](docs/screenshots/)：32 张界面截图。
- [docs/paid/商业交付方案-takeout.md](docs/paid/商业交付方案-takeout.md) · [Word 版](docs/paid/商业交付方案-takeout.docx)。
- [docs/FLYWAY_MIGRATION.md](docs/FLYWAY_MIGRATION.md)：Flyway 迁移约定与漂移清单。
- [README.en.md](README.en.md)：English README；[LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md)：商业双许可说明。
- 工程规范：[CONTRIBUTING.md](CONTRIBUTING.md)、[agents.md](agents.md)、[CLAUDE.md](CLAUDE.md)、[SECURITY.md](SECURITY.md)、[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)、[DESIGN.md](DESIGN.md)、[CHANGELOG.md](CHANGELOG.md)、[GEMINI.md](GEMINI.md)。
- 仓库：[Gitee](https://gitee.com/itxinfei/itxinfei-takeout) · [GitHub](https://github.com/itxinfei/itxinfei-takeout) · [Releases](https://gitee.com/itxinfei/itxinfei-takeout/releases)。

- [模块与接口.md](docs/模块与接口.md)
- [api.html](docs/api.html)
- [doc.html](docs/doc.html)
- [02-部署与运维.md](docs/wiki/02-部署与运维.md)

## 上游来源与归属

本项目并非从零原创，包含源自以下公开项目的代码或设计元素（上游名称依据本地提交记录、包结构与代码特征核对）：

- **瑞吉外卖**：瑞吉外卖系统二次开发（多租户改造等）。该部分原始著作权归原作者所有，许可以其上游发布时附带的许可证为准（原始许可尚待核实，需人工确认后方可再许可）。

本仓 LICENSE 仅覆盖我方改写与新增的部分，不构成对上游代码的再许可。如需将上游部分用于闭源商用，请自行联系原作者取得授权；来源说明另见根目录 NOTICE。

## 边界与限制

- **教学 / 演示定位**：本仓用于学习餐饮全栈架构与二次开发，`docs/demo/` 为静态 mock，不连接真实后端；项目不提供餐饮经营资质、外卖平台入驻代理或运营服务。
- **支付与资金合规**：支付、提现、退款与回调为教学骨架，**不接真实资金、不提供清算 / 资金池 / 二清**；生产收款与提现必须接入持牌支付机构，实现真实签名验签（当前回调在密钥缺失时 fail-closed）、幂等、对账、退款、风控与敏感数据加密，不得无证从事支付结算业务。
- **餐饮经营合规**：堂食 / 外卖经营须依法取得食品经营许可、落实食品安全与卫生管理、骑手配送与劳动用工合规，并遵守美团 / 饿了么 / 京东等平台的入驻与接口规则；仓内平台对接注释仅为技术参考，不代表已获授权。
- **AI 输出边界**：AI 助手（OpenAI 兼容 / 百度适配器）生成内容仅供开发与演示参考，不构成经营、营养、法律或医疗建议；模型服务由第三方提供，使用方须自行配置密钥、评估数据隐私与内容安全，并对输入输出负责。
- **开源许可传染性**：默认 **AGPL-3.0** 要求网络服务场景下也向用户提供对应源代码；若需闭源商用或规避 AGPL 传染性，须按 [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md) 购买商业授权。
- **安全为教学实现**：多租户隔离、CSRF、限流、BCrypt、Jasypt 等机制可作参考，但生产环境仍需安全加固、依赖漏洞治理、渗透测试、密钥管理与备份容灾；示例配置与默认密码（`admin/123456`）必须在首次部署时更换。
- **数据与迁移**：`xinfei.sql` 与 Flyway 脚本口径随版本演进，表数量与种子数据以脚本实际内容为准；生产迁移前务必备份并在预发环境验证。
- **无 SLA 承诺**：项目按 AGPL-3.0 / 商业许可条款提供，不附带可用性、安全性、资金安全或合规保证。

## 开源版与商业交付

- 本仓默认以 **AGPL-3.0** 协议开源（见 [LICENSE](LICENSE)）；如需闭源商用、私有化交付或规避 AGPL 传染，可联系购买**商业授权**（见 [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md)）。
- 若需要在开源版基础上提供**餐饮系统定制开发、外卖 / 支付对接、AI 助手接入、私有化部署、运维培训或商业授权**，可参考商业交付方案：
  - [在线查看方案](docs/paid/商业交付方案-takeout.md)　·　[下载 Word 版](docs/paid/商业交付方案-takeout.docx)
  - 咨询与报价：[itxinfei@gmail.com](mailto:itxinfei@gmail.com)（餐饮 / 支付类项目请先说明经营场景与合规要求）

## 授权与联系

- 开源协议：[AGPL-3.0](LICENSE)；商业授权：[LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md)。
- 作者：心飞为你飞（itxinfei）。
- 邮箱：[itxinfei@gmail.com](mailto:itxinfei@gmail.com)
- Gitee：[gitee.com/itxinfei](https://gitee.com/itxinfei) · GitHub：[github.com/itxinfei](https://github.com/itxinfei)
- 微信公众号「心飞为你飞」：

<p align="center"><img src="docs/心飞为你飞.jpg" alt="心飞为你飞公众号" width="180"/></p>

## 常见问题（FAQ）

**1. 为什么是 AGPL-3.0 又有商业许可？**
项目采用双许可：默认 AGPL-3.0（开源、网络服务也需开源衍生作品）；若需闭源商用或规避 AGPL 传染性，可按 [LICENSE-COMMERCIAL.md](LICENSE-COMMERCIAL.md) 购买商业授权。

**2. 管理后台在哪里？为什么没有 admin 的 npm 工程？**
管理后台是后端托管的静态资源，启动后访问 <http://localhost:8080/backend/index.html>（`admin / 123456`），源码位于 `src/main/resources/backend`；`front`、`rider` 同理。仓库内的 npm 工程只有 `miniapp/` UniApp monorepo 与 `tests/` E2E 工程。

**3. `miniapp/` 为什么是 monorepo？**
顾客、骑手、员工三端（`apps/customer`、`apps/rider`、`apps/staff`）共用 `packages/shared`，便于复用组件、接口与类型；各端按自身 `package.json` 的 scripts 构建 H5 / 小程序 / App。

**4. Flyway 默认开启吗？表数量是多少？**
当前 `application.yml` 中 `flyway.enabled=${FLYWAY_ENABLED:false}`，**默认关闭**，需要时通过环境变量 `FLYWAY_ENABLED=true` 开启；`xinfei.sql` 与 V1/V10/V12/V13 等迁移合计约百张表，具体以脚本为准，约定见 [docs/FLYWAY_MIGRATION.md](docs/FLYWAY_MIGRATION.md)。

**5. AI 助手用的是什么模型？**
`module/ai` 自实现了 OpenAI 兼容适配器（`OpenAICompatibleAdapter`）与百度适配器（`BaiduAdapter`），通过 HTTP 调用，未引入 spring-ai；模型类型、Base URL 与 API Key 由配置 / 环境变量注入，支持多模态图片附件。

**6. 可以直接接真实支付和提现吗？**
当前为教学骨架，不接真实资金、不提供清算或资金池；生产收款 / 提现须接入持牌支付机构，配置真实密钥与签名校验（回调 fail-closed），并完善幂等、对账、退款、风控与加密。

**7. 在线演示怎么进？**
访问 [GitHub Pages](https://itxinfei-takeout.pages.dev/) 或 [Cloudflare 镜像](https://itxinfei-takeout.pages.dev/)，输入访问码 `itxinfei`，使用 `admin / 123456` 查看后台、点餐 H5、骑手端与微信点餐静态演示；在线页面不连接真实后端。

**8. 如何编译验证？测试有多少？**
在仓库根目录执行 `mvn -DskipTests compile`，2026-12-19 本机 JDK 25 环境验证 EXIT=0；项目文档称包含千余个自动化测试（旧 README 约 1160 个 `@Test`，配置注释另提约 1019 个，口径随版本变化），本轮未执行测试，实际以 `mvn test` 与 `tests/` 为准。

**9. 安全机制可以直接用于生产吗？**
多租户、CSRF、限流、BCrypt、Jasypt、会话落 Redis 等为教学级实现，可作参考；生产仍需更换默认密码与密钥、开启支付验签、做依赖漏洞治理、渗透测试、备份容灾与最小权限配置。

## 参与贡献

欢迎提交 Issue 与 Pull Request。提交前请阅读：

- [CONTRIBUTING.md](CONTRIBUTING.md)：贡献流程与提交规范；
- [agents.md](agents.md)：仓库结构与协作约定；
- [CLAUDE.md](CLAUDE.md)：AI 协作与构建约定；
- [SECURITY.md](SECURITY.md)：安全问题披露；
- [README.en.md](README.en.md)：English README。

所有仓库主分支统一为 `master`；提交邮箱使用 `itxinfei@gmail.com`。提交前请确保后端 `mvn -DskipTests compile` 通过、移动端构建通过，并避免提交 `target/`、`node_modules/`、`dist/` 等构建产物；涉及支付、提现、AI、租户与隐私的改动须附带说明与测试，不得提交真实密钥、支付凭据或用户隐私数据。