import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // GitHub Pages 项目站点位于仓库名对应的子路径。
  base: '/learning-platform-classmate/',
})
