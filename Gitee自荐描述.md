# itxinfei-takeout · Gitee 项目自荐文案

> 用途：在 Gitee 仓库页点项目名旁的 ⭐ 自荐入口，把下面对应字段复制进去。
> 文案只写仓库内可核实的事实，不含无法验证的形容词。

---

## 一、自荐弹窗字段（直接复制）

**项目名称**
心飞外卖（itxinfei-takeout）

**仓库地址**
https://gitee.com/itxinfei/itxinfei-takeout

**开源协议**
AGPL-3.0（双许可：开源版 AGPL-3.0，闭源商用需商业许可，见 README 协议说明）

**一句话简介**
从下单、支付、履约到骑手配送、进销存与资金结算的整套外卖系统：41 个模块、136 张数据表，多租户 SaaS 交付，接多家大模型做智能点餐与经营分析，1160 个单元测试保障改动质量。

**项目亮点**（对应 README「核心优势」「关键数字」，均有仓库内证据）

- 规模实测：41 个模块（40 业务 + 1 演示）、136 张数据表、1160 个 `@Test`、954 个 Java 文件。
- AI 能力：接 DeepSeek、通义千问、OpenAI、智谱 GLM，SSE 流式输出，用于智能点餐推荐、菜品文案、经营分析与用户画像；多家故障转移、首 Token 超时熔断、未配置走 Mock。
- 多租户：MyBatis-Plus 行级租户插件自动注入 `tenant_id`，上下文缺失 fail-closed，可按 SaaS 交付。
- 资金链路：微信支付 V3 / 支付宝 / 货到付款三通道，回调走状态机，退款幂等、全退自动回补库存，收银日结与提现发票同一套账。
- 进销存：BOM 配方，采购入库 / 盘点 / 库存流水 / 成本核算成链，菜品按配方扣原料、退款补回。
- 骑手配送：抢单 + 店长派单，GPS 实时上报，配送费按围栏和距离分档，完成自动入账。
- 安全与质量：行级租户隔离、CSRF Token、Redis 滑动窗口限流（Redis 挂掉降级本地内存仍拒绝放行）、BCrypt、`#{}` 预编译、XSS 转义、Jasypt 加密，附 JaCoCo 覆盖率报告。

**在线体验**
- 官网：https://itxinfei-takeout.pages.dev/itxinfei-takeout/
- 管理后台：https://itxinfei-takeout.pages.dev/itxinfei-takeout/demo/admin/
- 用户端 App：https://itxinfei-takeout.pages.dev/itxinfei-takeout/demo/app/
- 小程序：https://itxinfei-takeout.pages.dev/itxinfei-takeout/demo/miniapp/
- 骑手端：https://itxinfei-takeout.pages.dev/itxinfei-takeout/demo/rider/login
- 接口文档：https://itxinfei-takeout.pages.dev/itxinfei-takeout/api.html
- 本地后端种子账号 `admin / 123456`（Flyway V2 写入）；演示站为静态界面演示。

**项目文档**
README 已按「是什么 → 核心优势 → 架构 → 模块 → 技术栈 → 快速开始 → 边界」组织；`docs/` 下有 Flyway 迁移约定与结构漂移清单。数据库种子、部署凭据按 README 说明管理，不对外暴露真实口令。

---

## 二、三条审核规则的应对说明

| 规则 | 本项目的应对 |
| --- | --- |
| 人工审核，介绍完善、质量高才推荐 | README 结构完整、有真实截图与规模实测数字、1160 个测试可查；本文件把证据集中摆出 |
| 编辑可能调整描述 | 全文只写可核实事实，无「最强 / 行业第一」类形容词；编辑改动不影响事实 |
| 一个工作日未推荐视为拒绝 | 建议工作日 9:00–11:00 提交；若未过，隔几天核对仓库活跃度后重试 |

---

## 三、提交前自查（逐项确认再点提交）

- [ ] 仓库为公开可见（已核实 Gitee 侧 `private=false`）
- [ ] 仓库根目录有 LICENSE 文件（AGPL-3.0 双许可）
- [ ] 上面演示地址在本机浏览器能打开、能看到界面
- [ ] 文案里的数字与 README 一致（41 / 136 / 1160 / 954）
- [ ] Gitee 网页端「开源许可证」字段已补选（当前未设置，见优化清单）
- [ ] 提交时间落在工作日白天

---

## 四、若首次未获推荐

1. 不追问审核员主观判断（官方未公开量化标准）。
2. 先确认仓库近期有提交、Issue 有响应——社区经验里反复出现的加分项。
3. 对照 README 优化指南补证据：演示地址是否真能进、截图是否真实、启动命令是否跑得通。
4. 隔几天换工作日时段重试一次；社区有同一项目多次提交后通过的先例。
