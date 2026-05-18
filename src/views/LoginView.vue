<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/userStore'
import type { LoginParams } from '@/api/auth'

const router = useRouter()
const userStore = useUserStore()

// ─── 表单数据 ───
const loginForm = reactive<LoginParams>({
  username: '',
  password: ''
})

const rememberMe = ref(false)
const loading = ref(false)

// ─── 登录 ───
async function handleLogin() {
  console.log('1. 点击了登录按钮')

  if (!loginForm.username || !loginForm.password) {
    ElMessage.warning('请输入账号和密码')
    return
  }

  console.log('2. 表单校验通过，准备调用 userStore.login')

  loading.value = true
  try {
    console.log('3. 开始调用 userStore.login')
    await userStore.login(loginForm)
    ElMessage.success('登录成功')
    router.push('/dashboard')
  } catch {
    ElMessage.error('登录失败，请检查账号密码')
  } finally {
    loading.value = false
  }
}

// ─── 核心能力列表 ───
const capabilities = [
  { icon: '💬', label: '对话式学习画像' },
  { icon: '🤖', label: '多智能体资源生成' },
  { icon: '📚', label: 'RAG 课程知识库' },
  { icon: '🎯', label: '个性化学习路径' },
  { icon: '📊', label: '学习效果评估' },
  { icon: '🛡️', label: '资源审核与防幻觉' }
]
</script>

<template>
  <div class="login-page">
    <!-- 左侧：品牌展示区 -->
    <div class="login-banner">
      <div class="banner-content">
        <!-- 装饰图形 -->
        <div class="deco-circle deco-1" />
        <div class="deco-circle deco-2" />
        <div class="deco-dots" />

        <div class="brand-section">
          <h1 class="brand-title">智学工坊</h1>
          <p class="brand-en">EduForge-AI</p>
          <p class="brand-desc">基于大模型的个性化资源生成与学习多智能体系统</p>
          <p class="brand-role">教师 / 管理员 Web 管理端</p>
        </div>

        <div class="capabilities-section">
          <p class="capabilities-title">核心能力</p>
          <div class="capabilities-list">
            <div v-for="item in capabilities" :key="item.label" class="capability-item">
              <span class="cap-icon">{{ item.icon }}</span>
              <span class="cap-label">{{ item.label }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧：登录卡片 -->
    <div class="login-card-wrapper">
      <div class="login-card">
        <div class="card-header">
          <h2 class="welcome-title">欢迎登录</h2>
          <p class="welcome-desc">请使用您的教师或管理员账号登录</p>
        </div>

        <el-form
          :model="loginForm"
          class="login-form"
          @keyup.enter="handleLogin"
        >
          <el-form-item>
            <el-input
              v-model="loginForm.username"
              placeholder="请输入账号"
              :prefix-icon="User"
              size="large"
            />
          </el-form-item>

          <el-form-item>
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              size="large"
              show-password
            />
          </el-form-item>

          <el-form-item>
            <el-checkbox v-model="rememberMe">记住我</el-checkbox>
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              class="login-btn"
              @click="handleLogin"
            >
              {{ loading ? '登录中...' : '登 录' }}
            </el-button>
          </el-form-item>
        </el-form>

        <div class="test-account">
          <p class="test-label">测试账号</p>
          <p class="test-info">账号：xiaoming / 111111</p>
        </div>

        <p class="register-hint">教师/管理员账号由系统初始化创建，不开放自行注册。</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* ═══════ 左侧品牌区 ═══════ */
.login-banner {
  flex: 0 0 55%;
  background: linear-gradient(135deg, #001529 0%, #002a52 50%, #003d73 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.banner-content {
  position: relative;
  z-index: 1;
  padding: 60px;
  max-width: 520px;
}

/* 装饰图形 */
.deco-circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.06;
}

.deco-1 {
  width: 400px;
  height: 400px;
  background: #409eff;
  top: -120px;
  right: -100px;
}

.deco-2 {
  width: 300px;
  height: 300px;
  background: #409eff;
  bottom: -80px;
  left: -60px;
}

.deco-dots {
  position: absolute;
  top: 40px;
  right: 40px;
  width: 120px;
  height: 120px;
  background-image: radial-gradient(circle, rgba(64,158,255,0.15) 2px, transparent 2px);
  background-size: 16px 16px;
}

/* 品牌标题 */
.brand-title {
  font-size: 38px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 4px;
  letter-spacing: 4px;
}

.brand-en {
  font-size: 20px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 24px;
  letter-spacing: 2px;
  font-weight: 300;
}

.brand-desc {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.7;
  margin: 0 0 8px;
}

.brand-role {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0 0 40px;
}

/* 核心能力 */
.capabilities-title {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 16px;
  letter-spacing: 1px;
}

.capabilities-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.capability-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  transition: background 0.3s;
}

.capability-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.cap-icon {
  font-size: 18px;
  line-height: 1;
}

.cap-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

/* ═══════ 右侧登录卡片 ═══════ */
.login-card-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
}

.login-card {
  width: 400px;
  background: #fff;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-header {
  margin-bottom: 32px;
  text-align: center;
}

.welcome-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px;
}

.welcome-desc {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 表单 */
.login-form {
  margin-bottom: 20px;
}

.login-form :deep(.el-input__wrapper) {
  border-radius: 8px;
}

.login-btn {
  width: 100%;
  border-radius: 8px;
  font-size: 16px;
  height: 44px;
}

/* 测试账号提示 */
.test-account {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 12px 16px;
}

.test-label {
  font-size: 12px;
  color: #909399;
  margin: 0 0 6px;
}

.test-info {
  font-size: 13px;
  color: #606266;
  margin: 2px 0;
  font-family: 'Courier New', monospace;
}

.register-hint {
  margin: 16px 0 0;
  font-size: 12px;
  color: #c0c4cc;
  text-align: center;
}
</style>
