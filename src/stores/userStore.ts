/**
 * 用户状态管理
 *
 * 使用方式：
 *   import { useUserStore } from '@/stores/userStore'
 *   const userStore = useUserStore()
 *   await userStore.login({ username: 'teacher001', password: '123456' })
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { loginApi, getMeApi, logoutApi, registerApi } from '@/api/auth'
import type { LoginParams, UserInfo, RegisterParams, RegisterResult } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  // ─── 状态 ───
  const token = ref(localStorage.getItem('access_token') || '')
  const userInfo = ref<UserInfo | null>(_loadUserInfo())

  // ─── 从 localStorage 恢复用户信息 ───
  function _loadUserInfo(): UserInfo | null {
    try {
      const raw = localStorage.getItem('user_info')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }

  // ─── 保存到 localStorage ───
  function _saveToLocal() {
    if (token.value) localStorage.setItem('access_token', token.value)
    if (userInfo.value) localStorage.setItem('user_info', JSON.stringify(userInfo.value))
  }

  // ─── 计算属性：是否已登录 ───
  function isLoggedIn(): boolean {
    return !!token.value
  }

  // ─── 登录 ───
  async function login(params: LoginParams) {
    console.log('4. 进入 userStore.login', params)
    console.log('5. 准备调用 loginApi')
    const result = await loginApi(params)

    token.value = result.access_token

    // 后端可能不返回 user 字段，兼容处理
    userInfo.value = result.user || {
      user_id: 'current_user',
      username: params.username,
      nickname: params.username,
      role: 'teacher'
    }

    _saveToLocal()
  }

  // ─── 注册（注册成功后不自动登录） ───
  async function register(params: RegisterParams): Promise<RegisterResult> {
    return registerApi(params)
  }

  // ─── 刷新用户信息 ───
  async function fetchUserInfo() {
    try {
      const info = await getMeApi()
      userInfo.value = info
      localStorage.setItem('user_info', JSON.stringify(info))
    } catch {
      // 静默失败
    }
  }

  // ─── 退出登录 ───
  async function logout() {
    try {
      await logoutApi()
    } finally {
      token.value = ''
      userInfo.value = null
      localStorage.removeItem('access_token')
      localStorage.removeItem('user_info')
    }
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    login,
    register,
    fetchUserInfo,
    logout
  }
})
