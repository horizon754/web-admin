<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/userStore'

const router = useRouter()
const userStore = useUserStore()

// ─── 表单数据 ───
const registerForm = reactive({
  username: '',
  nickname: '',
  password: '',
  confirmPassword: '',
  role: 'student' as 'student' | 'teacher' | 'admin'
})

const loading = ref(false)

// ─── 角色选项 ───
const roleOptions = [
  { value: 'student', label: '学生' },
  { value: 'teacher', label: '教师' },
  { value: 'admin', label: '管理员' }
]

// ─── 表单校验 ───
function validateForm(): boolean {
  if (!registerForm.username) {
    ElMessage.warning('请输入账号')
    return false
  }
  if (!registerForm.nickname) {
    ElMessage.warning('请输入昵称')
    return false
  }
  if (!registerForm.password) {
    ElMessage.warning('请输入密码')
    return false
  }
  if (registerForm.password.length < 6) {
    ElMessage.warning('密码至少 6 位')
    return false
  }
  if (!registerForm.confirmPassword) {
    ElMessage.warning('请确认密码')
    return false
  }
  if (registerForm.password !== registerForm.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return false
  }
  return true
}

// ─── 注册 ───
async function handleRegister() {
  if (!validateForm()) return

  loading.value = true
  try {
    await userStore.register({
      username: registerForm.username,
      nickname: registerForm.nickname,
      password: registerForm.password,
      role: registerForm.role
    })
    ElMessage.success('注册成功，请登录')
    router.push('/login')
  } catch {
    ElMessage.error('注册失败')
  } finally {
    loading.value = false
  }
}

// ─── 核心能力列表（保持和 LoginView 一致） ───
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
  <div class="register-page">
    <!-- 左侧：品牌展示区 -->
    <div class="register-banner">
      <div class="banner-content">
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

    <!-- 右侧：注册卡片 -->
    <div class="register-card-wrapper">
      <div class="register-card">
        <div class="card-header">
          <h2 class="welcome-title">创建账号</h2>
          <p class="welcome-desc">填写信息注册新账号</p>
        </div>

        <el-form
          :model="registerForm"
          class="register-form"
          @keyup.enter="handleRegister"
        >
          <el-form-item>
            <el-input
              v-model="registerForm.username"
              placeholder="请输入账号"
              :prefix-icon="User"
              size="large"
            />
          </el-form-item>

          <el-form-item>
            <el-input
              v-model="registerForm.nickname"
              placeholder="请输入昵称"
              size="large"
            />
          </el-form-item>

          <el-form-item>
            <el-select
              v-model="registerForm.role"
              placeholder="选择角色"
              size="large"
              style="width: 100%"
            >
              <el-option
                v-for="opt in roleOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-input
              v-model="registerForm.password"
              type="password"
              placeholder="请输入密码（至少 6 位）"
              :prefix-icon="Lock"
              size="large"
              show-password
            />
          </el-form-item>

          <el-form-item>
            <el-input
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              :prefix-icon="Lock"
              size="large"
              show-password
            />
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              class="register-btn"
              @click="handleRegister"
            >
              {{ loading ? '注册中...' : '注 册' }}
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.register-page {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* ═══════ 左侧品牌区 ──── 和 LoginView 保持一致 ═══════ */
.register-banner {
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

/* ═══════ 右侧注册卡片 ═══════ */
.register-card-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
}

.register-card {
  width: 420px;
  background: #fff;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-header {
  margin-bottom: 28px;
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

.register-form {
  margin-bottom: 0;
}

.register-form :deep(.el-input__wrapper) {
  border-radius: 8px;
}

.register-btn {
  width: 100%;
  border-radius: 8px;
  font-size: 16px;
  height: 44px;
}
</style>
