# TapTap 上架技术准备

这份文档说明「武汉赖子麻将 + 掼蛋」上架 TapTap 的**技术准备工作**和**必须本人完成的步骤**。

> **重要提醒**：TapTap [审核规范 1.6.3](https://developer.taptap.cn/docs/store/release/publish/agree) 明确「暂不收录」棋牌类游戏，麻将和掼蛋属于棋牌，按现状提审大概率被拒。技术准备只解决「包能不能跑、材料齐不齐」，不改变品类红线。

## 交付物

| 文件 | 说明 |
|---|---|
| `taptap/whmj-h5.zip` | TapTap H5 小游戏包，12.86 MB（限制 20 MB），根目录仅 `whmj/` 一个文件夹，入口 `whmj/index.html` |
| `taptap/whmj/` | 包的解压目录，便于本地预览和替换后端地址 |
| `tools/pack_taptap.py` | 重新打包脚本，可指定后端地址 |
| `docs/taptap/privacy-policy.md` | 隐私政策模板 |
| `docs/taptap/anti-addiction.md` | 实名认证与防沉迷说明 |
| `docs/taptap/checklist.md` | 资质与物料清单、后台操作步骤 |

## H5 包做了哪些适配

原项目的 H5 产物不能直接上传，有两个致命问题，打包脚本已经解决：

| 问题 | 后果 | 处理 |
|---|---|---|
| 资源路径是 `/whmj/assets/...` 绝对路径 | 上传到 TapTap 后资源全部 404 | 构建时临时把 `publicPath` 和 `router.base` 改成 `./`，打完包恢复原配置 |
| HTTP/WS 都走同域相对路径 | WebSocket 连到 TapTap 域名，连不到你的 Go 服务端 | 新增 `utils/backend.js`，支持 `?backend=https://...` 或页面内联 `window.__BACKEND_ORIGIN__` 指定后端 |

入口页还加了横屏声明 `<meta name="screen-orientation" content="landscape">`。

## TapTap 登录与防沉迷（已接入）

按平台「联网游戏必须实名、不得以游客模式向未实名用户提供服务」的要求，包内已接入 TapTap 登录：

- **小游戏环境自动识别**：`utils/taptap.js` 检测全局 `tap` 对象；在 TapTap 内运行时，登录页只显示「TapTap 一键登录」并自动拉起授权，**游客试玩与账密入口全部隐藏**；普通浏览器不受影响，仍是原来的游客/账密登录。
- **登录链路**：小游戏内 `tap.login()` 拿一次性 `code` → POST `/whmj-api/taptap/login` → 服务端调用 TapTap `code2Session` 换 `openid` → 映射成固定账号并签发与账密登录相同的令牌。麻将、掼蛋的积分与战绩沿用同一套账号。
- **会话密钥不下发**：`session_key` 只在服务端校验，绝不返回客户端。
- **防沉迷**：默认放行（TapTap 账号体系本身已实名）；需要演示未成年人时段限制时，服务端设 `TAPTAP_FORCE_MINOR=1`，仅在周五、周六、周日 20:00–21:00 放行，其余时段拒绝登录并提示。

### 服务端凭证配置

拿到 TapTap 后台的 MiniApp ID 与小游戏密钥后，在启动麻将服务前设置环境变量：

```bash
export TAPTAP_APPID=你的MiniAppID
export TAPTAP_SECRET=你的小游戏密钥
# 需要演示未成年拦截时再加：
export TAPTAP_FORCE_MINOR=1
```

- 未设置 `TAPTAP_APPID` / `TAPTAP_SECRET` 时，`code` 会直接当作 openid 使用，**仅供本地联调**，正式环境必须配置；
- `code2Session` 走国内域名 `https://cloud-miniapp.tapapis.cn/auth/v1/jscode2session`，海外版需在 `server/internal/server/taptap.go` 换成 `.com` 域名；
- 服务端防火墙需允许访问该域名。

相关单测：`server/internal/server/taptap_test.go`（openid 稳定映射、成年默认放行、未成年时段拦截、本地降级）。

## 重新打包

```bash
cd /workspace/whmj
python3 tools/pack_taptap.py --backend https://你的网关域名
```

要求：

- 后端必须是 **HTTPS** 域名（浏览器才会把 `ws:` 升级为 `wss:`）；
- 网关要开放 `/whmj-api`（HTTP）、`/whmj-ws/`（麻将 WS）、`/gd-ws/`（掼蛋 WS）；
- 网关要允许 TapTap 托管域名跨域（HTTP 接口需要 CORS；WebSocket 不受同源策略限制）。

不传 `--backend` 时使用占位地址 `https://YOUR-GATEWAY.example.com`，**上传前必须替换**。

## 本地验证结果

用浏览器注入模拟 `window.tap` 对象（等价于真机 TapTap 运行时）实测：

- TapTap 环境：登录页自动拉起授权并落地「TapTap玩家」账号，游客入口与账密表单均不显示，进大厅后掼蛋建房 `504614` 正常，`pageerror: 0`；
- 普通浏览器：游客试玩与账密登录保持原样，不受影响；
- 服务端 `/whmj-api/taptap/login` 实测：同一 code 重登返回同一账号（id 稳定）、缺 code 返回 400、成年默认放行；`go test ./...` 全通过。

## 你需要本人完成的步骤

1. 注册 TapTap 账号并完成实名认证；
2. 进入开发者中心，申请成为**认证开发者**（个人主体也可）；
3. 创建游戏，选择「H5 小游戏 / 快速上架」路径；
4. 上传 `whmj-h5.zip`，在「游戏包管理 → 小游戏管理」上传后，**回资料页选中该包体并绑定主包位**（上传 ≠ 生效）；
5. 填写商店资料、上传图标和截图（规格见 `checklist.md`）；
6. 选择上线形式：无版号只能选「开放试玩」，且必须接入实名认证与防沉迷；
7. 提交审核，等站内通知（一般 1–3 天）。

详细资质要求见 [TapTap 开发者快速入门](https://developer.taptap.cn/docs/store/standardies-operation/) 和 [小游戏审核规范](https://developer.taptap.cn/minigameapidoc/%E7%AB%99%E5%86%85%E8%BF%90%E8%90%A5/%E5%B0%8F%E6%B8%B8%E6%88%8F%E8%BF%90%E8%90%A5%E8%A7%84%E8%8C%83/%E5%B0%8F%E6%B8%B8%E6%88%8F%E5%AE%A1%E6%A0%B8%E8%A7%84%E8%8C%83.html)。

## 还没解决的三件事

| 事项 | 现状 | 影响 |
|---|---|---|
| 棋牌品类 | 平台明确不收录 | 提审大概率被拒，这是最大障碍 |
| 素材版权 | 牌面/音效来自应用宝原版和 guandan-uni | 规范要求原创或授权证明，被投诉会下架 |
| TapTap 开发者后台凭证 | 代码已就绪，但需你在后台创建小游戏拿到 MiniApp ID / 密钥并配 `TAPTAP_APPID` / `TAPTAP_SECRET` | 未配置时 code 直接当 openid，仅限本地联调，真机登录需在后台绑定同一应用 |
| 防沉迷审核录屏 | `TAPTAP_FORCE_MINOR=1` 可演示时段拦截；实名校验本身由 TapTap 账号体系承担 | 提审前需按 `checklist.md` 用真机录制实名与防沉迷全流程 |
