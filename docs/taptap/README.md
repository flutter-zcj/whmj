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

把包放到本地网关子目录访问（`http://127.0.0.1:3000/whmj/taptap/`），实测：

- 入口路由 `/#/` 正常，资源请求 0 失败；
- 游客试玩 → 大厅 → 掼蛋 → 建房 `242691` → 加 3 电脑 → 开局 21 张手牌；
- `pageerror: 0`。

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
| TapTap SDK 接入 | 未接入 TapTap 登录与防沉迷 | 审核要求「确保上传包体内已正确接入 TapTap 登录」，且联网游戏必须实名 |
