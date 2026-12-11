<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Bell, ChatDotRound, Reading, School, Search, UserFilled } from '@element-plus/icons-vue'

const base = import.meta.env.BASE_URL
const banners = [
  { title: '前端进阶训练营 2026', desc: '从工程化到性能优化，全面实战', bg: 'linear-gradient(135deg, #409EFF, #67C23A)' },
  { title: 'AI Coding 实战季', desc: '掌握 LLM 辅助开发，提升 10 倍效率', bg: 'linear-gradient(135deg, #9C27B0, #E91E63)' },
  { title: '全栈进阶计划', desc: '前端 + Node + 云原生，一站式成长', bg: 'linear-gradient(135deg, #FF9800, #FF5722)' },
]
const courses = [
  { id: 1, title: 'Vue3 组件库设计与实现', category: '前端', key: 'frontend', teacher: '李伟', lessons: 24, price: 299, cover: 'linear-gradient(135deg, #409EFF, #66b1ff)', tag: 'primary' },
  { id: 2, title: 'React 18 并发渲染原理', category: '前端', key: 'frontend', teacher: '王芳', lessons: 18, price: 199, cover: 'linear-gradient(135deg, #67C23A, #95d475)', tag: 'success' },
  { id: 3, title: 'AI 辅助编程实战营', category: 'AI Coding', key: 'ai', teacher: '张磊', lessons: 16, price: 399, cover: 'linear-gradient(135deg, #9C27B0, #b647c9)', tag: 'warning' },
  { id: 4, title: 'TypeScript 类型体操进阶', category: '前端', key: 'frontend', teacher: '陈静', lessons: 20, price: 249, cover: 'linear-gradient(135deg, #E6A23C, #f0c050)', tag: 'primary' },
  { id: 5, title: 'Prompt 工程与 LLM 应用开发', category: 'AI Coding', key: 'ai', teacher: '赵强', lessons: 14, price: 349, cover: 'linear-gradient(135deg, #F56C6C, #f89898)', tag: 'danger' },
  { id: 6, title: 'Vite 构建工具深度剖析', category: '前端', key: 'frontend', teacher: '刘洋', lessons: 12, price: 159, cover: 'linear-gradient(135deg, #909399, #b1b3b8)', tag: 'info' },
]
const sampleRecords = [
  { course: 'Vue3 组件库设计与实现', chapter: '第 8 章：表单组件封装', progress: 65 },
  { course: 'React 18 并发渲染原理', chapter: '第 5 章：Suspense 与并发模式', progress: 42 },
  { course: 'AI 辅助编程实战营', chapter: '第 11 章：AI 代码评审', progress: 100 },
  { course: 'TypeScript 类型体操进阶', chapter: '第 2 章：条件类型', progress: 18 },
]
const faq = [
  { q: '如何申请课程退款？', a: '购买课程 7 天内且学习进度不超过 30%，可在「我的订单」页面申请全额退款，款项将在 3 个工作日内原路退回。' },
  { q: '课程证书如何获取？', a: '完成课程全部章节学习并通过期末测验（≥60 分），系统将自动生成电子证书，可在「个人中心-我的证书」下载。' },
  { q: '课程有效期是多久？', a: '购买后永久有效，可随时回看复习。配套的直播答疑服务自购买之日起 12 个月内有效。' },
]
const search = ref('')
const keyword = ref('')
const selectedTab = ref('all')
const activeFaq = ref('0')
const feedbackVisible = ref(false)
const feedbackForm = ref()
const feedback = reactive({ name: '', email: '', type: '', content: '' })
const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }, { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }],
  type: [{ required: true, message: '请选择反馈类型', trigger: 'change' }],
  content: [{ required: true, message: '请填写详细描述', trigger: 'blur' }],
}

function readRecords() {
  try { return JSON.parse(localStorage.getItem('zx-classmate-learning-records')) || sampleRecords }
  catch { return sampleRecords }
}
const records = ref(readRecords())
const filtered = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return courses.filter(course => (selectedTab.value === 'all' || course.key === selectedTab.value)
    && (!query || [course.title, course.category, course.teacher].some(text => text.toLowerCase().includes(query))))
})
function doSearch() {
  keyword.value = search.value
  document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function learn(course) {
  if (!records.value.some(item => item.course === course.title)) {
    records.value.push({ course: course.title, chapter: '第 1 章：课程介绍', progress: 0 })
    localStorage.setItem('zx-classmate-learning-records', JSON.stringify(records.value))
  }
  ElMessage.success(`已加入学习：${course.title}`)
}
function continueLearning(row) {
  ElMessage.info(`继续学习：${row.course} · ${row.chapter}`)
}
function sendFeedback() {
  feedbackForm.value?.validate(valid => {
    if (!valid) return
    localStorage.setItem('zx-classmate-feedback', JSON.stringify({ ...feedback, date: new Date().toISOString() }))
    ElMessage.success('反馈已记录，感谢您的建议！')
    feedbackVisible.value = false
    feedbackForm.value?.resetFields()
  })
}
function showMenu(command) { ElMessage.info({ profile: '个人信息', courses: '已购课程', logout: '已退出登录' }[command]) }
</script>

<template>
  <div class="learning-platform">
    <header class="navbar">
      <div class="navbar-left">
        <div class="logo"><el-icon :size="28" color="#409EFF"><School /></el-icon><span class="logo-text">智学云课堂</span></div>
        <div class="search-box">
          <el-input v-model="search" size="large" placeholder="搜索课程、讲师、分类…" clearable @keyup.enter="doSearch" @clear="doSearch">
            <template #prefix><el-icon><Search /></el-icon></template>
            <template #append><el-button type="primary" @click="doSearch">搜索</el-button></template>
          </el-input>
        </div>
      </div>
      <div class="navbar-right">
        <router-link class="attendance-link" to="/assignment4">课堂考勤</router-link>
        <el-badge :value="6" :max="99"><el-icon :size="22" class="bell"><Bell /></el-icon></el-badge>
        <el-dropdown trigger="click" @command="showMenu">
          <el-avatar :size="36" :src="`${base}avatar.png`" :icon="UserFilled" class="avatar" />
          <template #dropdown><el-dropdown-menu><el-dropdown-item command="profile">个人信息</el-dropdown-item><el-dropdown-item command="courses">已购课程</el-dropdown-item><el-dropdown-item command="logout" divided>退出登录</el-dropdown-item></el-dropdown-menu></template>
        </el-dropdown>
      </div>
    </header>

    <section class="banner">
      <el-carousel height="340px" trigger="click" :interval="4000" arrow="hover">
        <el-carousel-item v-for="item in banners" :key="item.title">
          <div class="banner-slide" :style="{ background: item.bg }"><div class="banner-text"><h2>{{ item.title }}</h2><p>{{ item.desc }}</p><el-button type="primary" round @click="doSearch">立即查看</el-button></div></div>
        </el-carousel-item>
      </el-carousel>
    </section>

    <main class="container">
      <section id="courses" class="block">
        <div class="block-header"><h3>精选课程</h3><span>跟随行业一线工程师学习</span></div>
        <el-tabs v-model="selectedTab" class="course-tabs"><el-tab-pane label="全部" name="all" /><el-tab-pane label="前端" name="frontend" /><el-tab-pane label="AI Coding" name="ai" /></el-tabs>
        <el-row v-if="filtered.length" :gutter="20" class="course-grid">
          <el-col v-for="course in filtered" :key="course.id" :xs="24" :sm="12" :md="8">
            <el-card shadow="hover" class="course-card" :body-style="{ padding: '0' }">
              <div class="course-cover" :style="{ background: course.cover }"><el-icon :size="40" color="#fff"><Reading /></el-icon></div>
              <div class="course-body"><el-tag :type="course.tag" effect="light" size="small">{{ course.category }}</el-tag><h4>{{ course.title }}</h4><p>讲师：{{ course.teacher }} · {{ course.lessons }}课时</p><div class="course-footer"><strong>¥ {{ course.price }}</strong><el-button type="primary" size="small" round @click="learn(course)">立即学习</el-button></div></div>
            </el-card>
          </el-col>
        </el-row>
        <el-empty v-else description="没有找到相关课程" />
      </section>

      <section class="block"><div class="block-header"><h3>我的学习记录</h3><span>坚持学习，持续进步</span></div>
        <el-table :data="records" stripe border>
          <el-table-column type="index" label="序号" width="70" align="center" />
          <el-table-column prop="course" label="课程名称" min-width="180" />
          <el-table-column prop="chapter" label="当前章节" min-width="160" />
          <el-table-column label="学习进度" width="220" align="center"><template #default="{ row }"><el-progress :percentage="row.progress" :color="row.progress === 100 ? '#67C23A' : row.progress >= 50 ? '#409EFF' : '#E6A23C'" :stroke-width="20" :text-inside="true" /></template></el-table-column>
          <el-table-column label="状态" width="120" align="center"><template #default="{ row }"><el-tag :type="row.progress === 100 ? 'success' : 'warning'" effect="plain">{{ row.progress === 100 ? '已完成' : '学习中' }}</el-tag></template></el-table-column>
          <el-table-column label="操作" width="120" align="center"><template #default="{ row }"><el-button type="primary" link @click="continueLearning(row)">继续学习</el-button></template></el-table-column>
        </el-table>
      </section>

      <section class="block"><div class="block-header"><h3>帮助中心</h3><span>常见问题解答</span></div>
        <el-collapse v-model="activeFaq" accordion><el-collapse-item v-for="(item, index) in faq" :key="item.q" :title="item.q" :name="String(index)"><p class="faq-answer">{{ item.a }}</p></el-collapse-item></el-collapse>
      </section>
    </main>
    <footer class="footer"><div class="footer-inner"><span>© 2026 智学云课堂 · 仅用于教学示范</span><el-button type="primary" @click="feedbackVisible = true"><el-icon style="margin-right: 6px"><ChatDotRound /></el-icon>意见反馈</el-button></div></footer>
    <el-dialog v-model="feedbackVisible" title="意见反馈" width="520px" :close-on-click-modal="false" class="feedback-dialog">
      <el-form ref="feedbackForm" :model="feedback" :rules="rules" label-width="80px">
        <el-form-item label="姓名" prop="name"><el-input v-model="feedback.name" placeholder="请输入您的姓名" clearable /></el-form-item>
        <el-form-item label="邮箱" prop="email"><el-input v-model="feedback.email" placeholder="请输入邮箱" clearable /></el-form-item>
        <el-form-item label="反馈类型" prop="type"><el-select v-model="feedback.type" placeholder="请选择" style="width: 100%"><el-option label="功能建议" value="feature" /><el-option label="Bug 报告" value="bug" /><el-option label="内容纠错" value="content" /><el-option label="其他" value="other" /></el-select></el-form-item>
        <el-form-item label="详细描述" prop="content"><el-input v-model="feedback.content" type="textarea" :rows="4" placeholder="请描述您的建议或遇到的问题…" maxlength="300" show-word-limit /></el-form-item>
      </el-form>
      <template #footer><el-button @click="feedbackVisible = false">取消</el-button><el-button type="primary" @click="sendFeedback">提交反馈</el-button></template>
    </el-dialog>
  </div>
</template>

