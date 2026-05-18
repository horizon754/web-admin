import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(createPinia())   // 全局状态管理
app.use(ElementPlus)     // Element Plus UI 库
app.use(router)          // 路由
app.mount('#app')
