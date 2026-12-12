# 心飞外卖（itxinfei-takeout）设计语言基线

> 真源：本文件是 itxinfei-takeout 全部前端的唯一设计口径。颜色、字号、间距、圆角、阴影、动效在此定死；各端只准引用令牌。
>
> 修订顺序：先改本文件 → 再改 `docs/demo/shared/styles/tokens.css` → 再改各端页面。

## 1. 适用范围与技术栈（实测）

| 端 | 位置 | 技术栈 | 令牌 |
|---|---|---|---|
| 用户端小程序 | `miniapp/apps/customer` | uni-app / Vue ^3.4.21 / Vite 5.2.8 | `docs/demo/shared/styles/tokens.css` |
| 骑手端小程序 | `miniapp/apps/rider` | uni-app / Vue ^3.4.21 / Vite 5.2.8 | 同上 |
| 员工端小程序 | `miniapp/apps/staff` | uni-app / Vue ^3.4.21 / Vite 5.2.8 | 同上 |
| 后台演示站 | `docs/demo/admin` | 静态页 + `target/classes` 产物 | `docs/demo/admin/styles/tokens.css` |

每个 app 的 `src/uni.scss` 只放 uni-app 内置组件变量，**文件内明确禁止写 hex**；业务色一律走自定义属性。

## 2. 品牌色

品牌金为 itxinfei-takeout 的核心识别色，只用于价签、会员卡、主按钮与首页头部。

| 令牌 | 值 | 用途 |
|---|---|---|
| `--color-primary` | `#FFC200` | 主色、主按钮底 |
| `--color-primary-dark` | `#FF9A00` | 悬停 / 渐变深端 |
| `--color-primary-light` | `#FFD54F` | 浅端 |
| `--color-primary-text` | `#4A3500` | 金底之上的文字（不用白字） |
| `--color-primary-tint` | `rgba(255,194,0,.10)` | 标签底、激活底 |

渐变只在三处允许：登录页 hero、首页金色头部、会员卡实体金卡。禁止把渐变用于普通按钮与文字。

> 金底不能配白字：`#FFC200` 上白字对比度约 1.6:1。金底文字统一用 `--color-primary-text`；白底上的金色文字用深棕金档（见下）。

## 3. 文字与语义色

| 令牌 | 值 | 说明 |
|---|---|---|
| `--color-text-primary` | `#333333` | 标题与正文 |
| `--color-text-secondary` | `#666666` | 次级正文 |
| `--color-text-hint` | `#6E6E6E` | 辅助信息；不用 `#999`（白底 2.85:1 不达 AA） |
| `--color-text-placeholder` | `#6E6E6E` | 占位符 |
| `--color-text-disabled` | `#CCCCCC` | 禁用 |
| `--color-primary-text-strong` | `#955F00` | 白底上的金色文字（5.36:1） |
| `--color-tab-active` | `#B87D00` | 原生 tabBar 激活色 |
| `--color-success` / `--color-success-text` | `#07C160` / `#0A7A3F` | 小字号状态文字必须用深档 |
| `--color-danger` / `--color-danger-text` | `#E94E3C` / `#B3372A` | 同上 |
| `--color-warning` | `#FFB300` | 待处理 |
| `--color-price` | `#FF4A26` | 价格数字专用 |

状态胶囊淡底：`--color-primary-tint-strong`、`--color-success-tint`、`--color-danger-tint`、`--color-info-tint`、`--color-neutral-tint`（透明度 0.12），文字配对应 `*-text` 深档。

**规则**：`#07C160` / `#E94E3C` 在 12% 同色淡底上做小字号文字不达 AA，状态徽标一律用深档文字 + 淡底组合。

## 4. 尺度

- 尺寸以 375 设计稿 px 为数值基准：用户端用 rem（`base.js` 保证 375 视口下 1rem = 1px），骑手端直接用 px；两端在同一视口下视觉一致。
- 间距阶梯：`4 / 8 / 12 / 16 / 20 / 24 / 32`。
- 圆角：标签 4、输入与按钮 8、卡片 12、胶囊 999。
- 字号：`12 / 13 / 14 / 16 / 20 / 24`（px）；正文不小于 12px。
- 触控热区 ≥ 44px。

## 5. 动效与反馈

- 默认过渡 `cubic-bezier(.16,1,.3,1)`，160–280ms；按压 `scale(.97)`，pointer-down 即触发。
- 加载用骨架屏，不用整屏转圈；失败给可见文案 + 重试。
- Toast 1.4s 内自动消失，不抢操作焦点。

## 6. 禁止清单

渐变文字、紫蓝渐变按钮、毛玻璃滥用、emoji 当图标、假状态徽章与闪烁小圆点、卡片套卡片超两层、左侧彩色竖条强调、所有元素同一圆角、编造数据冒充真实、模板内联 `style="..."`、`:deep()` 穿透、`!important`、页面裸 hex、`uni.scss` 内写 hex、金底白字、`#999` 当辅助文字。

## 7. 验收门禁

- 样式守卫：本次新增裸色、裸 px、`!important` 为 0。
- 布局门禁：390 / 375 两档宽度单列不挤，`document.body.scrollWidth <= window.innerWidth`。
- 五态齐全：空态、加载态、错误态、超长文本、超多数据。
- 对比度：正文 ≥4.5:1，小字号状态文字 ≥4.5:1，金底文字必须用深色档。
- 截图自查：列表页与详情页各一张，看过再交付。