/**
 * 英文文案表（CrazyGames 上架用）
 *
 * 设计：以「中文原文」为 key，值为英文。原文来自页面模板与脚本里写死的中文，
 * 保持 key 与源码完全一致，避免改动业务代码。动态拼接的句子在 rules 里用正则处理。
 *
 * 维护约定：新增中文界面文案时，在这里补一条；找不到的条目会原样保留中文，
 * 可通过 window.__i18nMissing() 在控制台列出漏翻条目。
 */

/** 数字与花色 */
const SUIT_EN = { 万: 'Wan', 筒: 'Tong', 条: 'Tiao' }
const RANK_EN = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }

/** 精确匹配词典 */
export const DICT =
{
  // ── 通用 ──
  '网络异常，请稍后重试': 'Network error, please try again',
  '正在加载': 'Loading',
  '操作失败': 'Action failed',
  '房号': 'Room',
  '底分': 'Base',
  '单局结算': 'single round',
  '登录': 'Sign in',
  '大厅': 'Lobby',
  '房间': 'Room',
  '牌桌': 'Table',
  '掼蛋房间': 'Guandan Room',
  '掼蛋牌桌': 'Guandan Table',
  '听': 'RDY',
  '已胡': 'WON',
  '赖': 'W',
  '玩家': 'Player',
  '老王': 'Wan',
  '圆圆': 'Yun',
  '阿福': 'A Fu',
  '取消': 'Cancel',
  '确定': 'OK',
  '同意': 'Agree',
  '拒绝': 'Decline',
  '显示': 'Show',
  '隐藏': 'Hide',
  '请稍候…': 'Please wait…',
  '反馈': 'Feedback',
  '福利': 'Rewards',
  '兑换': 'Redeem',
  '背包': 'Bag',
  '商城': 'Shop',
  '金币': 'Coins',
  '钻石': 'Diamonds',
  '道具': 'Items',
  '热门': 'Hot',
  '新': 'New',
  '热销': 'Best seller',
  '超值': 'Great value',
  '豪华': 'Deluxe',
  '实用': 'Useful',
  '人气': 'Popular',
  '限定': 'Limited',
  '首充双倍': 'Double on first purchase',
  '即将上线': 'Coming soon',

  // ── 登录 ──
  '账号': 'Account',
  '昵称': 'Nickname',
  '密码': 'Password',
  '请输入账号': 'Enter your account',
  '请输入密码': 'Enter your password',
  '牌桌上显示的名字': 'Name shown at the table',
  '还没有账号？': 'No account yet?',
  '已有账号？': 'Already have an account?',
  '立即注册': 'Sign up',
  '返回登录': 'Back to sign in',
  '进入游戏': 'Enter game',
  '注册并进入': 'Sign up & play',
  '正在自动登录…': 'Signing you in…',
  '自动登录失败，请确认密码后重试': 'Auto sign-in failed, check your password',
  '游客登录失败': 'Guest sign-in failed',
  '账号与密码不能为空': 'Account and password are required',
  '账号或密码错误': 'Wrong account or password',
  '密码错误': 'Wrong password',
  '登录失败': 'Sign-in failed',
  '密码至少 6 位': 'Password must be at least 6 characters',
  '游客试玩 · 免注册进入': 'Play as guest · no sign-up',
  '休闲游戏 · 理性娱乐 · 严禁赌博': 'Casual play · Play responsibly · No gambling',
  '武汉赖子麻将': 'Wuhan Lazi Mahjong',
  '红中赖子杠 · 二五八将': 'Red Dragon wildcards · 2-5-8 pair rule',
  '红中赖子杠': 'Red Dragon wildcards',
  '红中赖子杠 · 二五八做将 · 开口才能胡': 'Red Dragon wildcards · 2-5-8 pair · open hand to win',
  '开口才能胡 · 留皮子不能胡 · 封顶 6 番': 'Open hand to win · No win holding Pi tiles · 6 fan cap',

  // ── 隐私与合规弹窗 ──
  '个人信息保护指引': 'Privacy notice',
  '欢迎使用本产品！我们将根据《用户协议》和《隐私权政策》以及《儿童隐私保护声明》，来帮您了解我们在收集、使用、存储和共享您个人信息的情况以及您享有的相关权利。根据《常见类型移动互联网应用程序必要个人信息范围规定》，本 App 属于“网络游戏类”，主要功能为“网络游戏产品和服务”，必要个人信息为：“注册用户移动电话号码”。请您在使用我们的服务前仔细阅读《用户协议》及《隐私政策》。':
    'Welcome! This notice explains what personal data we collect, use, store and share, and the rights you have. This game is a casual multiplayer game; no personal data is required to play, and guests can play without signing up. Please read the Terms of Service and Privacy Policy before you start.',
  '您可通过阅读完整的': 'Please read the full ',
  '《服务协议》': 'Terms of Service ',
  '和': 'and ',
  '《隐私政策》': 'Privacy Policy ',
  '来了解详细信息': 'for details',
  '不同意将无法使用本产品，可稍后重新选择': 'You cannot play without agreeing. You can choose again later.',
  '防作弊 / 禁止赌博声明': 'Anti-cheat & no-gambling notice',
  '亲爱的玩家：': 'Dear player,',
  '武汉赖子麻将一直致力于打造一个公平、公正、绿色健康的游戏环境。为保证玩家利益，运营团队全面打击非正常游戏行为。':
    'Wuhan Lazi Mahjong is committed to a fair and healthy game environment. To protect players, our team takes action against abnormal gameplay.',
  '二、本游戏仅供娱乐休闲使用，不得利用本游戏从事赌博及其他违法违规行为。':
    '2. This game is for entertainment only. Gambling or any illegal activity through this game is prohibited.',
  '武汉赖子麻将运营团队': 'Wuhan Lazi Mahjong Team',
  '我知道了': 'Got it',
  '《防止未成年人沉迷网络游戏公告》': 'Notice on minors and online gaming',
  '适龄提示': 'Age rating',
  '未完成实名认证的账号将无法进入游戏。请合理安排游戏时间，享受健康生活。':
    'Accounts without real-name verification cannot enter. Please play in moderation.',
  '实名登录': 'Verified sign-in',

  // ── 大厅 ──
  '麻将': 'Mahjong',
  '武汉麻将': 'Wuhan Mahjong',
  '四川麻将': 'Sichuan Mahjong',
  '血战到底': 'Bloody Battle',
  '卡五星': 'Ka Wu Xing',
  '湖北快节奏': 'Hubei fast play',
  '经典三人局': 'Classic 3-player',
  '掼蛋': 'Guandan',
  '拖拉机': 'Tractor',
  '八十分双扣': 'Eighty Points',
  '斗地主': 'Dou Dizhu',
  '跑得快': 'Run Fast',
  '四人两副牌': '4 players, 2 decks',
  '16 张快打': '16-card fast play',
  '游客': 'Guest',
  '电脑玩家': 'Computer',
  '电脑': 'Computer',
  '对手': 'Opponent',
  '房间号': 'Room code',
  '房 间': 'ROOM',
  '房主': 'Host',
  '已准备': 'Ready',
  '已入座': 'Seated',
  '等待加入': 'Waiting',
  '点击添加电脑': 'Tap to add computer',
  '+ 添加电脑': '+ Add computer',
  '开始游戏': 'Start game',
  '等待房主开始游戏…': 'Waiting for the host to start…',
  '把房间号发给好友，或直接添加电脑开局': 'Share the room code with friends, or add computers to start',
  '只有房主可以添加电脑': 'Only the host can add computers',
  '添加电脑失败': 'Failed to add computer',
  '房号已复制': 'Room code copied',
  '复制房号': 'Copy code',
  '输入房号': 'Room code',
  '进入房间': 'Join room',
  '请输入 6 位房号': 'Enter the room code',
  '房号应为 4 到 8 位数字': 'Room code must be 4-8 digits',
  '房间不存在': 'Room not found',
  '房间不存在或已开局': 'Room not found or already started',
  '进入房间失败': 'Failed to join room',
  '创建房间失败': 'Failed to create room',
  '开局失败': 'Failed to start',
  '请您先输入房号': 'Enter a room code first',
  '即将上线，敬请期待': 'Coming soon',

  // ── 牌桌 ──
  '皮子': 'Pi Tile',
  '赖子': 'Wildcard',
  '红中': 'Red Dragon',
  '未知牌': 'Unknown tile',
  '吃': 'Chow',
  '碰': 'Pung',
  '杠': 'Kong',
  '红中杠': 'Red Dragon Kong',
  '皮子杠': 'Pi Tile Kong',
  '赖子杠': 'Wildcard Kong',
  '红中碰': 'Red Dragon Pung',
  '暗杠': 'Concealed Kong',
  '补杠': 'Added Kong',
  '胡': 'Win',
  '过': 'Pass',
  '自摸': 'Self-draw',
  '点炮': 'Discard win',
  '已听': 'Ready',
  '听牌': 'Ready hand',
  '未开口 · 不能胡': 'Closed · no win',
  '胡牌': 'Winner',
  '未胡': 'No win',
  '胜': 'Win',
  '负': 'Lose',
  '平': 'Draw',
  '本 局 胜': 'ROUND WON',
  '本 局 负': 'ROUND LOST',
  '本 局 平': 'ROUND DRAWN',
  '本局': 'Round',
  '准备中…': 'Preparing…',
  '网络断开，正在重连…': 'Connection lost, reconnecting…',
  '登录状态已失效，请重新登录': 'Session expired, please sign in again',
  '已重新连接，牌局已同步': 'Reconnected, table synced',
  '房间对局已结束': 'The match has ended',
  '你已胡牌，本局观战中': 'You won — watching this round',
  '请先点一张手牌选中，再点同一张打出': 'Select a tile, then tap it again to discard',
  '出牌失败': 'Failed to discard',
  '开始下一局': 'Next round',
  '返回大厅': 'Back to lobby',
  '广告已结束，继续游戏': 'Ad finished, resuming',
  '暂无新邮件，先去打一局吧': 'No new mail — go play a round',
  '功能开发中，敬请期待': 'Coming soon',
  '请选择操作': 'Choose an action',
  '选择操作': 'Choose an action',

  // ── 玩法说明 ──
  '武汉赖子麻将 · 怎么玩': 'Wuhan Lazi Mahjong · How to play',
  '摸牌与出牌': 'Draw and discard',
  '轮到你时点一张手牌选中（会抬起并发出选中音），再点同一张牌即可打出。':
    'On your turn, tap a tile to select it (it lifts up), then tap it again to discard.',
  '开口才能胡': 'Open hand to win',
  '吃、碰、明杠都算开口，一次都没开口不能胡牌；红中、皮子、赖子单张杠出去不算开口。':
    'Chow, Pung and exposed Kongs count as opening. With no opening you cannot win. Kongs of Red Dragon, Pi or Wildcard tiles alone do not count.',
  '翻皮子定赖子': 'Pi tile sets the Wildcard',
  '整副牌 112 张。开局翻一张皮子，它的下一张就是赖子，可当任意牌用；红中固定是皮子，只能杠。':
    'The deck has 112 tiles. The flipped Pi tile sets the next tile as the Wildcard, which can stand for any tile. Red Dragons are always Pi tiles and can only be konged.',
  '二五八将与结算': '2-5-8 pair and scoring',
  '四组面子加一对将，将牌必须是二、五、八；手上留皮子或红中不能胡，小胡最多一张赖子。':
    'Four melds plus one pair, and the pair must be 2, 5 or 8. You cannot win while holding Pi or Red Dragon tiles, and a small win allows at most one Wildcard.',
  '明白了，开始': 'Got it, start',
  '知道了': 'Got it',
  '怎么玩': 'How to play',
  '玩法': 'How to play',

  // ── 商店 / 礼包 ──
  '8万金币': '80K Coins',
  '送2万金币': '+20K bonus',
  '36万金币': '360K Coins',
  '送10万金币': '+100K bonus',
  '108万金币': '1.08M Coins',
  '送30万金币': '+300K bonus',
  '208万金币': '2.08M Coins',
  '送60万金币': '+600K bonus',
  '338万金币': '3.38M Coins',
  '送100万金币': '+1M bonus',
  '500万金币': '5M Coins',
  '送150万金币': '+1.5M bonus',
  '60钻石': '60 Diamonds',
  '300钻石': '300 Diamonds',
  '680钻石': '680 Diamonds',
  '1280钻石': '1280 Diamonds',
  '记牌器x10': 'Tile counter x10',
  '鲜花x99': 'Flowers x99',
  '表情包': 'Emoji pack'
}

/** 动态句子规则（按顺序匹配，group 里可能含中文牌名，会先做牌名转换） */
export const RULES =
[
  // 牌桌顶栏
  [/^第 (\d+)\/(\d+) 手 · 牌墙 (\d+) 张$/, (m) => `Hand ${m[1]}/${m[2]} · Wall ${m[3]}`],

  // 底部状态条
  [/^可以「(.+)」，不要就点「过」$/, (m) => `You can ${m[1]} — tap Pass to decline`],
  [/^自摸\/杠：可点「(.+)」，或选一张牌打出(.*)$/, (m) => `Self-draw / Kong: tap ${m[1]}, or pick a tile to discard${m[2]}`],
  [/^已选中，再点一次这张牌即可打出(.*)$/, (m) => `Selected — tap it again to discard${m[1]}`],
  [/^轮到你出牌：点一张手牌选中，再点同一张打出(.*)$/, (m) => `Your turn: tap a tile to select, tap again to discard${m[1]}`],
  [/^等待 (.+?) 出牌…(.*)$/, (m, sub) => `Waiting for ${sub(m[1])}…${m[2]}`],

  // 听牌提示
  [/^已听：(.*)$/, (m, sub) => `Ready: ${sub(m[1])}`],
  [/^打这张听：(.*)$/, (m, sub) => `Discard to get ready: ${sub(m[1])}`],
  [/^(\d+) 张可打进听$/, (m) => `${m[1]} tiles reach ready`],

  // 局内提示
  [/^本局开始：皮子 (.+)，赖子 (.+)$/, (m, sub) => `Round start — Pi Tile ${sub(m[1])}, Wildcard ${sub(m[2])}`],
  [/^本局 ([+-]?\d+) 分 · 点「开始下一局」继续$/, (m) => `Round score ${m[1]} · tap Next Round to continue`],
  [/^你的牌：(.+)$/, (m, sub) => `Your tiles: ${sub(m[1])}`],
  [/^已开 (\d+) 口$/, (m) => `Opened ${m[1]}`],
  [/^吃(.+)$/, (m, sub) => `Chow ${sub(m[1])}`],

  // 通用带参
  [/^暂不支持加入(.+?)房间$/, (m, sub) => `Cannot join ${sub(m[1])} rooms yet`],
  [/^(.+?)房间已开局，等这局结束再进$/, (m, sub) => `${sub(m[1])} room already started, come back later`],
  [/^(.+?)即将上线，敬请期待$/, (m, sub) => `${sub(m[1])} is coming soon`],
  [/^已选择「(.+?)」，支付通道暂未接入$/, (m, sub) => `${sub(m[1])} selected — payment is not available yet`],
  [/^最近战绩：(.+?) 分$/, (m) => `Last match: ${m[1]} pts`],
  [/^游客(.{1,8})$/, (m) => `Guest ${m[1]}`],
  [/^我 · 游客/, () => 'Me'],
  [/^我 · (.+)$/, (m, sub) => `Me · ${sub(m[1])}`],
  [/^房号 (.+)$/, (m) => `Room ${m[1]}`],
  [/^底分 (.+) · 单局结算$/, (m) => `Base ${m[1]} · single round`],
  [/^座位 (\d+)$/, (m) => `Seat ${m[1]}`],
  [/^剩余 (\d+) 张$/, (m) => `${m[1]} left`],
  [/^缺([万筒条])$/, (m) => `No ${SUIT_EN[m[1]]}`],

  // 牌名
  [/^([一二三四五六七八九])([万筒条])$/, (m) => `${RANK_EN[m[1]]} ${SUIT_EN[m[2]]}`],
  [/^(.+?)万$/, (m) => `${m[1]} Wan`]
]

/** 单字/词级替换表，用于拼接句子里残留的中文碎片 */
export const TOKENS =
{
  '自摸': 'Self-draw',
  '点炮': 'Discard win',
  '胡牌': 'Win',
  '碰': 'Pung',
  '杠': 'Kong',
  '吃': 'Chow',
  '胡': 'Win',
  '过': 'Pass',
  '皮子': 'Pi Tile',
  '赖子': 'Wildcard',
  '红中': 'Red Dragon'
}
