<template>
	<view class="wrap">
		<!-- 顶部状态 -->
		<view class="topbar">
			<view class="stat">第 <text class="hl">{{ level }}</text> 关</view>
			<view class="stat">剩余 <text class="hl">{{ remain }}</text></view>
			<view class="stat">得分 <text class="hl">{{ score }}</text></view>
		</view>

		<!-- 牌面区 -->
		<view class="board">
			<view class="cell" v-for="t in tiles" :key="t.id">
				<view
					v-if="!t.cleared"
					class="tile"
					:class="['s-' + t.suit, t.inTray ? 'used' : '']"
					@tap="pick(t)"
				>
					<text class="num">{{ t.num }}</text>
					<text class="suit">{{ t.suitText }}</text>
				</view>
				<view v-else class="tile empty"></view>
			</view>
		</view>

		<!-- 七格槽位 -->
		<view class="tray">
			<view class="slot" v-for="(s, i) in slots" :key="i" :class="s ? ['fill', 's-' + s.suit] : ''">
				<template v-if="s">
					<text class="num2">{{ s.num }}</text>
					<text class="suit2">{{ s.suitText }}</text>
				</template>
			</view>
		</view>

		<!-- 道具 -->
		<view class="tools">
			<view class="btn" :class="undoLeft <= 0 ? 'off' : ''" @tap="undo">撤回 {{ undoLeft }}</view>
			<view class="btn" :class="shuffleLeft <= 0 ? 'off' : ''" @tap="shuffle">洗牌 {{ shuffleLeft }}</view>
			<view class="btn" @tap="restart">重开</view>
		</view>

		<view class="tip">点牌入槽，三张同面自动消除；槽满 7 格即失败</view>

		<!-- 结算 -->
		<view class="mask" v-if="state !== 'playing'">
			<view class="panel">
				<view class="panel-title">{{ state === 'win' ? '本关通过' : '槽位已满' }}</view>
				<view class="panel-sub" v-if="state === 'win'">剩余 0 张，得分 +100</view>
				<view class="panel-sub" v-else>撤销或重开再试一次</view>
				<view class="panel-score">当前得分 {{ score }}</view>
				<view class="panel-btns">
					<view class="pbtn ghost" @tap="restart">重开本关</view>
					<view class="pbtn" v-if="state === 'win'" @tap="next">下一关</view>
					<view class="pbtn" v-else @tap="undo">用撤回</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
// 麻将消消乐：单机、无真人对战、无房号、无输赢结算
// 定位为休闲益智，规避棋牌品类判定
const NUMS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
const SUITS = [
	{ key: 'wan', text: '万' },
	{ key: 'tiao', text: '条' },
	{ key: 'tong', text: '筒' }
];
const TRAY_SIZE = 7;

function randInt(n) {
	return Math.floor(Math.random() * n);
}

function shuffleArr(arr) {
	for (let i = arr.length - 1; i > 0; i--) {
		const j = randInt(i + 1);
		const tmp = arr[i];
		arr[i] = arr[j];
		arr[j] = tmp;
	}
	return arr;
}

export default {
	data() {
		return {
			level: 1,
			score: 0,
			tiles: [],
			tray: [],
			undoStack: [],
			undoLeft: 1,
			shuffleLeft: 1,
			state: 'playing', // playing | win | lose
			traySize: TRAY_SIZE
		};
	},
	computed: {
		remain() {
			return this.tiles.filter((t) => !t.cleared && !t.inTray).length;
		},
		slots() {
			const arr = [];
			for (let i = 0; i < this.traySize; i++) {
				arr.push(this.tray[i] || null);
			}
			return arr;
		}
	},
	onLoad() {
		this.startLevel(1);
	},
	methods: {
		// 关卡越高，牌型种类越多；上限 12 种（36 张）
		triplesFor(level) {
			return Math.min(12, 6 + (level - 1) * 2);
		},
		startLevel(level) {
			this.level = level;
			const tripleCount = this.triplesFor(level);

			// 18 种基础牌面随机取 tripleCount 种，每种 3 张
			const pool = [];
			for (let si = 0; si < SUITS.length; si++) {
				for (let ni = 0; ni < NUMS.length; ni++) {
					pool.push({ si: si, ni: ni });
				}
			}
			const chosen = shuffleArr(pool.slice()).slice(0, tripleCount);
			const faces = [];
			chosen.forEach((f) => {
				faces.push({ si: f.si, ni: f.ni });
				faces.push({ si: f.si, ni: f.ni });
				faces.push({ si: f.si, ni: f.ni });
			});
			shuffleArr(faces);

			this.tiles = faces.map((f, i) => ({
				id: i,
				suit: SUITS[f.si].key,
				suitText: SUITS[f.si].text,
				num: NUMS[f.ni],
				tsi: f.si,
				tni: f.ni,
				cleared: false,
				inTray: false
			}));

			this.tray = [];
			this.undoStack = [];
			this.undoLeft = 1;
			this.shuffleLeft = 1;
			this.state = 'playing';
		},
		sameFace(a, b) {
			return a.tsi === b.tsi && a.tni === b.tni;
		},
		pick(tile) {
			if (this.state !== 'playing' || tile.cleared || tile.inTray) return;

			// 同面相邻插入，方便玩家判断
			let idx = this.tray.length;
			for (let i = this.tray.length - 1; i >= 0; i--) {
				if (this.sameFace(this.tray[i], tile)) {
					idx = i + 1;
					break;
				}
			}
			tile.inTray = true;
			this.tray.splice(idx, 0, tile);
			this.undoStack.push({ id: tile.id });

			// 三张同面即消除
			const same = this.tray.filter((x) => this.sameFace(x, tile));
			let clearedNow = 0;
			if (same.length >= 3) {
				const ids = same.slice(0, 3).map((x) => x.id);
				ids.forEach((id) => {
					const target = this.tiles.find((v) => v.id === id);
					if (target) {
						target.cleared = true;
						target.inTray = false;
					}
				});
				this.tray = this.tray.filter((x) => ids.indexOf(x.id) === -1);
				this.score += 30;
				this.undoStack = [];
				clearedNow = 3;
			}

			if (this.remain === 0 && this.tray.length === 0) {
				this.score += 100;
				this.state = 'win';
				return;
			}
			if (clearedNow === 0 && this.tray.length >= this.traySize) {
				this.state = 'lose';
			}
		},
		undo() {
			if (this.undoLeft <= 0) return;
			const last = this.undoStack.pop();
			if (!last) return;
			const tile = this.tiles.find((v) => v.id === last.id);
			if (!tile || tile.cleared) return;
			this.tray = this.tray.filter((x) => x.id !== last.id);
			tile.inTray = false;
			this.undoLeft--;
			if (this.state === 'lose') this.state = 'playing';
		},
		shuffle() {
			if (this.state !== 'playing' || this.shuffleLeft <= 0) return;
			const rest = this.tiles.filter((t) => !t.cleared && !t.inTray);
			if (!rest.length) return;
			const faces = rest.map((t) => ({
				tsi: t.tsi,
				tni: t.tni,
				suit: t.suit,
				suitText: t.suitText,
				num: t.num
			}));
			shuffleArr(faces);
			rest.forEach((t, i) => {
				const f = faces[i];
				t.tsi = f.tsi;
				t.tni = f.tni;
				t.suit = f.suit;
				t.suitText = f.suitText;
				t.num = f.num;
			});
			this.undoStack = [];
			this.shuffleLeft--;
		},
		restart() {
			this.startLevel(this.level);
		},
		next() {
			this.startLevel(this.level + 1);
		}
	}
};
</script>

<style lang="scss" scoped>
.wrap {
	min-height: 100vh;
	background: radial-gradient(circle at 50% 0%, #1f7a52 0%, #14523a 55%, #0e3b29 100%);
	padding-top: 24rpx;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
}

.topbar {
	display: flex;
	justify-content: space-around;
	padding: 14rpx 20rpx 6rpx;
}

.stat {
	color: #dff3e6;
	font-size: 26rpx;
}

.hl {
	color: #ffe08a;
	font-weight: 600;
}

.board {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	padding: 16rpx 10rpx;
}

.cell {
	width: 92rpx;
	height: 112rpx;
	margin: 5rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.tile {
	width: 88rpx;
	height: 106rpx;
	border-radius: 10rpx;
	background: #fffdf4;
	box-shadow: 0 5rpx 0 rgba(0, 0, 0, 0.28), inset 0 -6rpx 0 #e7dfc5;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.tile.used {
	opacity: 0.25;
}

.tile.empty {
	background: transparent;
	box-shadow: none;
}

.num {
	font-size: 30rpx;
	line-height: 1.15;
	font-weight: 700;
}

.suit {
	font-size: 20rpx;
	line-height: 1.15;
}

.s-wan .num,
.s-wan .suit,
.s-wan .num2,
.s-wan .suit2 {
	color: #b93a2b;
}

.s-tiao .num,
.s-tiao .suit,
.s-tiao .num2,
.s-tiao .suit2 {
	color: #1e7a46;
}

.s-tong .num,
.s-tong .suit,
.s-tong .num2,
.s-tong .suit2 {
	color: #1f5b8e;
}

.tray {
	display: flex;
	justify-content: center;
	margin-top: 10rpx;
}

.slot {
	width: 82rpx;
	height: 104rpx;
	margin: 0 7rpx;
	border-radius: 10rpx;
	border: 2rpx dashed rgba(255, 255, 255, 0.4);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.slot.fill {
	background: #fffdf4;
	border: 0;
	box-shadow: 0 5rpx 0 rgba(0, 0, 0, 0.28);
}

.num2 {
	font-size: 26rpx;
	line-height: 1.15;
	font-weight: 700;
}

.suit2 {
	font-size: 18rpx;
	line-height: 1.15;
}

.tools {
	display: flex;
	justify-content: center;
	margin-top: 22rpx;
}

.btn {
	margin: 0 12rpx;
	padding: 12rpx 30rpx;
	border-radius: 40rpx;
	color: #ffffff;
	font-size: 24rpx;
	background: rgba(255, 255, 255, 0.16);
	border: 1rpx solid rgba(255, 255, 255, 0.32);
}

.btn.off {
	opacity: 0.4;
}

.tip {
	text-align: center;
	color: rgba(255, 255, 255, 0.55);
	font-size: 20rpx;
	margin-top: 18rpx;
}

.mask {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.55);
	display: flex;
	align-items: center;
	justify-content: center;
}

.panel {
	width: 520rpx;
	background: #ffffff;
	border-radius: 24rpx;
	padding: 40rpx 32rpx 32rpx;
	text-align: center;
}

.panel-title {
	font-size: 38rpx;
	font-weight: 700;
	color: #14523a;
}

.panel-sub {
	font-size: 24rpx;
	color: #777777;
	margin-top: 12rpx;
}

.panel-score {
	font-size: 26rpx;
	color: #b93a2b;
	margin-top: 18rpx;
}

.panel-btns {
	display: flex;
	justify-content: center;
	margin-top: 30rpx;
}

.pbtn {
	margin: 0 10rpx;
	padding: 14rpx 34rpx;
	border-radius: 40rpx;
	background: #1aa86c;
	color: #ffffff;
	font-size: 26rpx;
}

.pbtn.ghost {
	background: #eeeeee;
	color: #444444;
}
</style>
