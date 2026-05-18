<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Menu as IconMenu,
  Odometer,
  Reading,
  Collection,
  Edit,
  Tickets,
  User,
  Monitor
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/userStore'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 侧边栏是否折叠
const isCollapsed = ref(false)

// 切换侧边栏
function toggleSidebar() {
  isCollapsed.value = !isCollapsed.value
}

// 菜单项定义
const menuItems = [
  { index: '/dashboard', icon: Odometer, title: '数据看板' },
  { index: '/courses', icon: Reading, title: '课程管理' },
  { index: '/knowledge', icon: Collection, title: '知识库管理' },
  { index: '/onboarding', icon: Edit, title: '引导问卷配置' },
  { index: '/review', icon: Tickets, title: '资源审核' },
  { index: '/students', icon: User, title: '学生画像' },
  { index: '/agents', icon: Monitor, title: '智能体监控' }
]

// 点击菜单跳转
function navigate(path: string) {
  router.push(path)
}

// ─── 退出登录 ───
async function handleLogout() {
  try {
    await ElMessageBox.confirm('确认退出登录？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'info'
    })
  } catch {
    return // 用户取消
  }

  await userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/login')
}

// el-dropdown command 事件处理
function handleCommand(command: string) {
  if (command === 'logout') {
    handleLogout()
  }
}
</script>

<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapsed ? '64px' : '220px'" class="layout-aside">
      <div class="logo">
        <span v-if="!isCollapsed">智能学习管理系统</span>
        <span v-else>学习</span>
      </div>

      <el-menu
        :default-active="route.path"
        :collapse="isCollapsed"
        :router="false"
        background-color="#001529"
        text-color="#fff"
        active-text-color="#409eff"
      >
        <el-menu-item
          v-for="item in menuItems"
          :key="item.index"
          :index="item.index"
          @click="navigate(item.index)"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <template #title>{{ item.title }}</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- 右侧内容区 -->
    <el-container class="layout-main">
      <!-- 顶部栏 -->
      <el-header class="layout-header">
        <div class="header-left">
          <el-button text @click="toggleSidebar" style="color: #fff; font-size: 20px;">
            <el-icon><IconMenu /></el-icon>
          </el-button>
          <span class="page-title">{{ route.meta?.title || '' }}</span>
        </div>
        <div class="header-right">
          <el-dropdown trigger="click" @command="handleCommand">
            <span class="user-info">
              <el-avatar :size="32" icon="User" />
              <span class="username">{{ userStore.userInfo?.nickname || '管理员' }}</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 主体内容 -->
      <el-main class="layout-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.layout-container {
  height: 100vh;
}

.layout-aside {
  background-color: #001529;
  transition: width 0.3s;
  overflow: hidden;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  white-space: nowrap;
}

.layout-main {
  display: flex;
  flex-direction: column;
}

.layout-header {
  background-color: #001529;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-title {
  color: #fff;
  font-size: 16px;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #fff;
  cursor: pointer;
}

.username {
  font-size: 14px;
}

.layout-content {
  background-color: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}
</style>
