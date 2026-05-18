<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import {
  getReviewResourceListApi,
  getResourceDetailApi,
  reviewResourceApi,
  regenerateResourceApi,
  getResourceCoursesApi
} from '@/api/resource'
import type { ResourceItem, ResourceDetail, ResourceType, ReviewStatus } from '@/api/resource'
import MarkdownViewer from '@/components/MarkdownViewer.vue'

// ─── 筛选条件 ───
const courses = ref<string[]>([])
const filterCourse = ref<string | undefined>(undefined)
const filterType = ref<ResourceType | undefined>(undefined)
const filterStatus = ref<ReviewStatus | undefined>(undefined)
const filterKeyword = ref('')

// ─── 列表数据 ───
const listLoading = ref(false)
const resourceList = ref<ResourceItem[]>([])

// ─── 详情抽屉 ───
const showDrawer = ref(false)
const detailLoading = ref(false)
const currentDetail = ref<ResourceDetail | null>(null)
const currentId = ref<number | null>(null)

// ─── 行级操作 loading ───
const actionLoading = ref<Record<number, boolean>>({})

// ─── 类型定义 ───

const resourceTypes: { value: ResourceType; label: string }[] = [
  { value: 'document', label: '讲解文档' },
  { value: 'mind_map', label: '思维导图' },
  { value: 'exercise', label: '练习题' },
  { value: 'code_case', label: '代码案例' },
  { value: 'video_script', label: '视频脚本' },
  { value: 'ppt_outline', label: 'PPT 大纲' },
  { value: 'reading', label: '拓展阅读' }
]

const reviewStatuses: { value: ReviewStatus; label: string }[] = [
  { value: 'pending', label: '待审核' },
  { value: 'auto_passed', label: '自动通过' },
  { value: 'approved', label: '人工通过' },
  { value: 'rejected', label: '已驳回' },
  { value: 'need_modify', label: '需修改' }
]

const resourceTypeLabels: Record<string, string> = {
  document: '讲解文档',
  mind_map: '思维导图',
  exercise: '练习题',
  code_case: '代码案例',
  video_script: '视频脚本',
  ppt_outline: 'PPT 大纲',
  reading: '拓展阅读'
}

// ─── 生命周期 ───
onMounted(async () => {
  courses.value = await getResourceCoursesApi()
  await loadList()
})

// ─── 加载列表 ───
async function loadList() {
  listLoading.value = true
  try {
    resourceList.value = await getReviewResourceListApi({
      courseName: filterCourse.value,
      resourceType: filterType.value,
      reviewStatus: filterStatus.value,
      keyword: filterKeyword.value || undefined
    })
  } catch {
    ElMessage.error('获取资源列表失败')
  } finally {
    listLoading.value = false
  }
}

// ─── 搜索 & 重置 ───
function handleSearch() {
  loadList()
}

function handleReset() {
  filterCourse.value = undefined
  filterType.value = undefined
  filterStatus.value = undefined
  filterKeyword.value = ''
  loadList()
}

// ─── 审核状态映射 ───
function reviewTagType(status: string): 'info' | 'success' | 'warning' | 'danger' {
  const map: Record<string, 'info' | 'success' | 'warning' | 'danger'> = {
    pending: 'info',
    auto_passed: 'success',
    approved: 'success',
    rejected: 'danger',
    need_modify: 'warning'
  }
  return map[status] || 'info'
}

function reviewLabel(status: string): string {
  const map: Record<string, string> = {
    pending: '待审核',
    auto_passed: '自动通过',
    approved: '人工通过',
    rejected: '已驳回',
    need_modify: '需修改'
  }
  return map[status] || status
}

function riskLabel(risk: string): string {
  const map: Record<string, string> = { low: '低', medium: '中', high: '高' }
  return map[risk] || risk
}

function riskColor(risk: string): string {
  if (risk === 'low') return '#67c23a'
  if (risk === 'medium') return '#e6a23c'
  return '#f56c6c'
}

// ─── 查看详情 ───
async function handleViewDetail(id: number) {
  currentId.value = id
  showDrawer.value = true
  detailLoading.value = true
  currentDetail.value = null
  try {
    currentDetail.value = await getResourceDetailApi(id)
  } catch {
    ElMessage.error('获取资源详情失败')
  } finally {
    detailLoading.value = false
  }
}

// ─── 审核操作 ───
async function handleApprove(id: number) {
  actionLoading.value[id] = true
  try {
    await reviewResourceApi(id, 'approve')
    ElMessage.success('已通过')
    // 同步更新列表状态
    const item = resourceList.value.find((r) => r.id === id)
    if (item) item.reviewStatus = 'approved'
    if (currentDetail.value?.id === id) currentDetail.value.reviewStatus = 'approved'
  } catch {
    ElMessage.error('操作失败')
  } finally {
    actionLoading.value[id] = false
  }
}

async function handleReject(id: number) {
  try {
    await ElMessageBox.confirm('确认驳回该资源？', '驳回确认', {
      confirmButtonText: '确认驳回',
      cancelButtonText: '取消',
      type: 'warning'
    })
    actionLoading.value[id] = true
    await reviewResourceApi(id, 'reject')
    ElMessage.success('已驳回')
    const item = resourceList.value.find((r) => r.id === id)
    if (item) item.reviewStatus = 'rejected'
    if (currentDetail.value?.id === id) currentDetail.value.reviewStatus = 'rejected'
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('操作失败')
  } finally {
    actionLoading.value[id] = false
  }
}

async function handleNeedModify(id: number) {
  actionLoading.value[id] = true
  try {
    await reviewResourceApi(id, 'need_modify')
    ElMessage.success('已标记为需修改')
    const item = resourceList.value.find((r) => r.id === id)
    if (item) item.reviewStatus = 'need_modify'
    if (currentDetail.value?.id === id) currentDetail.value.reviewStatus = 'need_modify'
  } catch {
    ElMessage.error('操作失败')
  } finally {
    actionLoading.value[id] = false
  }
}

async function handleRegenerate(id: number) {
  try {
    await ElMessageBox.confirm('确认重新生成该资源？将创建新的生成任务。', '重新生成', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'info'
    })
    await regenerateResourceApi(id)
    ElMessage.success('重新生成任务已创建')
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('操作失败')
  }
}

// ─── 按钮显隐判断 ───
function isPending(status: string): boolean {
  return status === 'pending'
}

function canModify(status: string): boolean {
  return status === 'pending' || status === 'need_modify'
}

// ─── 难度显示 ───
function difficultyLabel(d: string): string {
  const map: Record<string, string> = { easy: '简单', medium: '中等', hard: '困难' }
  return map[d] || d
}

function difficultyTag(d: string): 'success' | 'warning' | 'danger' {
  const map: Record<string, 'success' | 'warning' | 'danger'> = { easy: 'success', medium: 'warning', hard: 'danger' }
  return map[d] || 'info'
}

// 模板中安全地给 index 加 1（vue-tsc 对 any 数组的 v-for index 会推断出 string | number）
function ni(n: string | number): number {
  return Number(n) + 1
}
</script>

<template>
  <div class="review-page">
    <!-- ─── 筛选区域 ─── -->
    <el-card shadow="hover" class="filter-card">
      <el-form :inline="true" label-width="70px">
        <el-form-item label="课程">
          <el-select
            v-model="filterCourse"
            placeholder="全部"
            clearable
            style="width: 140px"
          >
            <el-option v-for="c in courses" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="资源类型">
          <el-select
            v-model="filterType"
            placeholder="全部"
            clearable
            style="width: 140px"
          >
            <el-option
              v-for="t in resourceTypes"
              :key="t.value"
              :label="t.label"
              :value="t.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select
            v-model="filterStatus"
            placeholder="全部"
            clearable
            style="width: 140px"
          >
            <el-option
              v-for="s in reviewStatuses"
              :key="s.value"
              :label="s.label"
              :value="s.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="filterKeyword"
            placeholder="搜索资源标题"
            clearable
            style="width: 180px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- ─── 资源列表 ─── -->
    <el-card shadow="hover" class="table-card">
      <template v-if="listLoading">
        <el-skeleton :rows="6" animated />
      </template>
      <template v-else-if="resourceList.length === 0">
        <el-empty description="暂无待审核资源" />
      </template>
      <el-table v-else :data="resourceList" stripe style="width: 100%">
        <el-table-column label="资源标题" min-width="180">
          <template #default="{ row }">
            <span class="title-cell">{{ row.title }}</span>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" type="info">
              {{ resourceTypeLabels[row.resourceType] || row.resourceType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="课程" width="110" prop="courseName" />
        <el-table-column label="学生" width="90" prop="studentName" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="reviewTagType(row.reviewStatus)" size="small">
              {{ reviewLabel(row.reviewStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="安全评分" width="90" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.safetyScore >= 80 ? '#67c23a' : '#e6a23c', fontWeight: 600 }">
              {{ row.safetyScore }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="幻觉风险" width="90" align="center">
          <template #default="{ row }">
            <span :style="{ color: riskColor(row.hallucinationRisk), fontWeight: 500 }">
              {{ riskLabel(row.hallucinationRisk) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="170" prop="createdAt" />
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click="handleViewDetail(row.id)">
              查看详情
            </el-button>
            <el-button
              v-if="isPending(row.reviewStatus)"
              text
              type="success"
              size="small"
              :loading="actionLoading[row.id]"
              @click="handleApprove(row.id)"
            >
              通过
            </el-button>
            <el-button
              v-if="isPending(row.reviewStatus)"
              text
              type="danger"
              size="small"
              :loading="actionLoading[row.id]"
              @click="handleReject(row.id)"
            >
              驳回
            </el-button>
            <el-button
              v-if="canModify(row.reviewStatus)"
              text
              type="warning"
              size="small"
              :loading="actionLoading[row.id]"
              @click="handleNeedModify(row.id)"
            >
              要求修改
            </el-button>
            <el-button
              v-if="isPending(row.reviewStatus) || row.reviewStatus === 'auto_passed'"
              text
              type="primary"
              size="small"
              @click="handleRegenerate(row.id)"
            >
              重新生成
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- ─── 详情抽屉 ─── -->
    <el-drawer
      v-model="showDrawer"
      :title="currentDetail?.title || '资源详情'"
      size="600px"
    >
      <template v-if="detailLoading || !currentDetail">
        <div v-loading="detailLoading" style="height: 300px" />
      </template>
      <template v-else>
        <div class="detail-body">
          <!-- 基本信息 -->
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="资源类型">
              <el-tag size="small" effect="plain" type="info">
                {{ resourceTypeLabels[currentDetail.resourceType] || currentDetail.resourceType }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="难度">
              <el-tag :type="difficultyTag(currentDetail.difficulty)" size="small">
                {{ difficultyLabel(currentDetail.difficulty) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="所属课程" :span="2">{{ currentDetail.courseName }}</el-descriptions-item>
            <el-descriptions-item label="生成学生" :span="2">{{ currentDetail.studentName }}</el-descriptions-item>
            <el-descriptions-item label="审核状态" :span="2">
              <el-tag :type="reviewTagType(currentDetail.reviewStatus)" size="small">
                {{ reviewLabel(currentDetail.reviewStatus) }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>

          <!-- 推荐原因 -->
          <div class="detail-section">
            <h4 class="section-title">推荐原因</h4>
            <p class="section-body">{{ currentDetail.reason }}</p>
          </div>

          <!-- 资源正文（按类型渲染） -->
          <div class="detail-section">
            <h4 class="section-title">资源正文</h4>

            <!-- 讲解文档 -->
            <div v-if="currentDetail.resourceType === 'document'" class="content-body">
              <MarkdownViewer :content="currentDetail.content.markdown || ''" />
            </div>

            <!-- 练习题 -->
            <div v-else-if="currentDetail.resourceType === 'exercise'" class="content-body">
              <div
                v-for="(q, idx) in currentDetail.content.questions"
                :key="idx"
                class="question-item"
              >
                <p class="q-stem">{{ ni(idx) }}. {{ q.stem }}</p>
                <div class="q-options">
                  <p v-for="(opt, oi) in q.options" :key="oi" class="q-option">
                    {{ String.fromCharCode(65 + Number(oi)) }}. {{ opt }}
                  </p>
                </div>
                <p class="q-answer">答案：{{ q.answer }}</p>
                <p class="q-analysis">解析：{{ q.analysis }}</p>
              </div>
            </div>

            <!-- 代码案例 -->
            <div v-else-if="currentDetail.resourceType === 'code_case'" class="content-body">
              <p class="section-label">实验目标</p>
              <p>{{ currentDetail.content.objective }}</p>
              <p class="section-label" style="margin-top: 12px;">实验步骤</p>
              <ol>
                <li v-for="(step, idx) in currentDetail.content.steps" :key="idx">{{ step }}</li>
              </ol>
              <p class="section-label" style="margin-top: 12px;">示例代码</p>
              <pre class="code-block">{{ currentDetail.content.code }}</pre>
              <p class="section-label" style="margin-top: 12px;">常见错误</p>
              <ul>
                <li v-for="(err, idx) in currentDetail.content.commonErrors" :key="idx">{{ err }}</li>
              </ul>
            </div>

            <!-- 思维导图 -->
            <div v-else-if="currentDetail.resourceType === 'mind_map'" class="content-body">
              <el-tree
                :data="currentDetail.content.root ? [currentDetail.content.root] : []"
                :props="{ label: 'label', children: 'children' }"
                default-expand-all
                :highlight-current="false"
              />
            </div>

            <!-- 视频脚本 -->
            <div v-else-if="currentDetail.resourceType === 'video_script'" class="content-body">
              <div
                v-for="(scene, idx) in currentDetail.content.scenes"
                :key="idx"
                class="scene-item"
              >
                <div class="scene-header">
                  分镜 {{ ni(idx) }}：{{ scene.scene }}
                  <el-tag size="small" type="info">{{ scene.duration }}</el-tag>
                </div>
                <p><strong>画面：</strong>{{ scene.picture }}</p>
                <p><strong>旁白：</strong>{{ scene.narration }}</p>
                <p><strong>字幕：</strong>{{ scene.subtitle }}</p>
              </div>
            </div>

            <!-- PPT 大纲 -->
            <div v-else-if="currentDetail.resourceType === 'ppt_outline'" class="content-body">
              <div
                v-for="(slide, idx) in currentDetail.content.slides"
                :key="idx"
                class="slide-item"
              >
                <div class="slide-header">幻灯片 {{ ni(idx) }}：{{ slide.title }}</div>
                <pre class="slide-content">{{ slide.content }}</pre>
              </div>
            </div>

            <!-- 拓展阅读 -->
            <div v-else-if="currentDetail.resourceType === 'reading'" class="content-body">
              <el-card shadow="never" class="reading-card">
                <h3>{{ currentDetail.content.title }}</h3>
                <p class="reading-author">{{ currentDetail.content.author }}</p>
                <p class="reading-summary">{{ currentDetail.content.summary }}</p>
                <el-tag type="info" size="small">阅读原文</el-tag>
              </el-card>
            </div>
          </div>

          <!-- 引用来源 -->
          <div class="detail-section">
            <h4 class="section-title">引用来源</h4>
            <div v-if="currentDetail.references.length === 0" style="color: #909399; font-size: 13px;">无引用来源</div>
            <div v-else class="ref-list">
              <div v-for="(ref, idx) in currentDetail.references" :key="idx" class="ref-item">
                <p class="ref-source">{{ ref.source }}</p>
                <p class="ref-content">{{ ref.content }}</p>
              </div>
            </div>
          </div>

          <!-- 安全审核 -->
          <div class="detail-section">
            <h4 class="section-title">安全审核结果</h4>
            <div class="review-scores">
              <el-descriptions :column="2" border size="small">
                <el-descriptions-item label="安全评分">
                  <span :style="{ color: currentDetail.safetyScore >= 80 ? '#67c23a' : '#e6a23c', fontWeight: 600 }">
                    {{ currentDetail.safetyScore }}
                  </span>
                </el-descriptions-item>
                <el-descriptions-item label="幻觉风险">
                  <span :style="{ color: riskColor(currentDetail.hallucinationRisk), fontWeight: 500 }">
                    {{ riskLabel(currentDetail.hallucinationRisk) }}
                  </span>
                </el-descriptions-item>
              </el-descriptions>
            </div>
            <div class="review-labels" style="margin-top: 12px;">
              <span style="font-size: 13px; color: #606266;">安全标签：</span>
              <el-tag v-for="lbl in currentDetail.review.safeLabels" :key="lbl" size="small" type="success" style="margin-right: 6px;">
                {{ lbl }}
              </el-tag>
              <span v-if="currentDetail.review.riskLabels.length > 0" style="margin-left: 12px; font-size: 13px; color: #606266;">风险标签：</span>
              <el-tag v-for="lbl in currentDetail.review.riskLabels" :key="lbl" size="small" type="danger" style="margin-right: 6px;">
                {{ lbl }}
              </el-tag>
            </div>
            <div style="margin-top: 12px;">
              <p style="font-size: 13px; color: #606266; margin-bottom: 4px;">审核智能体意见：</p>
              <p class="agent-comment">{{ currentDetail.review.agentComment }}</p>
            </div>
          </div>

          <!-- 抽屉内操作按钮 -->
          <div class="drawer-actions">
            <el-button
              v-if="isPending(currentDetail.reviewStatus)"
              type="success"
              :loading="actionLoading[currentDetail.id]"
              @click="handleApprove(currentDetail.id)"
            >
              通过
            </el-button>
            <el-button
              v-if="isPending(currentDetail.reviewStatus)"
              type="danger"
              :loading="actionLoading[currentDetail.id]"
              @click="handleReject(currentDetail.id)"
            >
              驳回
            </el-button>
            <el-button
              v-if="canModify(currentDetail.reviewStatus)"
              type="warning"
              :loading="actionLoading[currentDetail.id]"
              @click="handleNeedModify(currentDetail.id)"
            >
              要求修改
            </el-button>
            <el-button
              v-if="isPending(currentDetail.reviewStatus) || currentDetail.reviewStatus === 'auto_passed'"
              @click="handleRegenerate(currentDetail.id)"
            >
              重新生成
            </el-button>
          </div>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<style scoped>
.review-page {
  max-width: 1400px;
}

/* ─── 筛选卡片 ─── */
.filter-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

/* ─── 表格卡片 ─── */
.table-card {
  border-radius: 8px;
}

.title-cell {
  font-weight: 500;
  color: #303133;
}

/* ─── 详情内容 ─── */
.detail-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-section {
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 14px;
}

.detail-section .section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 10px 0;
  padding-left: 8px;
  border-left: 3px solid #409eff;
}

.section-body {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: #606266;
}

.content-body {
  font-size: 14px;
  line-height: 1.7;
}

/* 练习题 */
.question-item {
  background: #f5f7fa;
  border-radius: 6px;
  padding: 12px 16px;
  margin-bottom: 10px;
}
.q-stem { font-weight: 600; margin: 0 0 8px; }
.q-options { margin: 0 0 8px; }
.q-option { margin: 2px 0; color: #606266; }
.q-answer { color: #67c23a; font-weight: 500; margin-bottom: 4px; }
.q-analysis { color: #909399; font-size: 13px; }

/* 代码片段 */
.code-block {
  background: #282c34;
  color: #abb2bf;
  padding: 14px 16px;
  border-radius: 6px;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre;
  font-family: 'Courier New', monospace;
}

/* 分镜 */
.scene-item {
  background: #f5f7fa;
  border-radius: 6px;
  padding: 12px 16px;
  margin-bottom: 10px;
}
.scene-header {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.scene-item p {
  margin: 4px 0;
  font-size: 13px;
  color: #606266;
}

/* PPT 幻灯片 */
.slide-item {
  background: #f5f7fa;
  border-radius: 6px;
  padding: 12px 16px;
  margin-bottom: 10px;
}
.slide-header {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 6px;
}
.slide-content {
  margin: 0;
  white-space: pre-wrap;
  font-size: 13px;
  color: #606266;
  font-family: inherit;
}

/* 阅读卡片 */
.reading-card {
  border-radius: 6px;
}
.reading-card h3 {
  margin: 0 0 8px;
  font-size: 16px;
}
.reading-author {
  font-size: 13px;
  color: #909399;
  margin: 0 0 12px;
}
.reading-summary {
  font-size: 14px;
  line-height: 1.7;
  color: #606266;
  margin-bottom: 12px;
}

/* 引用来源 */
.ref-item {
  background: #f5f7fa;
  border-radius: 4px;
  padding: 8px 12px;
  margin-bottom: 8px;
}
.ref-source {
  font-size: 12px;
  color: #909399;
  margin: 0 0 4px;
}
.ref-content {
  font-size: 13px;
  color: #606266;
  margin: 0;
}

.agent-comment {
  background: #f5f7fa;
  border-radius: 4px;
  padding: 8px 12px;
  font-size: 13px;
  color: #606266;
  margin: 0;
}

.section-label {
  font-weight: 600;
  font-size: 14px;
  color: #303133;
  margin: 0 0 6px;
}

.drawer-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 8px;
}
</style>
