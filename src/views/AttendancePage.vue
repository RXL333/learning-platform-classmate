<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Calendar, Check, Download, Plus, Search, Upload, User } from '@element-plus/icons-vue'
import * as XLSX from 'xlsx'

const storageKey = 'zx-classmate-attendance-v1'
const sampleStudents = [
  ['20250101', '许安宁', '数字媒体 1 班'], ['20250102', '林一帆', '数字媒体 1 班'],
  ['20250103', '沈佳禾', '数字媒体 1 班'], ['20250104', '周明朗', '数字媒体 1 班'],
  ['20250105', '叶青禾', '数字媒体 1 班'], ['20250106', '陈以航', '数字媒体 1 班'],
  ['20250107', '江雨晴', '数字媒体 1 班'], ['20250108', '徐书言', '数字媒体 1 班'],
  ['20250201', '罗嘉乐', '数字媒体 2 班'], ['20250202', '宋知遥', '数字媒体 2 班'],
  ['20250203', '方思齐', '数字媒体 2 班'], ['20250204', '陆予安', '数字媒体 2 班'],
].map(([id, name, className]) => ({ id, name, className }))
function loadData() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    return data && Array.isArray(data.students) && Array.isArray(data.sessions) ? data : { students: sampleStudents, sessions: [] }
  } catch { return { students: sampleStudents, sessions: [] } }
}
const data = reactive(loadData())
watch(data, () => localStorage.setItem(storageKey, JSON.stringify(data)), { deep: true })
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const className = ref(data.students[0]?.className || '')
const selectedDate = ref(today())
const period = ref('第 1-2 节')
const query = ref('')
const statusFilter = ref('全部状态')
const activeTab = ref('attendance')
const selectedSession = ref('')
const addDialog = ref(false)
const importDialog = ref(false)
const importRows = ref([])
const inputRef = ref()
const student = reactive({ id: '', name: '', className: '' })
const studentForm = ref()
const formRules = {
  id: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  className: [{ required: true, message: '请输入班级', trigger: 'blur' }],
}
const statuses = ['出勤', '迟到', '请假', '缺勤']
const classes = computed(() => [...new Set(data.students.map(item => item.className))].sort())
const roster = computed(() => data.students.filter(item => !className.value || item.className === className.value))
const currentSession = computed(() => data.sessions.find(item => item.date === selectedDate.value && item.period === period.value && item.className === className.value))
const attendanceRows = computed(() => currentSession.value?.rows || roster.value.map(item => ({ ...item, status: '未点名' })))
const visibleAttendance = computed(() => {
  const text = query.value.trim().toLowerCase()
  return attendanceRows.value.filter(item => {
    const matchesText = !text || `${item.id} ${item.name}`.toLowerCase().includes(text)
    const matchesStatus = statusFilter.value === '全部状态' || item.status === statusFilter.value
    return matchesText && matchesStatus
  })
})
const visibleStudents = computed(() => {
  const text = query.value.trim().toLowerCase()
  return data.students.filter(item => (!className.value || item.className === className.value) && (!text || `${item.id} ${item.name}`.toLowerCase().includes(text)))
})
const counts = computed(() => Object.fromEntries(['总人数', '出勤', '迟到', '请假', '缺勤', '未点名'].map(name => [name, name === '总人数' ? attendanceRows.value.length : attendanceRows.value.filter(row => row.status === name).length])))
const markedCount = computed(() => counts.value['总人数'] - counts.value['未点名'])
const markedPercent = computed(() => counts.value['总人数'] ? Math.round(markedCount.value / counts.value['总人数'] * 100) : 0)
const validImportRows = computed(() => importRows.value.filter(item => !item.error))
const history = computed(() => [...data.sessions].sort((a, b) => b.date.localeCompare(a.date) || b.period.localeCompare(a.period)))
function ensureSession() {
  if (currentSession.value) return currentSession.value
  if (!className.value || !selectedDate.value || !roster.value.length) { ElMessage.warning('请先选择有学生的班级和考勤日期'); return null }
  const session = { id: `${selectedDate.value}|${className.value}|${period.value}`, date: selectedDate.value, className: className.value, period: period.value, rows: roster.value.map(item => ({ ...item, status: '未点名' })) }
  data.sessions.push(session)
  return currentSession.value
}
function startSession() {
  if (currentSession.value) { ElMessage.info('该课次已开始考勤'); return }
  if (ensureSession()) ElMessage.success('已开始本次考勤')
}
function mark(id, status) {
  const session = ensureSession()
  const row = session?.rows.find(item => item.id === id)
  if (row) row.status = status
}
function markRemaining() {
  const session = ensureSession()
  if (!session) return
  session.rows.forEach(item => { if (item.status === '未点名') item.status = '出勤' })
  ElMessage.success('未点名学生已标记为出勤')
}
function chooseHistory(id) {
  const session = data.sessions.find(item => item.id === id)
  if (!session) return
  className.value = session.className; selectedDate.value = session.date; period.value = session.period; activeTab.value = 'attendance'
}
function showAdd() { Object.assign(student, { id: '', name: '', className: className.value }); addDialog.value = true }
function addStudent() {
  studentForm.value?.validate(valid => {
    if (!valid) return
    const id = student.id.trim(), name = student.name.trim(), newClass = student.className.trim()
    if (!id || !name || !newClass) { ElMessage.warning('请填写完整学生信息'); return }
    if (data.students.some(item => item.id === id)) { ElMessage.warning('该学号已存在'); return }
    data.students.push({ id, name, className: newClass })
    className.value = newClass; addDialog.value = false; ElMessage.success('学生已添加')
  })
}
function removeStudent(row) {
  ElMessageBox.confirm(`确定从学生名单中移除 ${row.name}？已有考勤记录会保留。`, '移除学生', { type: 'warning', confirmButtonText: '移除', cancelButtonText: '取消' })
    .then(() => { data.students.splice(data.students.findIndex(item => item.id === row.id), 1); ElMessage.success('已移除') }).catch(() => {})
}
function parseCsv(text) {
  const rows = []; let row = []; let cell = ''; let quoted = false
  text = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++ }
    else if (c === '"') quoted = !quoted
    else if (c === ',' && !quoted) { row.push(cell); cell = '' }
    else if ((c === '\n' || c === '\r') && !quoted) { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = '' }
    else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  return rows
}
async function pickFile(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  try {
    let rows
    if (/\.csv$/i.test(file.name)) {
      const bytes = await file.arrayBuffer()
      let text = new TextDecoder('utf-8').decode(bytes)
      if (text.includes('\ufffd')) text = new TextDecoder('gb18030').decode(bytes)
      rows = parseCsv(text)
    } else {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
      rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { header: 1, defval: '', raw: false })
    }
    const header = (rows.shift() || []).map(value => String(value).trim())
    const idIndex = header.findIndex(value => /^(学号|student.?id|编号)$/i.test(value))
    const nameIndex = header.findIndex(value => /^(姓名|name)$/i.test(value))
    const classIndex = header.findIndex(value => /^(班级|class)$/i.test(value))
    if (idIndex < 0 || nameIndex < 0 || classIndex < 0) { ElMessage.error('表头需包含“学号、姓名、班级”'); return }
    const seen = new Set(data.students.map(item => item.id))
    importRows.value = rows.filter(row => row.some(value => String(value).trim())).map((row, index) => {
      const item = { number: index + 2, id: String(row[idIndex] ?? '').trim(), name: String(row[nameIndex] ?? '').trim(), className: String(row[classIndex] ?? '').trim(), error: '' }
      if (!item.id || !item.name || !item.className) item.error = '信息不完整'
      else if (seen.has(item.id)) item.error = '学号重复'
      else seen.add(item.id)
      return item
    })
    importDialog.value = true
  } catch { ElMessage.error('文件读取失败，请检查文件格式') }
}
function importStudents() {
  data.students.push(...validImportRows.value.map(({ id, name, className }) => ({ id, name, className })))
  ElMessage.success(`已导入 ${validImportRows.value.length} 名学生`)
  if (!className.value && validImportRows.value.length) className.value = validImportRows.value[0].className
  importDialog.value = false
}
function downloadCsv(filename, rows) {
  const value = rows.map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF' + value], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url)
}
function downloadTemplate() { downloadCsv('学生名单模板.csv', [['学号', '姓名', '班级'], ['20250109', '张同学', '数字媒体 1 班']]) }
function exportAttendance() {
  if (!currentSession.value) { ElMessage.warning('请先开始本次考勤'); return }
  downloadCsv(`${selectedDate.value}-${className.value}-${period.value}-考勤.csv`, [['学号', '姓名', '班级', '日期', '节次', '考勤状态'], ...currentSession.value.rows.map(row => [row.id, row.name, row.className, selectedDate.value, period.value, row.status])])
}
</script>

<template>
  <div class="attendance-app">
    <aside class="attendance-sidebar">
      <div class="sidebar-brand"><span class="brand-mark">学</span><div><strong>智学云课堂</strong><small>TEACHER WORKSPACE</small></div></div>
      <p class="sidebar-label">教学管理</p>
      <nav class="sidebar-nav" aria-label="考勤管理">
        <button type="button" :class="{ active: activeTab === 'attendance' }" @click="activeTab = 'attendance'"><el-icon><Calendar /></el-icon> 课堂点名</button>
        <button type="button" :class="{ active: activeTab === 'students' }" @click="activeTab = 'students'"><el-icon><User /></el-icon> 学生名单</button>
      </nav>
      <div class="sidebar-note"><span>当前课次</span><strong>{{ className || '请选择班级' }}</strong><small>{{ selectedDate }} · {{ period }}</small></div>
      <router-link to="/assignment3" class="sidebar-back"><el-icon><ArrowLeft /></el-icon> 返回课程首页</router-link>
    </aside>
    <main class="attendance-main">
      <div class="workspace-path">教学管理 <span>/</span> 课堂考勤 <span class="workspace-role">教师工作台</span></div>
      <div class="attendance-title"><div><div class="eyebrow">CLASSROOM / ATTENDANCE</div><h1>课堂考勤 <span class="session-badge" :class="{ started: currentSession }">{{ currentSession ? '进行中' : '待开始' }}</span></h1><p>选择上课班级，记录每一次课堂出勤</p></div><div class="title-actions"><el-button :icon="Download" @click="downloadTemplate">下载名单模板</el-button><el-button type="primary" :icon="Upload" @click="inputRef?.click()">导入学生名单</el-button><input ref="inputRef" type="file" accept=".csv,.xlsx,.xls" class="file-input" @change="pickFile" /></div></div>
      <div class="attendance-panel">
        <div class="controls-head"><div><h2>设置本次课次</h2><p>先选择班级、日期和节次，再开始点名</p></div><el-select v-model="selectedSession" clearable placeholder="查看历史考勤" class="history-select" @change="chooseHistory"><el-option v-for="item in history" :key="item.id" :label="`${item.date} · ${item.className} · ${item.period}`" :value="item.id" /></el-select></div>
        <div class="session-controls"><label>班级<el-select v-model="className" placeholder="请选择班级"><el-option v-for="item in classes" :key="item" :label="item" :value="item" /></el-select></label><label>上课日期<el-date-picker v-model="selectedDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" :clearable="false" /></label><label>上课节次<el-select v-model="period"><el-option v-for="item in ['第 1-2 节', '第 3-4 节', '第 5-6 节', '第 7-8 节', '第 9-10 节']" :key="item" :label="item" :value="item" /></el-select></label><el-button type="primary" :icon="Calendar" @click="startSession">{{ currentSession ? '已开始考勤' : '开始考勤' }}</el-button></div>
        <div class="session-progress"><div><span>本次点名进度</span><strong>{{ markedCount }} / {{ counts['总人数'] }} 人</strong></div><el-progress :percentage="markedPercent" :stroke-width="7" /></div>
      </div>
      <div class="attendance-stats"><div v-for="(label, index) in ['总人数', '出勤', '迟到', '请假', '缺勤', '未点名']" :key="label" class="stat-card"><div class="stat-label"><span class="stat-dot" :class="`dot-${index}`"></span>{{ label }}</div><div class="stat-value">{{ counts[label] }}<small>人</small></div></div></div>
      <div class="attendance-panel list-panel">
        <el-tabs v-model="activeTab"><el-tab-pane label="课堂点名" name="attendance" /><el-tab-pane label="学生名单" name="students" /></el-tabs>
        <div class="list-tools"><div><h2>{{ activeTab === 'attendance' ? '考勤名单' : '学生名单' }}</h2><p>{{ activeTab === 'attendance' ? `${selectedDate} · ${className || '全部班级'} · ${period}` : '管理班级学生信息' }}</p></div><div class="list-actions"><el-input v-model="query" placeholder="搜索姓名或学号" :prefix-icon="Search" clearable /><template v-if="activeTab === 'attendance'"><el-select v-model="statusFilter" class="status-select" aria-label="按考勤状态筛选"><el-option v-for="status in ['全部状态', '未点名', ...statuses]" :key="status" :label="status" :value="status" /></el-select><el-button :icon="Check" @click="markRemaining">未点名全部出勤</el-button><el-button :icon="Download" @click="exportAttendance">导出考勤</el-button></template><el-button v-else type="primary" :icon="Plus" @click="showAdd">添加学生</el-button></div></div>
        <el-table v-if="activeTab === 'attendance'" :data="visibleAttendance" stripe class="attendance-table" empty-text="暂无学生，请先导入名单">
          <el-table-column type="index" label="序号" width="70" /><el-table-column prop="id" label="学号" min-width="135" /><el-table-column prop="name" label="姓名" min-width="100" /><el-table-column prop="className" label="班级" min-width="130" />
          <el-table-column label="考勤状态" min-width="120"><template #default="{ row }"><el-tag :type="({ 出勤: 'success', 迟到: 'warning', 请假: 'primary', 缺勤: 'danger', 未点名: 'info' })[row.status]" effect="light">{{ row.status }}</el-tag></template></el-table-column>
          <el-table-column label="操作" min-width="270"><template #default="{ row }"><div class="mark-actions"><el-button v-for="status in statuses" :key="status" link :type="row.status === status ? 'primary' : 'info'" @click="mark(row.id, status)">{{ status }}</el-button></div></template></el-table-column>
        </el-table>
        <el-table v-else :data="visibleStudents" stripe class="attendance-table" empty-text="暂无学生，请先导入名单"><el-table-column type="index" label="序号" width="70" /><el-table-column prop="id" label="学号" min-width="140" /><el-table-column prop="name" label="姓名" min-width="120" /><el-table-column prop="className" label="班级" min-width="180" /><el-table-column label="操作" width="100"><template #default="{ row }"><el-button type="danger" link @click="removeStudent(row)">移除</el-button></template></el-table-column></el-table>
        <div class="table-foot">共 {{ activeTab === 'attendance' ? visibleAttendance.length : visibleStudents.length }} 人 <span>数据保存在当前浏览器</span></div>
      </div>
    </main>
    <el-dialog v-model="addDialog" title="添加学生" width="460px" class="attendance-dialog"><el-form ref="studentForm" :model="student" :rules="formRules" label-position="top"><el-form-item label="学号" prop="id"><el-input v-model="student.id" placeholder="请输入学号" /></el-form-item><el-form-item label="姓名" prop="name"><el-input v-model="student.name" placeholder="请输入姓名" /></el-form-item><el-form-item label="班级" prop="className"><el-input v-model="student.className" placeholder="请输入班级" /></el-form-item></el-form><template #footer><el-button @click="addDialog = false">取消</el-button><el-button type="primary" @click="addStudent">保存</el-button></template></el-dialog>
    <el-dialog v-model="importDialog" title="确认导入名单" width="760px" class="attendance-dialog"><p class="import-summary">共 {{ importRows.length }} 条，有效 {{ validImportRows.length }} 条<span v-if="importRows.length !== validImportRows.length">，{{ importRows.length - validImportRows.length }} 条信息不完整或学号重复</span>。</p><el-table :data="importRows" max-height="360" border><el-table-column prop="number" label="行号" width="70" /><el-table-column prop="id" label="学号" min-width="120" /><el-table-column prop="name" label="姓名" min-width="100" /><el-table-column prop="className" label="班级" min-width="130" /><el-table-column label="检查结果" width="120"><template #default="{ row }"><el-tag :type="row.error ? 'danger' : 'success'">{{ row.error || '可导入' }}</el-tag></template></el-table-column></el-table><template #footer><el-button @click="importDialog = false">取消</el-button><el-button type="primary" :disabled="!validImportRows.length" @click="importStudents">导入有效学生</el-button></template></el-dialog>
  </div>
</template>
