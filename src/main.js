import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import App from './App.vue'
import './style.css'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/assignment4' },
    { path: '/assignment3', component: () => import('./views/LearningPage.vue') },
    { path: '/assignment4', component: () => import('./views/AttendancePage.vue') },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

createApp(App).use(router).use(ElementPlus, { locale: zhCn }).mount('#app')
