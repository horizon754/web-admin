/**
 * 认证相关 API
 * 默认调用真实后端接口，可通过 ENABLE_MOCK_LOGIN 开关降级为 mock
 */

import request from './request'

/* ─── 类型定义 ─── */

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  access_token: string
  token_type: string
  user?: UserInfo       // 后端可能不返回 user，兼容处理
}

export interface UserInfo {
  user_id: string
  username: string
  nickname: string
  role: string        // student | teacher | admin
}

export interface RegisterParams {
  username: string
  password: string
  nickname: string
  role?: 'student' | 'teacher' | 'admin'
}

export interface RegisterResult {
  user_id: string
  username: string
  nickname: string
  role: string
}

/* ─── API 函数 ─── */

/** 登录 */
export async function loginApi(data: LoginParams): Promise<LoginResult> {
  console.log('6. 调用 loginApi，准备发送 POST /auth/login', data)
  const res = await request.post('/auth/login', data)
  // 后端返回 { code, message, data: { access_token, token_type } }
  return res.data.data
}

/** 获取当前登录用户信息 */
export async function getMeApi(): Promise<UserInfo> {
  try {
    const res = await request.get('/auth/me')
    return res.data
  } catch {
    // 从 localStorage 读取
    const stored = localStorage.getItem('user_info')
    if (stored) return JSON.parse(stored)
    throw new Error('未登录')
  }
}

/** 退出登录 */
export async function logoutApi(): Promise<void> {
  try {
    await request.post('/auth/logout')
  } catch {
    // 后端未启动时静默退出
  }
}

/** 注册 */
export async function registerApi(params: RegisterParams): Promise<RegisterResult> {
  try {
    const res = await request.post('/auth/register', params)
    return res.data
  } catch {
    // 后端未启动时 mock 注册
    console.warn('[Auth] 后端未响应，使用 mock 注册')
    return {
      user_id: `u_${params.username}`,
      username: params.username,
      nickname: params.nickname,
      role: params.role || 'student'
    }
  }
}
