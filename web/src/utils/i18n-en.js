/**
 * 组件名称：i18n-en
 * 功能说明：英文渲染层。CrazyGames 要求英文可玩，而现有界面文案写死在模板、脚本与牌桌画布里，
 *          这里用「中文原文 → 英文」词典在渲染层统一替换，不侵入业务模板与逻辑：
 *          1. DOM 文本节点、placeholder/title/aria-label、document.title；
 *          2. 画布文字：改写 CanvasRenderingContext2D 的 fillText/strokeText；
 *          3. 中文美术图：按钮 / 锦旗 / 操作字牌按资源名换成运行时绘制的英文版，无需额外位图。
 *
 * 变量说明：
 * @data {Boolean} enabled - 是否启用（默认开启；?lang=zh 或本地缓存 zh 时关闭）
 * @data {Set} missing     - 未命中词典的文案，便于补词条
 * @data {Map} artCache    - 已生成的英文图 data URI
 *
 * 事件说明：install 安装翻译层；translate 翻译单条文本；missingList 取漏翻清单。
 */

import { DICT, RULES, TOKENS } from './locales/whmj-en.js'

/** 是否启用英文（模块加载时即确定，供资源路径在 import 期使用） */
const enabled = (() =>
{
  try
  {
    if (typeof window === 'undefined')
    {
      return true
    }

    const search = (window.location && window.location.search) || ''

    if (/(\?|&)lang=zh(&|$)/.test(search))
    {
      return false
    }

    if (/(\?|&)lang=en(&|$)/.test(search))
    {
      return true
    }

    return localStorage.getItem('whmj.locale') !== 'zh'
  }
  catch (err)
  {
    return true
  }
})()

/** 是否已安装 */
let installed = false

/** 未命中词典的文案 */
const missing = new Set()

/** 生成好的英文图缓存 */
const artCache = new Map()

/** 中文正则 */
const CJK = /[\u4e00-\u9fa5]/

/** 需要翻译的属性 */
const ATTRS = ['placeholder', 'title', 'aria-label', 'alt']

/** 防抖句柄 */
let frame = 0

/**
 * 读取语言开关
 * @returns {Boolean}
 */
export function isEn()
{
  return enabled
}

/**
 * 词级转换：牌名、操作名等零散中文
 * @param {String} s 原文
 * @returns {String} 转换结果，未命中返回原串
 */
function translateToken(s)
{
  if (!s || !CJK.test(s))
  {
    return s
  }

  if (DICT[s])
  {
    return DICT[s]
  }

  for (let i = 0; i < RULES.length; i++)
  {
    const m = s.match(RULES[i][0])

    if (m)
    {
      return RULES[i][1](m, translateToken)
    }
  }

  let out = s

  Object.keys(TOKENS).forEach((key) => { out = out.split(key).join(TOKENS[key]) })

  return out
}

/**
 * 翻译一条文本
 * @param {String} raw 原文
 * @returns {String|null} 译文；null 表示没有对应词条
 */
export function translate(raw)
{
  if (!raw || !CJK.test(raw))
  {
    return raw
  }

  const head = raw.match(/^\s*/)[0]
  const tail = raw.match(/\s*$/)[0]
  const core = raw.trim()

  if (DICT[core])
  {
    return head + DICT[core] + tail
  }

  for (let i = 0; i < RULES.length; i++)
  {
    const m = core.match(RULES[i][0])

    if (m)
    {
      return head + RULES[i][1](m, translateToken) + tail
    }
  }

  const token = translateToken(core)

  return token === core ? null : head + token + tail
}

/* ───────────────────────── 英文美术图 ───────────────────────── */

/** 需要用英文重绘的位图：资源名 → 尺寸、文字与配色 */
const ART =
{
  btn_create: { w: 211, h: 69, text: 'CREATE ROOM', kind: 'gold' },
  btn_join: { w: 211, h: 69, text: 'JOIN ROOM', kind: 'gold' },
  btn_play: { w: 273, h: 97, text: 'PLAY', kind: 'green' },
  btn_play_down: { w: 273, h: 97, text: 'PLAY', kind: 'greenDown' },
  btn_hint: { w: 273, h: 97, text: 'HINT', kind: 'blue' },
  btn_hint_down: { w: 273, h: 97, text: 'HINT', kind: 'blueDown' },
  btn_pass: { w: 273, h: 97, text: 'PASS', kind: 'orange' },
  btn_pass_gray: { w: 273, h: 97, text: 'PASS', kind: 'gray' },
  result_win: { w: 539, h: 180, text: 'VICTORY', kind: 'ribbonRed' },
  result_lose: { w: 539, h: 180, text: 'DEFEAT', kind: 'ribbonGray' },
  result_draw: { w: 539, h: 180, text: 'DRAW', kind: 'ribbonGold' },
  shop_head: { w: 980, h: 96, text: 'SHOP', kind: 'plate' },
  game_whmj: { w: 248, h: 196, text: 'WUHAN|LAZI|MAHJONG', kind: 'title' },
  logo: { w: 640, h: 176, text: 'WUHAN|LAZI MAHJONG', kind: 'logo' },
  flag_peng: { w: 84, h: 84, text: 'PUNG', kind: 'badge' },
  flag_gang: { w: 82, h: 80, text: 'KONG', kind: 'badge' },
  flag_hu: { w: 82, h: 82, text: 'WIN', kind: 'badge' },
  flag_guo: { w: 82, h: 82, text: 'PASS', kind: 'badge' },
  flag_chi: { w: 82, h: 82, text: 'CHOW', kind: 'badge' }
}

/** 配色表：底面上/下、描边、文字、文字描边 */
const PALETTE =
{
  gold: { top: '#FFE08A', bottom: '#D29215', line: '#FFF6D8', text: '#FFFFFF', stroke: '#8A5A10' },
  green: { top: '#9BE86A', bottom: '#3E9A2B', line: '#D9F7B8', text: '#FFFFFF', stroke: '#245C14' },
  greenDown: { top: '#7FD453', bottom: '#2F7C1F', line: '#C6E8A6', text: '#F4FFE9', stroke: '#1E4C10' },
  blue: { top: '#8FD8F5', bottom: '#2C7FBE', line: '#DFF4FF', text: '#FFFFFF', stroke: '#14496F' },
  blueDown: { top: '#76C6E9', bottom: '#226694', line: '#C7E8F8', text: '#F2FBFF', stroke: '#103A57' },
  orange: { top: '#FFC061', bottom: '#E08A1C', line: '#FFE9BF', text: '#FFFFFF', stroke: '#7A4406' },
  gray: { top: '#C9C9C9', bottom: '#8A8A8A', line: '#EFEFEF', text: '#FFFFFF', stroke: '#555555' }
}

/**
 * 圆角矩形路径
 * @param {CanvasRenderingContext2D} ctx 画布
 * @param {Number} x 左
 * @param {Number} y 上
 * @param {Number} w 宽
 * @param {Number} h 高
 * @param {Number} r 圆角
 */
function roundRect(ctx, x, y, w, h, r)
{
  const rr = Math.min(r, h / 2, w / 2)

  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.lineTo(x + w - rr, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr)
  ctx.lineTo(x + w, y + h - rr)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h)
  ctx.lineTo(x + rr, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr)
  ctx.lineTo(x, y + rr)
  ctx.quadraticCurveTo(x, y, x + rr, y)
  ctx.closePath()
}

/**
 * 绘制胶囊按钮
 * @param {CanvasRenderingContext2D} ctx 画布
 * @param {Object} conf 配置
 * @param {Object} pal 配色
 */
function drawPill(ctx, conf, pal)
{
  const { w, h, text } = conf
  const pad = Math.max(3, h * 0.05)

  ctx.clearRect(0, 0, w, h)

  const grad = ctx.createLinearGradient(0, pad, 0, h - pad)

  grad.addColorStop(0, pal.top)
  grad.addColorStop(1, pal.bottom)

  roundRect(ctx, pad, pad, w - pad * 2, h - pad * 2, (h - pad * 2) / 2)
  ctx.fillStyle = grad
  ctx.fill()
  ctx.lineWidth = Math.max(2, h * 0.035)
  ctx.strokeStyle = pal.line
  ctx.stroke()

  /** 顶部高光 */
  roundRect(ctx, pad + 6, pad + 5, w - pad * 2 - 12, (h - pad * 2) * 0.42, (h - pad * 2) * 0.21)

  const gloss = ctx.createLinearGradient(0, pad, 0, h * 0.5)

  gloss.addColorStop(0, 'rgba(255,255,255,0.42)')
  gloss.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gloss
  ctx.fill()

  const size = Math.round(h * (text.length > 6 ? 0.3 : 0.42))

  ctx.font = 'bold ' + size + 'px "Trebuchet MS", "Segoe UI", Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = Math.max(2, size * 0.16)
  ctx.strokeStyle = pal.stroke
  ctx.strokeText(text, w / 2, h / 2 + 1)
  ctx.fillStyle = pal.text
  ctx.fillText(text, w / 2, h / 2 + 1)
}

/**
 * 绘制结算锦旗
 * @param {CanvasRenderingContext2D} ctx 画布
 * @param {Object} conf 配置
 * @param {String} kind 风格
 */
function drawRibbon(ctx, conf, kind)
{
  const { w, h, text } = conf
  const cy = h * 0.52
  const bandH = h * 0.46
  const centerW = w * 0.66
  const x0 = (w - centerW) / 2
  const colors = {
    ribbonRed: ['#FF7A5E', '#B01F12', '#FFE3A8', '#5A0A04'],
    ribbonGray: ['#C9C9C9', '#6E6E6E', '#F2F2F2', '#333333'],
    ribbonGold: ['#FFD98A', '#B7761B', '#FFF3D2', '#5C3A06']
  }[kind] || ['#FF7A5E', '#B01F12', '#FFE3A8', '#5A0A04']

  ctx.clearRect(0, 0, w, h)

  /** 两端燕尾 */
  const tails = [[0, 1], [w, -1]]

  tails.forEach((item) =>
  {
    const edge = item[0]
    const dir = item[1]

    ctx.beginPath()
    ctx.moveTo(edge, cy - bandH / 2 + 6)
    ctx.lineTo(edge + dir * (x0 + 10), cy - bandH / 2)
    ctx.lineTo(edge + dir * (x0 + 10), cy + bandH / 2)
    ctx.lineTo(edge, cy + bandH / 2 - 6)
    ctx.lineTo(edge + dir * 26, cy)
    ctx.closePath()
    ctx.fillStyle = colors[1]
    ctx.fill()
  })

  /** 主带 */
  roundRect(ctx, x0, cy - bandH / 2, centerW, bandH, 10)

  const grad = ctx.createLinearGradient(0, cy - bandH / 2, 0, cy + bandH / 2)

  grad.addColorStop(0, colors[0])
  grad.addColorStop(1, colors[1])
  ctx.fillStyle = grad
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = 'rgba(255,236,190,0.85)'
  ctx.stroke()

  const size = Math.round(h * (text.length > 6 ? 0.3 : 0.42))

  ctx.font = 'bold ' + size + 'px "Trebuchet MS", "Segoe UI", Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = Math.max(3, size * 0.18)
  ctx.strokeStyle = colors[3]
  ctx.strokeText(text, w / 2, cy)

  const textGrad = ctx.createLinearGradient(0, cy - size / 2, 0, cy + size / 2)

  textGrad.addColorStop(0, '#FFF7D6')
  textGrad.addColorStop(1, colors[2])
  ctx.fillStyle = textGrad
  ctx.fillText(text, w / 2, cy)
}

/**
 * 绘制商城帘头
 * @param {CanvasRenderingContext2D} ctx 画布
 * @param {Object} conf 配置
 */
function drawPlate(ctx, conf)
{
  const { w, h, text } = conf

  ctx.clearRect(0, 0, w, h)

  const grad = ctx.createLinearGradient(0, 0, 0, h)

  grad.addColorStop(0, '#5FCBD8')
  grad.addColorStop(1, '#2E9EB0')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  const pw = Math.min(w * 0.5, 220)

  roundRect(ctx, (w - pw) / 2, h * 0.12, pw, h * 0.76, 8)
  ctx.fillStyle = 'rgba(196,142,60,0.96)'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = '#F4D9A0'
  ctx.stroke()

  ctx.font = 'bold ' + Math.round(h * 0.42) + 'px "Trebuchet MS", Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#FFF7E2'
  ctx.fillText(text, w / 2, h * 0.52)
}

/**
 * 绘制登录页标题
 * @param {CanvasRenderingContext2D} ctx 画布
 * @param {Object} conf 配置
 */
function drawTitle(ctx, conf)
{
  const { w, h } = conf
  const lines = String(conf.text).split('|')

  ctx.clearRect(0, 0, w, h)

  const step = h / (lines.length + 0.4)

  lines.forEach((line, i) =>
  {
    const size = Math.round(step * (i === 2 ? 0.48 : 0.56))

    ctx.font = 'bold ' + size + 'px "Palatino Linotype", "Songti SC", Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = Math.max(3, size * 0.14)
    ctx.strokeStyle = '#3B1A05'
    ctx.strokeText(line, w / 2, step * (i + 0.7))

    const grad = ctx.createLinearGradient(0, step * i, 0, step * (i + 1))

    grad.addColorStop(0, '#FFF3C4')
    grad.addColorStop(0.5, '#F3C05C')
    grad.addColorStop(1, '#C6861E')
    ctx.fillStyle = grad
    ctx.fillText(line, w / 2, step * (i + 0.7))
  })
}

/**
 * 绘制两行标题（登录页标准字）
 * @param {CanvasRenderingContext2D} ctx 画布
 * @param {Object} conf 配置
 */
function drawLogo(ctx, conf)
{
  const { w, h } = conf
  const lines = String(conf.text).split('|')
  const step = h / lines.length

  ctx.clearRect(0, 0, w, h)

  lines.forEach((line, i) =>
  {
    let size = Math.round(step * 0.78)

    while (size > 12)
    {
      ctx.font = 'bold ' + size + 'px "Palatino Linotype", "Songti SC", Georgia, serif'

      if (ctx.measureText(line).width <= w * 0.86)
      {
        break
      }

      size -= 3
    }

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = Math.max(4, size * 0.12)
    ctx.strokeStyle = '#3A1A04'
    ctx.strokeText(line, w / 2, step * (i + 0.52))

    const grad = ctx.createLinearGradient(0, step * i, 0, step * (i + 1))

    grad.addColorStop(0, '#FFF7D8')
    grad.addColorStop(0.5, '#F3C25F')
    grad.addColorStop(1, '#C88A1E')
    ctx.fillStyle = grad
    ctx.fillText(line, w / 2, step * (i + 0.52))
  })
}

/**
 * 绘制横排标题
 * @param {CanvasRenderingContext2D} ctx 画布
 * @param {Object} conf 配置
 */
function drawTitleH(ctx, conf)
{
  const { w, h, text } = conf

  ctx.clearRect(0, 0, w, h)

  let size = Math.round(h * 0.52)

  while (size > 10)
  {
    ctx.font = 'bold ' + size + 'px "Palatino Linotype", "Songti SC", Georgia, serif'

    if (ctx.measureText(text).width <= w * 0.9)
    {
      break
    }

    size -= 4
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = Math.max(4, h * 0.05)
  ctx.strokeStyle = '#3A1A04'
  ctx.strokeText(text, w / 2, h * 0.5)

  const grad = ctx.createLinearGradient(0, 0, 0, h)

  grad.addColorStop(0, '#FFF6D2')
  grad.addColorStop(0.45, '#F5C666')
  grad.addColorStop(0.75, '#D79A26')
  grad.addColorStop(1, '#FBE9B6')
  ctx.fillStyle = grad
  ctx.fillText(text, w / 2, h * 0.5)
}

/**
 * 绘制操作字牌
 * @param {CanvasRenderingContext2D} ctx 画布
 * @param {Object} conf 配置
 */
function drawBadge(ctx, conf)
{
  const { w, h, text } = conf

  ctx.clearRect(0, 0, w, h)

  roundRect(ctx, 2, 2, w - 4, h - 4, 12)

  const grad = ctx.createLinearGradient(0, 0, 0, h)

  grad.addColorStop(0, 'rgba(126,26,16,0.96)')
  grad.addColorStop(1, 'rgba(70,10,6,0.96)')
  ctx.fillStyle = grad
  ctx.fill()
  ctx.lineWidth = 2.5
  ctx.strokeStyle = '#F6C86A'
  ctx.stroke()

  const size = Math.round(h * (text.length > 3 ? 0.24 : 0.34))

  ctx.font = 'bold ' + size + 'px "Trebuchet MS", Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = Math.max(1.5, size * 0.14)
  ctx.strokeStyle = '#4A0803'
  ctx.strokeText(text, w / 2, h / 2 + 1)
  ctx.fillStyle = '#FFE9B4'
  ctx.fillText(text, w / 2, h / 2 + 1)
}

/**
 * 生成英文位图
 * @param {String} name 资源名
 * @returns {String|null} data URI
 */
function buildArt(name)
{
  if (artCache.has(name))
  {
    return artCache.get(name)
  }

  const conf = ART[name]

  if (!conf || typeof document === 'undefined')
  {
    return null
  }

  const canvas = document.createElement('canvas')

  canvas.width = conf.w
  canvas.height = conf.h

  const ctx = canvas.getContext('2d')

  if (!ctx)
  {
    return null
  }

  if (/^(gold|green|greenDown|blue|blueDown|orange|gray)$/.test(conf.kind))
  {
    drawPill(ctx, conf, PALETTE[conf.kind])
  }
  else if (conf.kind.indexOf('ribbon') === 0)
  {
    drawRibbon(ctx, conf, conf.kind)
  }
  else if (conf.kind === 'plate')
  {
    drawPlate(ctx, conf)
  }
  else if (conf.kind === 'title')
  {
    drawTitle(ctx, conf)
  }
  else if (conf.kind === 'logo')
  {
    drawLogo(ctx, conf)
  }
  else if (conf.kind === 'titleH')
  {
    drawTitleH(ctx, conf)
  }
  else
  {
    drawBadge(ctx, conf)
  }

  const uri = canvas.toDataURL('image/png')

  artCache.set(name, uri)

  return uri
}

/**
 * 把中文美术图地址换成英文版；未知资源原样返回
 * @param {String} url 原地址
 * @returns {String} 实际地址
 */
export function enAsset(url)
{
  if (!enabled || !url || typeof url !== 'string' || url.indexOf('data:') === 0)
  {
    return url
  }

  const m = /([^/?#]+)\.png(?:[?#].*)?$/.exec(url)

  if (m && ART[m[1]])
  {
    const uri = buildArt(m[1])

    if (uri)
    {
      return uri
    }
  }

  return url
}

/* ───────────────────────── 渲染层挂载 ───────────────────────── */

/**
 * 翻译单个文本节点
 * @param {Node} node 文本节点
 */
function patchTextNode(node)
{
  const value = node.nodeValue

  if (!value || !CJK.test(value))
  {
    return
  }

  const result = translate(value)

  if (result === null)
  {
    missing.add(value.trim())

    return
  }

  if (result !== value)
  {
    node.nodeValue = result
  }
}

/**
 * 翻译元素属性与图片地址
 * @param {Element} el 元素
 */
function patchAttrs(el)
{
  if (!el || typeof el.getAttribute !== 'function')
  {
    return
  }

  ATTRS.forEach((name) =>
  {
    const value = el.getAttribute(name)

    if (!value || !CJK.test(value))
    {
      return
    }

    const result = translate(value)

    if (result !== null && result !== value)
    {
      el.setAttribute(name, result)
    }
  })

  /** uni-app 的 <image> 用 background-image 渲染，需要改写样式里的地址 */
  const bg = el.style && el.style.backgroundImage

  if (bg && bg.indexOf('.png') >= 0)
  {
    const next = bg.replace(/url\(["']?([^"')]+)["']?\)/g, (all, src) => 'url("' + enAsset(src) + '")')

    if (next !== bg)
    {
      el.style.backgroundImage = next
    }
  }

  if (el.tagName === 'IMG')
  {
    const src = el.getAttribute('src')

    if (src)
    {
      const next = enAsset(src)

      if (next !== src)
      {
        el.setAttribute('src', next)
      }
    }
  }
}

/**
 * 递归翻译子树
 * @param {Node} root 根节点
 */
function patchTree(root)
{
  if (!root)
  {
    return
  }

  if (root.nodeType === 3)
  {
    patchTextNode(root)

    return
  }

  if (root.nodeType !== 1 && root.nodeType !== 9)
  {
    return
  }

  if (root.nodeType === 1)
  {
    patchAttrs(root)
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null)

  let node = walker.nextNode()

  while (node)
  {
    if (node.nodeType === 3)
    {
      patchTextNode(node)
    }
    else if (node.nodeType === 1)
    {
      patchAttrs(node)
    }

    node = walker.nextNode()
  }
}

/**
 * 合并连续变更，一帧内统一刷新
 */
function flush()
{
  if (frame)
  {
    return
  }

  frame = window.requestAnimationFrame(() =>
  {
    frame = 0
    patchTree(document.body)

    const title = translate(document.title)

    if (typeof title === 'string' && title !== document.title)
    {
      document.title = title
    }
  })
}

/**
 * 接管画布文字与图片地址，覆盖牌桌里 Phaser 绘制的文字与按钮
 */
function hookCanvas()
{
  if (typeof CanvasRenderingContext2D !== 'undefined')
  {
    const proto = CanvasRenderingContext2D.prototype
    const methods = ['fillText', 'strokeText']

    methods.forEach((fn) =>
    {
      const origin = proto[fn]

      if (!origin || origin.__i18n)
      {
        return
      }

      const wrapped = function (text, x, y, maxWidth)
      {
        let out = text

        if (typeof text === 'string')
        {
          const result = translate(text)

          out = result === null ? text : result
        }

        return maxWidth === undefined
          ? origin.call(this, out, x, y)
          : origin.call(this, out, x, y, maxWidth)
      }

      wrapped.__i18n = true
      proto[fn] = wrapped
    })
  }

  if (typeof HTMLImageElement !== 'undefined')
  {
    const desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')

    if (desc && desc.set && !desc.set.__i18n)
    {
      const setter = function (value)
      {
        desc.set.call(this, enAsset(value))
      }

      setter.__i18n = true
      Object.defineProperty(HTMLImageElement.prototype, 'src',
      {
        configurable: true,
        enumerable: desc.enumerable,
        get: desc.get,
        set: setter
      })
    }
  }

  /** Phaser 也可能用 setAttribute 赋值 */
  if (typeof Element !== 'undefined')
  {
    const setAttr = Element.prototype.setAttribute

    if (setAttr && !setAttr.__i18n)
    {
      const wrapped = function (name, value)
      {
        if (name === 'src' && typeof value === 'string')
        {
          return setAttr.call(this, name, enAsset(value))
        }

        return setAttr.call(this, name, value)
      }

      wrapped.__i18n = true
      Element.prototype.setAttribute = wrapped
    }
  }
}

/**
 * 安装翻译层
 * @returns {void}
 */
export function install()
{
  if (installed || typeof window === 'undefined' || typeof document === 'undefined')
  {
    return
  }

  installed = true

  if (!enabled)
  {
    return
  }

  hookCanvas()
  patchTree(document.body)

  const observer = new MutationObserver((records) =>
  {
    for (let i = 0; i < records.length; i++)
    {
      const record = records[i]

      if (record.type === 'characterData')
      {
        patchTextNode(record.target)
      }
      else if (record.type === 'attributes')
      {
        patchAttrs(record.target)
      }
      else
      {
        record.addedNodes.forEach((node) => patchTree(node))
      }
    }

    flush()
  })

  observer.observe(document.body,
  {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRS.concat(['style', 'src'])
  })

  const title = translate(document.title)

  if (typeof title === 'string')
  {
    document.title = title
  }

  /** 调试入口：控制台里 __i18nMissing() 取漏翻清单 */
  window.__i18nMissing = missingList
}

/**
 * 取漏翻清单（控制台排查用）
 * @returns {Array<String>}
 */
export function missingList()
{
  return Array.from(missing)
}

export default { install, translate, missingList, isEn, enAsset }
