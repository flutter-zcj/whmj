/**
 * 联机后端地址解析（TapTap H5 包适配）
 *
 * 默认行为与线上完全一致：HTTP 与 WebSocket 都走当前页面同域的网关前缀。
 * H5 小游戏被打包上传到 TapTap 后，页面托管在 TapTap 域名下，同域前缀会连到
 * TapTap 而不是游戏服务端，此时可用以下任一方式指定真正的后端网关：
 *   1. 地址栏参数：?backend=https://your-gateway.example.com
 *   2. 页面内联脚本：window.__BACKEND_ORIGIN__ = 'https://your-gateway.example.com'
 *
 * 注意：必须是 HTTPS 网关，浏览器才会把 ws: 自动升级成 wss:；
 * 网关需要开放 /whmj-api、/whmj-ws/、/gd-ws/ 三个路径。
 */

/** 取后端 origin（去掉结尾斜杠），未配置返回空串 */
export function backendOrigin()
{
  if (typeof window === 'undefined') return ''

  const manual = window.__BACKEND_ORIGIN__
  if (typeof manual === 'string' && manual !== '') return manual.replace(/\/+$/, '')

  try
  {
    const query = new URLSearchParams(window.location.search).get('backend')
    if (query) return query.replace(/\/+$/, '')
  }
  catch (err)
  {
    // 个别 webview 未实现 URLSearchParams，忽略即可
  }

  return ''
}

/** HTTP 接口基址：默认走同域 /whmj-api */
export function httpBase(path)
{
  const origin = backendOrigin()
  return origin ? origin + path : path
}

/** WebSocket 地址：配置了后端就按后端协议切换 ws/wss，否则同域 */
export function wsAddress(prefix)
{
  const origin = backendOrigin()
  if (origin)
  {
    const proto = origin.indexOf('https:') === 0 ? 'wss:' : 'ws:'
    return proto + '//' + origin.replace(/^https?:\/\//, '') + prefix
  }

  // 小程序 / App 端没有 window.location，退回本地调试地址
  if (typeof window === 'undefined' || !window.location || !window.location.host)
  {
    return 'ws://127.0.0.1:9102/'
  }

  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return proto + '//' + window.location.host + prefix
}
