/**
 * TapTap 小游戏登录适配
 *
 * 小游戏运行在 TapTap App 内，全局有 tap 对象；普通浏览器没有。
 * 这里把 tap.login() 的回调式 API 包成 Promise，并负责把 code 交给
 * 服务端换 openid、落地与账密登录一致的本地令牌与用户信息。
 *
 * 未登录环境（普通浏览器 / App）不受影响，仍走原来的账号密码与游客试玩。
 */

import { httpBase } from './backend.js'
import { setToken, setUser, setCredential } from './whmj/http.js'

/** 服务端的 TapTap 登录接口路径 */
const TAPTAP_LOGIN_PATH = '/whmj-api/taptap/login'

/**
 * 是否运行在 TapTap 小游戏环境
 * @returns {Boolean} 是否小游戏环境
 */
export function isTapTapEnv()
{
  if (typeof window === 'undefined')
  {
    return false
  }

  return !!(window.tap && typeof window.tap.login === 'function')
}

/**
 * 调用 tap.login() 拿一次性 code
 * @returns {Promise<String>} 登录凭证
 */
export function tapLoginCode()
{
  return new Promise((resolve, reject) =>
  {
    if (!isTapTapEnv())
    {
      reject(new Error('当前不是 TapTap 小游戏环境'))
      return
    }

    window.tap.login(
    {
      timeout: 10000,
      success: (res) =>
      {
        if (res && res.code)
        {
          resolve(res.code)
          return
        }

        reject(new Error((res && res.errMsg) || 'TapTap 登录失败，请稍后重试'))
      },
      fail: (err) =>
      {
        reject(new Error((err && err.errMsg) || 'TapTap 登录失败，请稍后重试'))
      }
    })
  })
}

/**
 * 检查 TapTap 登录态，过期则重新登录
 * @returns {Promise<Boolean>} 登录态是否有效
 */
export function tapCheckSession()
{
  return new Promise((resolve) =>
  {
    if (!isTapTapEnv() || typeof window.tap.checkSession !== 'function')
    {
      resolve(false)
      return
    }

    window.tap.checkSession(
    {
      success: () => resolve(true),
      fail: () => resolve(false)
    })
  })
}

/**
 * 让服务端用 code 换 openid 并建立会话
 * @param {String} code tap.login() 返回的凭证
 * @returns {Promise<Object>} { token, profile, credential, compliance }
 */
export function exchangeTapTapCode(code)
{
  return new Promise((resolve, reject) =>
  {
    uni.request(
    {
      url: httpBase(TAPTAP_LOGIN_PATH),
      method: 'POST',
      data: { code },
      header: { 'Content-Type': 'application/json' },
      success: (res) =>
      {
        const body = res.data || {}

        if (res.statusCode === 200 && (body.code === 200 || body.code === 0))
        {
          resolve(body.data || {})
          return
        }

        const err = new Error(body.msg || `HTTP ${res.statusCode}`)

        err.code = body.code || res.statusCode
        err.compliance = body.data && body.data.compliance
        reject(err)
      },
      fail: () =>
      {
        const err = new Error('网络异常，请稍后重试')

        err.code = 0
        reject(err)
      }
    })
  })
}

/**
 * 完成一次 TapTap 登录：拿 code → 服务端换 openid → 落地登录态
 * @returns {Promise<Object>} 归一化用户信息与合规状态 { user, compliance }
 */
export async function tapSignIn()
{
  const code = await tapLoginCode()
  const data = await exchangeTapTapCode(code)
  const profile = data.profile || {}
  const credential = data.credential || {}
  const user =
  {
    uid: profile.id || 0,
    nick: profile.nick || profile.userName || 'TapTap玩家',
    avatar: profile.avatar || '',
    score: profile.score || 0,
    token: data.token || ''
  }

  setToken(user.token)
  setUser(user)
  setCredential(credential.userName || '', credential.password || '')

  return { user, compliance: data.compliance || { adult: true } }
}
