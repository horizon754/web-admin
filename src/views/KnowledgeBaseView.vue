<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Upload } from '@element-plus/icons-vue'
import { getCoursesApi, getCourseDocumentsApi, parseCourseDocumentApi, buildCourseIndexApi, getCourseChunksApi } from '@/api/course'
import type { Course, CourseDocument, KnowledgeChunk } from '@/api/course'
import KnowledgeUploader from '@/components/KnowledgeUploader.vue'

// ─── 课程列表 & 文档数据 ───
const courses = ref<Course[]>([])
const documents = ref<CourseDocument[]>([])
const loading = ref(false)
const selectedCourseId = ref<number | undefined>(undefined)

// ─── 上传弹窗 ───
const showUploader = ref(false)

// ─── 知识块弹窗 ───
const showChunks = ref(false)
const chunks = ref<KnowledgeChunk[]>([])
const chunkLoading = ref(false)
const chunkDocTitle = ref('')

// ─── 行级操作 loading（按文档 id 记录） ───
const actionLoading = ref<Record<number, boolean>>({})

// ─── 生命周期：加载课程 & 文档 ───
onMounted(async () => {
  courses.value = await getCoursesApi()
  await loadDocuments()
})

// ─── 切换课程时重新加载文档列表 ───
watch(selectedCourseId, async () => {
  await loadDocuments()
})

// ─── 加载文档列表 ───
async function loadDocuments() {
  loading.value = true
  try {
    documents.value = await getCourseDocumentsApi(selectedCourseId.value)
  } catch {
    ElMessage.error('获取文档列表失败')
  } finally {
    loading.value = false
  }
}

// ─── 上传成功后刷新 ───
function handleUploadSuccess() {
  loadDocuments()
}

// ─── 状态映射 ───

/** 解析状态 → tag 类型 */
function parseTagType(status: string): 'info' | 'warning' | 'success' | 'danger' {
  const map: Record<string, 'info' | 'warning' | 'success' | 'danger'> = {
    pending: 'info',
    parsing: 'warning',
    completed: 'success',
    failed: 'danger'
  }
  return map[status] || 'info'
}

/** 解析状态 → 中文 */
function parseLabel(status: string): string {
  const map: Record<string, string> = {
    pending: '待解析',
    parsing: '解析中',
    completed: '已完成',
    failed: '失败'
  }
  return map[status] || status
}

/** 索引状态 → tag 类型 */
function indexTagType(status: string): 'info' | 'warning' | 'success' | 'danger' {
  const map: Record<string, 'info' | 'warning' | 'success' | 'danger'> = {
    not_indexed: 'info',
    indexing: 'warning',
    completed: 'success',
    failed: 'danger'
  }
  return map[status] || 'info'
}

/** 索引状态 → 中文 */
function indexLabel(status: string): string {
  const map: Record<string, string> = {
    not_indexed: '未索引',
    indexing: '索引中',
    completed: '已完成',
    failed: '失败'
  }
  return map[status] || status
}

/** 文件类型 → 展示名 */
function fileTypeLabel(type: string): string {
  const map: Record<string, string> = {
    pdf: 'PDF',
    word: 'Word',
    markdown: 'Markdown',
    ppt: 'PPT',
    txt: 'TXT'
  }
  return map[type] || type
}

// ─── 按钮可见性判断 ───
function canParse(doc: CourseDocument): boolean {
  return doc.parseStatus === 'pending' || doc.parseStatus === 'failed'
}

function canBuildIndex(doc: CourseDocument): boolean {
  return doc.parseStatus === 'completed' &&
    (doc.indexStatus === 'not_indexed' || doc.indexStatus === 'failed')
}

function canViewChunks(doc: CourseDocument): boolean {
  return doc.parseStatus === 'completed' && doc.chunkCount > 0
}

// ─── 操作：解析文档 ───
async function handleParse(doc: CourseDocument) {
  actionLoading.value[doc.id] = true
  try {
    await parseCourseDocumentApi(doc.id)
    ElMessage.success('开始解析，请稍候')
    // mock 内部 2s 后完成解析，延迟刷新列表
    setTimeout(() => loadDocuments(), 2500)
  } catch {
    ElMessage.error('解析失败')
  } finally {
    actionLoading.value[doc.id] = false
  }
}

// ─── 操作：构建索引 ───
async function handleBuildIndex(doc: CourseDocument) {
  actionLoading.value[doc.id] = true
  try {
    await buildCourseIndexApi(doc.id)
    ElMessage.success('开始构建索引，请稍候')
    setTimeout(() => loadDocuments(), 2500)
  } catch {
    ElMessage.error('索引构建失败')
  } finally {
    actionLoading.value[doc.id] = false
  }
}

// ─── 操作：查看知识块 ───
async function handleViewChunks(doc: CourseDocument) {
  chunkDocTitle.value = doc.filename
  chunkLoading.value = true
  showChunks.value = true
  try {
    chunks.value = await getCourseChunksApi(doc.id)
  } catch {
    ElMessage.error('获取知识块失败')
  } finally {
    chunkLoading.value = false
  }
}
</script>

<template>
  <div class="knowledge-page">
    <!-- ─── 页面标题 & 操作栏 ─── -->
    <div class="page-toolbar">
      <div class="toolbar-left">
        <el-select
          v-model="selectedCourseId"
          placeholder="全部课程"
          clearable
          style="width: 200px"
          @change="loadDocuments"
        >
          <el-option label="全部课程" :value="undefined" />
          <el-option
            v-for="c in courses"
            :key="c.id"
            :label="c.name"
            :value="c.id"
          />
        </el-select>
      </div>
      <div class="toolbar-right">
        <el-button type="primary" :icon="Upload" @click="showUploader = true">
          上传资料
        </el-button>
      </div>
    </div>

    <!-- ─── 加载中 ─── -->
    <template v-if="loading">
      <el-skeleton :rows="5" animated />
    </template>

    <!-- ─── 空状态 ─── -->
    <template v-else-if="documents.length === 0">
      <el-empty description="暂无资料" />
    </template>

    <!-- ─── 文档列表表格 ─── -->
    <el-card v-else shadow="hover" class="table-card">
      <el-table :data="documents" stripe style="width: 100%">
        <el-table-column label="文件名" min-width="200">
          <template #default="{ row }">
            <span class="filename">{{ row.filename }}</span>
          </template>
        </el-table-column>
        <el-table-column label="文件类型" width="110" align="center">
          <template #default="{ row }">
            <el-tag type="info" size="small" effect="plain">
              {{ fileTypeLabel(row.fileType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="所属课程" width="140">
          <template #default="{ row }">
            {{ row.courseName }}
          </template>
        </el-table-column>
        <el-table-column label="解析状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="parseTagType(row.parseStatus)" size="small">
              {{ parseLabel(row.parseStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="索引状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="indexTagType(row.indexStatus)" size="small">
              {{ indexLabel(row.indexStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="知识块数" width="90" align="center" prop="chunkCount" />
        <el-table-column label="上传时间" width="170">
          <template #default="{ row }">
            {{ row.uploadTime }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button
              text
              type="primary"
              size="small"
              :loading="actionLoading[row.id]"
              :disabled="!canParse(row)"
              @click="handleParse(row)"
            >
              解析
            </el-button>
            <el-button
              text
              type="primary"
              size="small"
              :loading="actionLoading[row.id]"
              :disabled="!canBuildIndex(row)"
              @click="handleBuildIndex(row)"
            >
              构建索引
            </el-button>
            <el-button
              text
              type="primary"
              size="small"
              :disabled="!canViewChunks(row)"
              @click="handleViewChunks(row)"
            >
              查看知识块
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- ─── 上传弹窗 ─── -->
    <KnowledgeUploader
      v-model="showUploader"
      :courses="courses"
      @success="handleUploadSuccess"
    />

    <!-- ─── 知识块弹窗 ─── -->
    <el-dialog
      v-model="showChunks"
      :title="`知识块 — ${chunkDocTitle}`"
      width="650px"
    >
      <div v-loading="chunkLoading">
        <div v-if="chunks.length === 0" style="text-align: center; padding: 40px;">
          暂无知识块数据
        </div>
        <div v-else class="chunk-list">
          <div
            v-for="(chunk, idx) in chunks"
            :key="chunk.id"
            class="chunk-item"
          >
            <div class="chunk-header">
              <span class="chunk-index">#{{ idx + 1 }}</span>
              <span v-if="chunk.pageNum" class="chunk-page">第 {{ chunk.pageNum }} 页</span>
              <span class="chunk-time">{{ chunk.createdAt }}</span>
            </div>
            <p class="chunk-content">{{ chunk.content }}</p>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.knowledge-page {
  max-width: 1400px;
}

/* ─── 操作栏 ─── */
.page-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* ─── 表格卡片 ─── */
.table-card {
  border-radius: 8px;
}

.filename {
  font-weight: 500;
  color: #303133;
}

/* ─── 知识块列表 ─── */
.chunk-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chunk-item {
  background: #f5f7fa;
  border-radius: 6px;
  padding: 12px 16px;
}

.chunk-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.chunk-index {
  font-weight: 600;
  color: #409eff;
  font-size: 13px;
}

.chunk-page {
  font-size: 12px;
  color: #909399;
}

.chunk-time {
  font-size: 12px;
  color: #909399;
  margin-left: auto;
}

.chunk-content {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: #303133;
}
</style>
