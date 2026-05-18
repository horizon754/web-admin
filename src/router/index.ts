import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      // 登录页（不包含侧边栏布局）
      path: '/login',
      name: 'Login',
      meta: { title: '登录' },
      component: () => import('@/views/LoginView.vue')
    },
    {
      // 注册页（不包含侧边栏布局）
      path: '/register',
      name: 'Register',
      meta: { title: '创建账号' },
      component: () => import('@/views/RegisterView.vue')
    },
    {
      // 所有后台页面共用 AdminLayout 布局
      path: '/',
      component: () => import('@/layouts/AdminLayout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          meta: { title: '数据看板' },
          component: () => import('@/views/DashboardView.vue')
        },
        {
          path: 'courses',
          name: 'CourseManage',
          meta: { title: '课程管理' },
          component: () => import('@/views/CourseManageView.vue')
        },
        {
          path: 'knowledge',
          name: 'KnowledgeBase',
          meta: { title: '知识库管理' },
          component: () => import('@/views/KnowledgeBaseView.vue')
        },
        {
          path: 'onboarding',
          name: 'OnboardingSurvey',
          meta: { title: '引导问卷配置' },
          component: () => import('@/views/OnboardingSurveyView.vue')
        },
        {
          path: 'review',
          name: 'ResourceReview',
          meta: { title: '资源审核' },
          component: () => import('@/views/ResourceReviewView.vue')
        },
        {
          path: 'students',
          name: 'StudentProfile',
          meta: { title: '学生画像' },
          component: () => import('@/views/StudentProfileView.vue')
        },
        {
          path: 'agents',
          name: 'AgentMonitor',
          meta: { title: '智能体监控' },
          component: () => import('@/views/AgentMonitorView.vue')
        }
      ]
    }
  ]
})

// ─── 路由守卫：未登录时跳转 /login ───
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('access_token')

  // 登录页和注册页不需要登录
  if (to.path === '/login' || to.path === '/register') {
    if (token) {
      next('/dashboard')
    } else {
      next()
    }
  } else {
    // 访问后台页面 → 需要 token
    if (token) {
      next()
    } else {
      next('/login')
    }
  }
})

export default router
