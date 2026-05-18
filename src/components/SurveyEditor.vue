<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Question } from '@/api/onboarding'
import { getSurveyDetailApi, updateSurveyApi, createSurveyApi, deleteQuestionApi, reorderQuestionsApi } from '@/api/onboarding'
import QuestionEditor from './QuestionEditor.vue'

const props = defineProps<{
  visible: boolean
  surveyId: number | null
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  saved: []
}>()

const loading = ref(false)
const saving = ref(false)
const editingSurveyId = ref<number | string | null>(null)

const form = reactive({
  title: '',
  description: '',
  target_role: 'student',
  target_course_id: 0 as number | string,
  is_default: false
})

const questions = ref<Question[]>([])
const nextStep = computed(() => questions.value.length + 1)

// QuestionEditor state
const questionEditorVisible = ref(false)
const editingQuestion = ref<Question | null>(null)
const editorSurveyId = ref<number | string>(0)

watch(() => props.visible, async (val) => {
  if (val) {
    editingSurveyId.value = props.surveyId
    if (props.surveyId) {
      loading.value = true
      const detail = await getSurveyDetailApi(props.surveyId)
      if (detail) {
        form.title = detail.title
        form.description = detail.description
        form.target_role = detail.target_role
        form.target_course_id = detail.target_course_id
        form.is_default = detail.is_default
        questions.value = [...detail.questions].sort((a, b) => a.step - b.step)
      }
      loading.value = false
    } else {
      form.title = ''
      form.description = ''
      form.target_role = 'student'
      form.target_course_id = 0
      form.is_default = false
      questions.value = []
    }
  }
})

function close() {
  emit('update:visible', false)
}

async function handleSave() {
  if (!form.title) {
    ElMessage.warning('请输入问卷标题')
    return
  }
  saving.value = true
  try {
    if (editingSurveyId.value) {
      await updateSurveyApi(editingSurveyId.value, {
        title: form.title,
        description: form.description,
        target_role: form.target_role,
        target_course_id: String(form.target_course_id),
        is_default: form.is_default
      })
    } else {
      const created = await createSurveyApi({
        title: form.title,
        description: form.description,
        target_role: form.target_role,
        target_course_id: String(form.target_course_id)
      })
      editingSurveyId.value = created.id
    }
    ElMessage.success('问卷已保存')
    emit('saved')
  } catch {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

// ─── 问题操作 ───
function openAddQuestion() {
  if (!editingSurveyId.value) {
    ElMessage.warning('请先保存问卷基本信息')
    return
  }
  editingQuestion.value = null
  editorSurveyId.value = editingSurveyId.value
  questionEditorVisible.value = true
}

function openEditQuestion(q: Question) {
  editingQuestion.value = q
  editorSurveyId.value = q.survey_id
  questionEditorVisible.value = true
}

async function handleDeleteQuestion(q: Question) {
  try {
    await ElMessageBox.confirm('确认删除该题目？', '提示', { type: 'warning' })
  } catch {
    return
  }
  try {
    await deleteQuestionApi(q.id)
    questions.value = questions.value.filter(item => item.id !== q.id)
    // Re-number steps
    questions.value.forEach((item, idx) => { item.step = idx + 1 })
    if (editingSurveyId.value) {
      await reorderQuestionsApi(editingSurveyId.value, questions.value.map(item => item.id))
    }
    ElMessage.success('题目已删除')
  } catch {
    ElMessage.error('删除失败')
  }
}

async function moveQuestion(idx: number, direction: -1 | 1) {
  const target = idx + direction
  if (target < 0 || target >= questions.value.length) return
  // Swap positions
  ;[questions.value[idx], questions.value[target]] = [questions.value[target], questions.value[idx]]
  // Re-number steps
  questions.value.forEach((item, i) => { item.step = i + 1 })
  // Sync to mock
  if (editingSurveyId.value) {
    await reorderQuestionsApi(editingSurveyId.value, questions.value.map(q => q.id))
  }
}

function onQuestionSaved() {
  if (editingSurveyId.value) {
    getSurveyDetailApi(editingSurveyId.value).then(detail => {
      if (detail) {
        questions.value = [...detail.questions].sort((a, b) => a.step - b.step)
      }
    })
  }
}

function getTypeLabel(type: string): string {
  const map: Record<string, string> = { single: '单选', multi: '多选', skill_matrix: '矩阵', text: '文本', scale: '量表' }
  return map[type] || type
}
</script>

<template>
  <el-drawer
    :model-value="props.visible"
    @update:model-value="emit('update:visible', $event)"
    :title="surveyId ? '编辑问卷' : '创建问卷'"
    size="600px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <template v-if="loading">
      <el-skeleton :rows="6" animated />
    </template>
    <template v-else>
      <el-form :model="form" label-width="100px" label-position="top">
        <el-form-item label="问卷标题">
          <el-input v-model="form.title" placeholder="请输入问卷标题" />
        </el-form-item>
        <el-form-item label="问卷描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入问卷描述" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="目标角色">
              <el-select v-model="form.target_role" disabled>
                <el-option label="学生" value="student" />
                <el-option label="教师" value="teacher" />
                <el-option label="管理员" value="admin" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关联课程 ID">
              <el-input-number v-model="form.target_course_id" :min="0" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="设为默认问卷">
          <el-switch v-model="form.is_default" />
        </el-form-item>
      </el-form>

      <el-divider />

      <!-- 题目列表 -->
      <div class="section-header">
        <span class="section-title">题目列表 ({{ questions.length }})</span>
        <el-button type="primary" size="small" @click="openAddQuestion">+ 添加题目</el-button>
      </div>

      <template v-if="questions.length === 0">
        <el-empty description="暂无题目" :image-size="80" />
      </template>
      <div v-else class="question-list">
        <div v-for="(q, idx) in questions" :key="q.id" class="question-item">
          <div class="question-info">
            <span class="q-step">第{{ q.step }}步</span>
            <el-tag size="small" type="info">{{ getTypeLabel(q.type) }}</el-tag>
            <span class="q-title">{{ q.title }}</span>
            <el-tag v-if="q.required" size="small" type="danger">必填</el-tag>
            <el-tag v-else size="small" type="info">选填</el-tag>
          </div>
          <div class="question-actions">
            <el-button text size="small" :disabled="idx === 0" @click="moveQuestion(idx, -1)">上移</el-button>
            <el-button text size="small" :disabled="idx === questions.length - 1" @click="moveQuestion(idx, 1)">下移</el-button>
            <el-button text type="primary" size="small" @click="openEditQuestion(q)">编辑</el-button>
            <el-button text type="danger" size="small" @click="handleDeleteQuestion(q)">删除</el-button>
          </div>
        </div>
      </div>
    </template>

    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" :loading="saving" @click="handleSave">保存问卷</el-button>
    </template>

    <QuestionEditor
      :visible="questionEditorVisible"
      :question="editingQuestion"
      :survey-id="editorSurveyId"
      :next-step="nextStep"
      @update:visible="questionEditorVisible = $event"
      @saved="onQuestionSaved"
    />
  </el-drawer>
</template>

<style scoped>
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}
.question-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.question-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  background: #f5f7fa;
  border-radius: 6px;
  transition: background 0.2s;
}
.question-item:hover {
  background: #ecf5ff;
}
.question-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}
.q-step {
  font-weight: 600;
  color: #409eff;
  white-space: nowrap;
}
.q-title {
  font-size: 14px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.question-actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}
</style>
