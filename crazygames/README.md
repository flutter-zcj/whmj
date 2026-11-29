# CrazyGames 版：Mahjong Solitaire

给 [CrazyGames](https://crazygames.com) 提交用的**独立 HTML5 单页游戏**，不依赖 `web/`（uni-app）与 `server/`（Go）。

## 为什么单独做一份

原工程是「四人真人对战 + 房号开局」的棋牌，CrazyGames 面向 13+ 玩家、要求符合 PEGI-12，明确不接受赌博类题材，这类玩法会被直接拒绝。这里换成**牌桌解谜（Mahjong Solitaire）**：没有对手、没有房间、没有输赢积分，属于平台上的成熟品类，同样的牌面在 Poki / CrazyGames 都有长期在架的先例。

## 文件

| 路径 | 说明 |
| --- | --- |
| `index.html` | **提交用的成品**，也是唯一源文件：单文件 42 KB，内嵌字体，零外部依赖（除官方 SDK 脚本） |
| `SUBMISSION.md` | 提交后台要填的英文文案 + 平台要求逐条核对表 |

上传到 CrazyGames 的就是 `index.html` 这一个文件（打成 zip、里面根目录放它也可以）。

## 本地跑

```bash
cd crazygames && python3 -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080/index.html
```

带 `?debug=1` 会暴露 `window.MJ`（`state` / `hint()` / `free()` / `deal(level)`），方便自动通关回归；**提交时用不带参数的地址**。

## 改代码要注意

`index.html` 里有一段 8 KB 的 base64 字体（`@font-face` 的 `src:url(data:font/woff;base64,...)`），占一整行，改样式/逻辑时别动它。牌面汉字只子集了 30 个（一二三四五六七八九萬東南西北中發白春夏秋冬梅蘭竹菊），**新增牌面字必须重做字体**，否则会显示成方框：

```bash
printf '%s' '一二三四五六七八九萬東南西北中發白春夏秋冬梅蘭竹菊' > /tmp/glyphs.txt
pyftsubset NotoSerifCJK-Bold.ttc --font-number=0 --text-file=/tmp/glyphs.txt \
  --output-file=mj.woff --flavor=woff --layout-features='' --no-hinting --desubroutinize
base64 -w0 mj.woff          # 结果替换 index.html 里那行 base64
```

## 玩法参数

| 关卡 | 布局 | 牌数 | 层数 |
| --- | --- | --- | --- |
| 1 Courtyard | 10×4 + 8×3 | 64 | 2 |
| 2 Garden | 10×4 + 8×3 + 6×2 | 76 | 3 |
| 3 Pagoda | 12×5 + 10×3 + 8×2 | 106 | 3 |
| 4 Temple | 12×6 + 10×4 + 6×2 | 124 | 3 |
| 5 Dragon | 12×6 + 10×4 + 8×3 + 4×2 | 144 | 4 |

- **每局保证可解**：先随机剥出一串合法的取牌顺序（每步取两张当前可点的牌），再按这个顺序成对发牌，所以这局一定存在通关路径。
- **死局自愈**：无牌可点时自动重排剩余牌面（重排同样走上面的算法，重排后依旧可解），不会把玩家卡死。
- 道具：提示 3 次、撤销 3 次、洗牌 1 次、重开。
- 计分：只统计用时与配对数量，没有积分、金币、内购。
- **进度自动保存**：每关通关后记录该关最佳用时与最远进度，下次打开可从「Continue · Level N」接着玩。

## SDK 接入点

`window.CrazyGames.SDK`（v3，`https://sdk.crazygames.com/crazygames-sdk-v3.js`），所有调用都包在 try/catch 里，脱离平台也能正常玩：

| 时机 | 调用 |
| --- | --- |
| 启动 | `init()`、`loadingStart()`、`loadingStop()` |
| 开局 / 过关 / 暂停 | `game.gameplayStart()` / `gameplayStop()` |
| 通关 | `game.happytime()`、`game.reportGameCompletedPercentage()` |
| 进入关卡 | `game.setGameContext({level, layout})` |
| 过关后 | `ad.requestAd('midgame', {adStarted, adFinished, adError})`，**6 秒超时兜底**，广告接口不返回也不会卡住游戏 |
| 进度 / 静音 | `game.data.getItem` / `setItem`（与 localStorage 同构；双读写兜底，离线调试不掉档） |
| 平台静音 | 读 `game.settings.muteAudio` 并监听 `addSettingsChangeListener` |
| 切走标签页 | `visibilitychange` → `gameplayStop()`，回来 `gameplayStart()` 并把计时补回来 |

广告回调期间会静音并在 `adStarted` 后暂停输入，`adFinished` / `adError` 恢复。

## 已知限制

- 手机竖屏下 10 列牌被宽度压到约 37 px 宽，可玩但偏小；横屏体验最好，后台可设推荐方向。
- 无 BGM，音效是 WebAudio 合成、没有音频文件。
- 封面图、截图还没做，`SUBMISSION.md` 末尾列了要补的尺寸。
