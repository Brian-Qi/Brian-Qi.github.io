# Briandolph Qi 的个人网站

> Vue 3 搭建的个人主页：首页过渡页（施工中）、个人名片、关于我、成就图鉴、每日运势、摸鱼区（留言墙 / 旅行猪猪 / ARG 入口）等。

> ⚠️ **注意**：摸鱼区里的 ARG《第五张财签》与《旅行猪猪·一池猪咪》都是**独立项目，不在本仓库内**，详见文末[「相关项目」](#-相关项目)。

## ✨ 在线预览

- <https://briandolph.xyz>

## 🛠️ 技术栈

- **前端框架**：Vue 3 + Composition API
- **构建工具**：Vue CLI 5（webpack）
- **路由**：Vue Router 4（全路由懒加载，History 模式）
- **样式**：SCSS + CSS 自定义属性（`--app-*` 主题变量集中在 `src/styles/app.css`）；
  响应式 / 流体排版见 `src/styles/mobile-optimization.css` 与 `mobile-utils.css`（由 `app.css` 引入）
- **字体**：LXGW WenKai 霞鹜文楷（npm 包 `lxgw-wenkai-webfont`）、`DigifaceWide` / `GreatVibes`（本地字体）
- **留言墙数据**：自建 Node 后端（`/api`，Express + MySQL，部署于服务器 `/opt/guestbook-api`），
  管理员登录由**后端**校验并下发 token（前端只存 `sessionStorage`）
- **部署**：Nginx 自建服务器（静态资源 + `/api` 反向代理）。仓库只存源码——构建产物与本地备份均不入库

## 🧭 站点结构

站点分三层：**首页**（`/`，施工过渡页）、**个人名片**（`/index`）、**个人站内页**（其余根路径）。
历史遗留的 `/self/*` 前缀已整体前移到根路径，老链接仍可通过重定向访问。

### 路由一览

| 路由 | 页面 | 组件 | 说明 |
|------|------|------|------|
| `/` | **首页** | `ComingSoon.vue` | 施工进度 + 施工精灵彩蛋（进度低时点击得「摸鱼精灵」）；点姓名进关于页；「平行宇宙」入口进个人名片 |
| `/index` | 个人名片 | `Home.vue` | 头像 / 中英双语简介 / 实时时钟 / 一言 / 社交链接 / 主题切换 |
| `/who_i_am` | 关于我 | `WhoIAm.vue` | 四屏竖向滚动；彩蛋区：点击计数成就、今日运势、摸鱼区入口 |
| `/who_i_am/fortune` | 每日运势 | `DailyFortune.vue` | 7 种运势，按「用户标识 + 本地日期」确定性生成 |
| `/achievements` | 成就图鉴 | `AchievementsStats.vue` | 8 个成就（7 普通 + 1 隐藏）、完成度统计、一键重置 |
| `/moyu` | 摸鱼区 | `Moyu.vue` | 留言墙、**旅行猪猪入口**、**ARG《第五张财签》入口** |
| `/moyu/run_game` | 旅行猪猪 | `TravelPiggy.vue` | 原「单人跑团」的位置；全屏 iframe 嵌 `trapiggy.briandolph.xyz`（独立项目） |
| `/guestbook` | 留言墙 | `Guestbook.vue` | 匿名/署名、分页、点赞；数据存自建后端 MySQL；按住标题进入管理控制台 |
| 成就解锁页 | — | `Achievement_0x.vue` | 见下方[成就系统](#-成就系统共-8-个7-普通--1-隐藏) |
| 其他 | 404 兜底 | `NotFound.vue` | 未匹配路径渲染 404（此前会白屏） |

### 旧路径重定向（`src/router/index.js`）

| 旧路径 | 现在去哪 |
|--------|----------|
| `/self` 与 `/self/*` | 剥掉 `/self` 前缀 → 对应根路径（`/self` → `/`） |
| `/moyu/run_game/the_lost_realm` 等跑团深链接 | `/moyu/run_game`（跑团下线，位置现在是旅行猪猪） |
| `/who_i_am/secret_quiz*` | `/moyu`（更早期的「秘密空间」） |

> 已下线：**公司展示站**（原 `/index/*` 五个页面）与**单人跑团**（The Lost Realm 文本冒险）。
> 相关组件、样式、数据文件均已从仓库移除；跑团原来的入口位置现在放《旅行猪猪》，老深链接回落到该入口。

## 📁 项目结构

```
briandolph_test/
├── public/                        # 静态资源（构建时原样拷贝到 dist）
│   ├── index.html                 # HTML 模板
│   ├── 404.html                   # 静态托管 SPA 兜底（nginx 环境走路由兜底）
│   └── Briandolph_ico.ico
├── src/
│   ├── components/
│   │   ├── ComingSoon.vue         # 首页（入口过渡页）/  ← 站点的真正 index 界面
│   │   ├── Home.vue               # 个人名片 /index
│   │   ├── WhoIAm.vue             # 关于我 /who_i_am
│   │   ├── Guestbook.vue          # 留言墙 /guestbook
│   │   ├── AdminPanel.vue         # 留言墙管理控制台（按住标题进入）
│   │   ├── DailyFortune.vue       # 每日运势 /who_i_am/fortune
│   │   ├── Moyu.vue               # 摸鱼区 /moyu（留言墙 / 旅行猪猪 / ARG 入口）
│   │   ├── TravelPiggy.vue        # 旅行猪猪 /moyu/run_game（iframe 嵌独立项目）
│   │   ├── AchievementsStats.vue  # 成就图鉴 /achievements
│   │   ├── Achievement_01/02/03/05/06/07/08.vue  # 7 个普通成就解锁页
│   │   ├── HiddenAchievement_01.vue              # 隐藏成就「天命所归」
│   │   └── NotFound.vue           # 404 兜底页 /:pathMatch(.*)*
│   ├── data/
│   │   └── hitokoto.json          # 一言语录（本地）
│   ├── router/index.js            # 全部路由（懒加载 + 旧路径重定向 + 404 兜底）
│   ├── utils/
│   │   ├── storage.js             # localStorage 统一管理（含 STORAGE_KEYS）
│   │   ├── messages.js            # 留言墙 /api 数据层（含管理员 token）
│   │   ├── helpers.js             # 工具函数
│   │   └── particles.js           # 粒子背景（昼夜双配色）
│   ├── styles/
│   │   ├── app.css                # 全局布局 / 导航 / 主题变量
│   │   ├── achievements-stats.css # 以下为超大组件外抽的样式
│   │   ├── coming-soon.scss
│   │   ├── guestbook.css
│   │   ├── who-i-am.css
│   │   ├── mobile-optimization.css
│   │   └── mobile-utils.css
│   ├── App.vue                    # 根组件（主题 / 导航 / 页面过渡 / Toast）
│   └── main.js
├── tests/                         # vitest：路由表 / 工具函数 / 安全约定
├── vue.config.js
├── .env.example                   # 环境变量示例（本项目默认不需要任何变量）
└── package.json
```

## 🏆 成就系统（共 8 个：7 普通 + 1 隐藏）

| 成就 | 组件 | 解锁条件 |
|------|------|----------|
| 闲的蛋疼 | `Achievement_01` | 关于页彩蛋按钮点击 50 次 |
| 捣蛋专家 | `Achievement_02` | 关于页彩蛋按钮点击 60 次 |
| 摸鱼精灵 | `Achievement_03` | 首页施工进度低时点击施工精灵 |
| 鸿运当头 | `Achievement_05` | 首次抽到「大吉」 |
| 逢凶化吉 | `Achievement_06` | 首次抽到「大凶」 |
| 逆规寻真 | `Achievement_07` | 成就图鉴里点击「好奇心」卡片 15 次 |
| 光影穿梭 | `Achievement_08` | 切换深浅主题累计 20 次 |
| **天命所归**（隐藏） | `HiddenAchievement_01` | 集齐全部 7 种运势 |

> 已移除（历史）：秘密答题 /「最佳损友」、Da Capo「回到起点」「音乐爱好者」、桌面歌词、背景音乐、首页壁纸、
> 公司展示站（`/index/*`）、单人跑团（The Lost Realm）。旧文件若需追溯见本地 `backup/`（不入库）。

## 📝 留言墙与后端

- 前端数据层：`src/utils/messages.js`，全部走 `/api`（nginx 反代到 `127.0.0.1:3001`）。
- 管理员：`/api/admin/login` 校验密码后由后端下发 token；前端仅将 token 存 `sessionStorage`。
- **安全约定**：管理员口令与任何密钥只存在于**后端**；前端不引入、不硬编码任何口令（`.env.example` 已明确禁止把密钥写成 `VUE_APP_*`）。
  `tests/no-v-html.spec.js` 会守住这条线（禁止 `v-html` 渲染动态内容、禁止把密钥写进前端变量）。

## 🚀 本地运行 / 构建 / 部署

```bash
npm install
npm run serve     # 本地开发
npm run build     # 构建到 dist/
npm test          # 单元测试（vitest）
npm run lint      # eslint
```

**主发布路径（nginx 自建服务器）**：构建后把 `dist/` 上传到服务器 `/var/www/self`，线上 <https://self.briandolph.xyz/>。
nginx 关键配置（`/etc/nginx/conf.d/50-subdomains.conf` 里 `self.briandolph.xyz` 的 server 块）：

- `location / { try_files $uri $uri/ /index.html; }` —— SPA 回退
- `location /api/ { proxy_pass http://127.0.0.1:3001; }` —— 留言墙后端（**迁子域时最容易漏的一条**）
- `include /etc/nginx/snippets/security-headers-frame.conf;` —— 安全头，比通用版多放行 `frame-src https://trapiggy.briandolph.xyz`
- 静态资源 30 天缓存

> ⚠️ `/api/` 反代必须配在**个人站自己的 server 块**里。2026-11-15 从 `briandolph.xyz/self/` 迁到 `self.briandolph.xyz/` 时漏了这条，
> 前端 `/api/messages` 被 SPA 回退成 HTML、`res.json()` 直接报错，留言墙整页不可用（2026-11-16 已补）。
> 排查口诀：`curl -I https://self.briandolph.xyz/api/messages` 看 `content-type`，是 `text/html` 就是反代没配。

**关于 GitHub Pages**：仓库已不再维护 `gh-pages` 分支（历史构建产物已清除），线上只保留 nginx 一处。
`public/CNAME` 已移除，避免与 nginx 争夺 `briandolph.xyz`；`package.json` 里的 `deploy` / `republish`
脚本是历史遗留，若将来需要重建 Pages 镜像，需先补回 `CNAME` 再执行。

## 🔗 相关项目

### 《旅行猪猪 · 一池猪咪》—— 独立项目，不在本仓库

个人站摸鱼区的「旅行猪猪」卡片指向 `/moyu/run_game`，该页是 `TravelPiggy.vue`：
一个全屏 `<iframe>` 嵌 `https://trapiggy.briandolph.xyz/`，左上角「← 摸鱼区」、右下角「↗ 新窗口」。

- 在线访问：<https://trapiggy.briandolph.xyz/>
- 本地源码：`F:\彼岸时墟\旅行猪猪`（Vue 3 + TypeScript + Vite）
- 部署：独立构建、独立部署到服务器 `/var/www/trapiggy`，nginx 配置 `/etc/nginx/conf.d/60-trapiggy.conf`

> **接口约定（重要）**：iframe 跨子域，需要父站 CSP 放行。
> 服务器上 `/etc/nginx/snippets/security-headers-frame.conf` 是「安全头 + `frame-src 'self' https://trapiggy.briandolph.xyz`」的副本，
> 只在 `self.briandolph.xyz` 的 `location /` 里 include（nginx 的 `add_header` 一旦在 location 里出现就不再继承 server 级）。
> 换域名或再加一个嵌入站时，改这一处即可；`security-headers.conf` 本身保持不放行，其他站点不受影响。

### 《第五张财签》民俗解谜 ARG —— 独立项目，不在本仓库

个人站摸鱼区（`/moyu`，`src/components/Moyu.vue`）有一个「ARG」入口卡片。

**该 ARG 是完全独立的项目：源码、仓库、构建、部署均与本仓库无关。**

- 独立仓库：<https://github.com/Brian-Qi/ARG_test>
- 在线访问：<https://works.briandolph.xyz/arg/arg_01/>（2026-11-15 起迁到 works 子域，个人站里写的是绝对地址）
- 部署：由 ARG 独立仓库自行构建后，以子目录部署到服务器 `/var/www/works/arg/arg_01/`

> 需要修改、更新或部署 ARG，请前往其独立仓库操作，不要在本仓库中查找其源码。

## License

[CC BY-NC-ND 4.0](LICENSE)：署名 · 非商业性使用 · 禁止演绎。
