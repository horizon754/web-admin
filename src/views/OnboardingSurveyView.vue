<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import type { SurveyItem, SurveyDetail, SurveySubmission, SubmissionDetail, SurveyStatistics } from '@/api/onboarding'
import {
  getSurveyListApi, getMockSurveyList, publishSurveyApi, archiveSurveyApi,
  duplicateSurveyApi, previewSurveyApi, getSurveySubmissionsApi,
  getSurveySubmissionDetailApi, getSurveyStatisticsApi
} from '@/api/onboarding'
import SurveyEditor from '@/components/SurveyEditor.vue'

// ─── 数据 ───
const surveyList = ref<SurveyItem[]>([])
const loading = ref(false)
const filterStatus = ref<string>('')
const filterKeyword = ref('')

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// ─── SurveyEditor ───
const editorVisible = ref(false)
const editorSurveyId = ref<number | null>(null)

// ─── 预览 ───
const previewVisible = ref(false)
const previewData = ref<SurveyDetail | null>(null)

// ─── 发布 ───
const publishVisible = ref(false)
const publishSurveyId = ref(0)
const publishMakeDefault = ref(false)

// ─── 提交记录 ───
const submissionsVisible = ref(false)
const submissionsData = ref<SurveySubmission[]>([])
const submissionsTitle = ref('')
const submissionDetailVisible = ref(false)
const submissionDetail = ref<SubmissionDetail | null>(null)

// ─── 统计 ───
const statsVisible = ref(false)
const statsData = ref<SurveyStatistics | null>(null)

onMounted(() => loadList())

async function loadList() {
  loading.value = true
  try {
    const result = await getSurveyListApi({
      status: filterStatus.value || undefined,
      keyword: filterKeyword.value || undefined,
      page: pagination.page,
      page_size: pagination.pageSize
    })
    surveyList.value = result.items
    pagination.total = result.total
  } catch {
    ElMessage.warning('问卷列表接口暂不可用，已使用演示数据。')
    surveyList.value = getMockSurveyList({
      status: filterStatus.value || undefined,
      keyword: filterKeyword.value || undefined
    })
    pagination.total = surveyList.value.length
  } finally {
    loading.value = false
  }
}

function resetFilter() {
  filterStatus.value = ''
  filterKeyword.value = ''
  pagination.page = 1
  loadList()
}

// ─── 操作 ───
function openCreate() {
  editorSurveyId.value = null
  editorVisible.value = true
}

function openEdit(id: number | string) {
  editorSurveyId.value = id
  editorVisible.value = true
}

function onEditorSaved() {
  loadList()
}

async function handlePreview(id: number) {
  previewData.value = await previewSurveyApi(id)
  previewVisible.value = true
}

function handlePublish(id: number) {
  publishSurveyId.value = id
  publishMakeDefault.value = false
  publishVisible.value = true
}

async function confirmPublish() {
  try {
    await publishSurveyApi(publishSurveyId.value, publishMakeDefault.value)
    ElMessage.success('发布成功')
    publishVisible.value = false
    loadList()
  } catch {
    ElMessage.error('发布失败')
  }
}

async function handleDuplicate(id: number) {
  try {
    await duplicateSurveyApi(id)
    ElMessage.success('复制成功')
    loadList()
  } catch {
    ElMessage.error('复制失败')
  }
}

async function handleArchive(id: number) {
  try {
    await ElMessageBox.confirm('确认归档该问卷？归档后无法取消。', '提示', { type: 'warning' })
  } catch {
    return
  }
  try {
    await archiveSurveyApi(id)
    ElMessage.success('已归档')
    loadList()
  } catch {
    ElMessage.error('操作失败')
  }
}

async function handleStats(id: number) {
  const data = await getSurveyStatisticsApi(id)
  statsData.value = data
  statsVisible.value = true
}

async function handleSubmissions(_id: number, title: string) {
  submissionsTitle.value = title
  submissionsData.value = await getSurveySubmissionsApi()
  submissionsVisible.value = true
}

async function viewSubmissionDetail(id: number) {
  submissionDetail.value = await getSurveySubmissionDetailApi(id)
  submissionDetailVisible.value = true
}

// ─── 工具 ───
function statusLabel(s: string): string {
  const map: Record<string, string> = { draft: '草稿', published: '已发布', archived: '已归档' }
  return map[s] || s
}

function statusType(s: string): string {
  const map: Record<string, string> = { draft: 'info', published: 'success', archived: 'warning' }
  return map[s] || 'info'
}

function renderAnswer(answer: string | string[], _type: string): string {
  if (Array.isArray(answer)) return answer.join(', ') || '(空)'
  return answer || '(空)'
}
</script>

<template>
  <div class="page">
    <!-- 头部 -->
    <div class="page-header">
      <div class="filter-bar">
        <el-select v-model="filterStatus" placeholder="全部状态" clearable style="width:140px" @change="loadList">
          <el-option label="全部" value="" />
          <el-option label="草稿" value="draft" />
          <el-option label="已发布" value="published" />
          <el-option label="已归档" value="archived" />
        </el-select>
        <el-input v-model="filterKeyword" placeholder="搜索问卷标题" clearable style="width:240px" @keyup.enter="loadList">
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" @click="loadList">查询</el-button>
        <el-button @click="resetFilter">重置</el-button>
      </div>
      <el-button type="primary" @click="openCreate"><el-icon><Plus /></el-icon>创建问卷</el-button>
    </div>

    <!-- 表格 -->
    <el-card shadow="never">
      <el-table :data="surveyList" v-loading="loading" stripe style="width:100%">
        <el-table-column label="ID" width="60">
          <template #default="{ row }">
            {{ row.survey_id ?? row.id }}
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" width="180" show-overflow-tooltip />
        <el-table-column prop="description" label="描述" width="200" show-overflow-tooltip />
        <el-table-column prop="version" label="版本" width="60" align="center" />
        <el-table-column label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="默认" width="70" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.is_default" type="success" size="small">默认</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="question_count" label="题目数" width="70" align="center" />
        <el-table-column prop="submit_count" label="提交数" width="70" align="center" />
        <el-table-column prop="created_by" label="创建人" width="80" />
        <el-table-column prop="updated_at" label="更新时间" width="160" />
        <el-table-column label="操作" width="340" fixed="right">
          <template #default="{ row }">
            <div class="action-btns">
              <el-button v-if="row.status === 'draft'" text type="primary" size="small" @click="openEdit(row.id)">编辑</el-button>
              <el-button text size="small" @click="handlePreview(row.id)">预览</el-button>
              <el-button v-if="row.status === 'draft'" text type="success" size="small" @click="handlePublish(row.id)">发布</el-button>
              <el-button text size="small" @click="handleDuplicate(row.id)">复制</el-button>
              <el-button v-if="row.status === 'published'" text type="warning" size="small" @click="handleArchive(row.id)">归档</el-button>
              <el-button v-if="row.status === 'published'" text type="info" size="small" @click="handleStats(row.id)">统计</el-button>
              <el-button v-if="row.status === 'published'" text size="small" @click="handleSubmissions(row.id, row.title)">记录</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-pagination
      v-model:current-page="pagination.page"
      v-model:page-size="pagination.pageSize"
      :total="pagination.total"
      layout="total, prev, pager, next"
      background
      @current-change="loadList"
      @size-change="loadList"
      style="margin-top:16px;justify-content:flex-end"
    />

    <!-- ═══ 编辑器 (Drawer) ═══ -->
    <SurveyEditor
      :visible="editorVisible"
      :survey-id="editorSurveyId"
      @update:visible="editorVisible = $event"
      @saved="onEditorSaved"
    />

    <!-- ═══ 预览对话框 ═══ -->
    <el-dialog v-model="previewVisible" title="问卷预览" width="600px" destroy-on-close>
      <template v-if="previewData">
        <h3 style="margin:0 0 4px">{{ previewData.title }}</h3>
        <p style="color:#909399;margin:0 0 20px;font-size:13px">{{ previewData.description }}</p>
        <div v-for="q in previewData.questions" :key="q.id" class="preview-question">
          <div class="pq-header">
            <span class="pq-step">第{{ q.step }}步</span>
            <el-tag size="small" type="info">{{ {single:'单选',multi:'多选',skill_matrix:'矩阵',text:'文本',scale:'量表'}[q.type] || q.type }}</el-tag>
            <span class="pq-title">{{ q.title }}</span>
            <el-tag v-if="q.required" size="small" type="danger">必填</el-tag>
          </div>
          <p v-if="q.subtitle" class="pq-subtitle">{{ q.subtitle }}</p>
          <!-- 选项 -->
          <template v-if="q.type === 'single' || q.type === 'multi'">
            <div class="preview-options">
              <el-radio v-for="opt in q.options" :key="opt.id" :value="opt.value" style="display:flex;margin-bottom:6px">
                {{ opt.label }}
              </el-radio>
            </div>
          </template>
          <!-- 矩阵 -->
          <template v-if="q.type === 'skill_matrix' && q.matrix_items">
            <div v-for="m in q.matrix_items" :key="m.key" class="matrix-display">
              <span class="matrix-label">{{ m.label }}</span>
              <div class="matrix-levels">
                <el-radio v-for="lv in m.levels" :key="lv" :value="lv" size="small">{{ lv }}</el-radio>
              </div>
            </div>
          </template>
          <!-- 文本 -->
          <el-input v-if="q.type === 'text'" disabled placeholder="文本输入框" />
          <!-- 量表 -->
          <div v-if="q.type === 'scale'" class="scale-display">
            <span>0</span>
            <el-slider :min="0" :max="10" disabled style="width:300px" />
            <span>10</span>
          </div>
        </div>
      </template>
    </el-dialog>

    <!-- ═══ 发布对话框 ═══ -->
    <el-dialog v-model="publishVisible" title="发布问卷" width="400px">
      <p>确认发布该问卷？发布后学生可见。</p>
      <el-checkbox v-model="publishMakeDefault">设为默认问卷</el-checkbox>
      <template #footer>
        <el-button @click="publishVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmPublish">确认发布</el-button>
      </template>
    </el-dialog>

    <!-- ═══ 提交记录对话框 ═══ -->
    <el-dialog v-model="submissionsVisible" :title="'提交记录 - ' + submissionsTitle" width="800px" destroy-on-close>
      <template v-if="!submissionDetailVisible">
        <el-table :data="submissionsData" stripe>
          <el-table-column prop="id" label="ID" width="60" />
          <el-table-column prop="student_name" label="学生" width="120" />
          <el-table-column prop="profile_id" label="画像 ID" width="150" />
          <el-table-column prop="submitted_at" label="提交时间" width="180" />
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button text type="primary" size="small" @click="viewSubmissionDetail(row.id)">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>
      <template v-else>
        <el-button size="small" @click="submissionDetailVisible = false">&lt; 返回列表</el-button>
        <template v-if="submissionDetail">
          <h4 style="margin:16px 0 8px">作答详情</h4>
          <div v-for="(ans, idx) in submissionDetail.answers" :key="idx" class="answer-item">
            <span class="answer-q">{{ ans.question_title }}</span>
            <span class="answer-v">{{ renderAnswer(ans.answer, ans.question_type) }}</span>
          </div>
          <h4 style="margin:16px 0 8px">画像结果</h4>
          <div class="profile-result">
            <div v-for="(val, key) in submissionDetail.profile_result" :key="key" class="profile-item">
              <span class="profile-key">{{ key }}</span>
              <span class="profile-val">{{ Array.isArray(val) ? val.join(', ') : String(val) }}</span>
            </div>
          </div>
        </template>
      </template>
    </el-dialog>

    <!-- ═══ 统计对话框 ═══ -->
    <el-dialog v-model="statsVisible" :title="'统计 - ' + (statsData?.survey_title || '')" width="600px" destroy-on-close>
      <template v-if="statsData">
        <p style="color:#909399;margin:0 0 16px">总提交数：{{ statsData.submit_count }}</p>
        <div v-for="q in statsData.questions" :key="q.question_id" class="stat-question">
          <h4 style="margin:0 0 8px">{{ q.question_title }}</h4>
          <div v-for="opt in q.options" :key="opt.option_id" class="stat-option">
            <div class="stat-label">
              <span>{{ opt.label }}</span>
              <span>{{ opt.count }} 次 ({{ (opt.ratio * 100).toFixed(1) }}%)</span>
            </div>
            <el-progress :percentage="Math.round(opt.ratio * 100)" :stroke-width="16" />
          </div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.filter-bar {
  display: flex;
  gap: 8px;
  align-items: center;
}
.action-btns {
  display: flex;
  gap: 2px;
  flex-wrap: wrap;
}
/* 预览 */
.preview-question {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 12px;
}
.pq-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.pq-step {
  font-weight: 600;
  color: #409eff;
}
.pq-title {
  font-weight: 500;
}
.pq-subtitle {
  font-size: 13px;
  color: #909399;
  margin: 0 0 10px;
}
.preview-options {
  display: flex;
  flex-direction: column;
}
.matrix-display {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}
.matrix-label {
  width: 80px;
  font-size: 13px;
  color: #606266;
  flex-shrink: 0;
}
.matrix-levels {
  display: flex;
  gap: 8px;
}
.scale-display {
  display: flex;
  align-items: center;
  gap: 12px;
}
/* 提交详情 */
.answer-item {
  display: flex;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}
.answer-q {
  width: 160px;
  font-size: 13px;
  color: #606266;
  flex-shrink: 0;
}
.answer-v {
  font-size: 13px;
  color: #303133;
}
.profile-result {
  background: #f5f7fa;
  border-radius: 6px;
  padding: 12px;
}
.profile-item {
  display: flex;
  margin-bottom: 6px;
}
.profile-key {
  width: 140px;
  font-size: 13px;
  color: #909399;
  flex-shrink: 0;
}
.profile-val {
  font-size: 13px;
  color: #303133;
}
/* 统计 */
.stat-question {
  margin-bottom: 20px;
}
.stat-option {
  margin-bottom: 10px;
}
.stat-label {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 4px;
}
</style>
