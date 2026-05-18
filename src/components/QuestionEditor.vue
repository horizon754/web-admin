<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { Question, OptionItem, MatrixItem, ProfileMapping } from '@/api/onboarding'
import { createQuestionApi, updateQuestionApi, createOptionApi, updateOptionApi, deleteOptionApi } from '@/api/onboarding'
import ProfileMappingEditor from './ProfileMappingEditor.vue'

const props = defineProps<{
  visible: boolean
  question: Question | null
  surveyId: number | string
  nextStep: number
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  saved: []
}>()

const saving = ref(false)

const typeOptions = [
  { label: '单选', value: 'single' },
  { label: '多选', value: 'multi' },
  { label: '技能矩阵', value: 'skill_matrix' },
  { label: '文本', value: 'text' },
  { label: '量表', value: 'scale' }
]

const form = reactive({
  title: '',
  subtitle: '',
  type: 'single' as Question['type'],
  required: true,
  step: 1
})

const options = ref<OptionItem[]>([])
const matrixItems = ref<MatrixItem[]>([])

// Scale config (stored locally, not persisted to Question type)
const scaleMin = ref(0)
const scaleMax = ref(10)
const scaleStep = ref(1)

// Profile mapping dialog
const mappingDialogVisible = ref(false)
const editingMapping = ref<ProfileMapping | null>(null)
const editingOptionIndex = ref(-1)

watch(() => props.visible, (val) => {
  if (val && props.question) {
    form.title = props.question.title
    form.subtitle = props.question.subtitle
    form.type = props.question.type
    form.required = props.question.required
    form.step = props.question.step
    options.value = props.question.options.map(o => ({ ...o, profile_mapping: o.profile_mapping ? { ...o.profile_mapping } : undefined }))
    matrixItems.value = props.question.matrix_items ? props.question.matrix_items.map(m => ({ ...m, levels: [...m.levels] })) : []
  } else if (val && !props.question) {
    form.title = ''
    form.subtitle = ''
    form.type = 'single'
    form.required = true
    form.step = props.nextStep
    options.value = []
    matrixItems.value = []
    scaleMin.value = 0
    scaleMax.value = 10
    scaleStep.value = 1
  }
})

function close() {
  emit('update:visible', false)
}

async function handleSave() {
  if (!form.title) {
    ElMessage.warning('请输入题目标题')
    return
  }
  if ((form.type === 'single' || form.type === 'multi') && options.value.length === 0) {
    ElMessage.warning('请至少添加一个选项')
    return
  }
  if (form.type === 'skill_matrix' && matrixItems.value.length === 0) {
    ElMessage.warning('请至少添加一个矩阵项')
    return
  }

  saving.value = true
  try {
    if (props.question) {
      const payload: Record<string, any> = { ...form }
      if (form.type === 'scale') {
        payload.scale_min = scaleMin.value
        payload.scale_max = scaleMax.value
        payload.scale_step = scaleStep.value
      }
      if (form.type === 'skill_matrix') {
        payload.matrix_items = matrixItems.value
      }
      await updateQuestionApi(props.question.id, payload)
      // Sync options
      const existingIds = new Set(props.question.options.map(o => o.id))
      for (const opt of options.value) {
        if (existingIds.has(opt.id)) {
          await updateOptionApi(opt.id, {
            label: opt.label,
            value: opt.value,
            description: opt.description,
            color: opt.color,
            sort_order: opt.sort_order,
            profile_mapping: opt.profile_mapping
          })
        } else {
          await createOptionApi(props.question.id, toOptionBody(opt))
        }
      }
      // Delete removed options
      const currentIds = new Set(options.value.map(o => o.id))
      for (const old of props.question.options) {
        if (!currentIds.has(old.id)) {
          await deleteOptionApi(old.id)
        }
      }
    } else {
      const payload: Record<string, any> = { ...form }
      if (form.type === 'single' || form.type === 'multi') {
        payload.options = options.value.map(toOptionBody)
      } else if (form.type === 'skill_matrix') {
        payload.matrix_items = matrixItems.value
      } else if (form.type === 'scale') {
        payload.scale_min = scaleMin.value
        payload.scale_max = scaleMax.value
        payload.scale_step = scaleStep.value
      }
      await createQuestionApi(props.surveyId, payload)
    }
    ElMessage.success(props.question ? '题目已更新' : '题目已创建')
    emit('saved')
    close()
  } catch {
    ElMessage.error('操作失败')
  } finally {
    saving.value = false
  }
}

function toOptionBody(opt: OptionItem) {
  return {
    label: opt.label,
    value: opt.value,
    description: opt.description,
    sort_order: opt.sort_order,
    icon: opt.icon,
    color: opt.color,
    profile_mapping: opt.profile_mapping
  }
}

// ─── 选项操作 ───
function addOption() {
  const maxSort = options.value.reduce((max, o) => Math.max(max, o.sort_order || 0), 0)
  options.value.push({
    id: -(Date.now()),
    question_id: props.question?.id || 0,
    label: '',
    value: '',
    description: '',
    icon: '',
    color: '#409eff',
    sort_order: maxSort + 1,
    profile_mapping: undefined
  })
}

function removeOption(idx: number) {
  options.value.splice(idx, 1)
}

function openMapping(idx: number) {
  editingOptionIndex.value = idx
  editingMapping.value = options.value[idx].profile_mapping
    ? { ...options.value[idx].profile_mapping! }
    : { target_course: '', learning_preferences: [], cognitive_style: [], resource_preference: [], weaknesses: [], learning_goals: [], weight: 0 }
  mappingDialogVisible.value = true
}

function saveMapping() {
  if (editingOptionIndex.value >= 0 && editingMapping.value) {
    options.value[editingOptionIndex.value].profile_mapping = { ...editingMapping.value }
  }
  mappingDialogVisible.value = false
}

// ─── 矩阵项操作 ───
function addMatrixItem() {
  matrixItems.value.push({ key: '', label: '', levels: ['初级', '中级', '高级'] })
}

function removeMatrixItem(idx: number) {
  matrixItems.value.splice(idx, 1)
}
</script>

<template>
  <el-dialog
    :model-value="props.visible"
    @update:model-value="emit('update:visible', $event)"
    :title="question ? '编辑题目' : '添加题目'"
    width="680px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <el-form :model="form" label-width="80px">
      <el-form-item label="题型">
        <el-select v-model="form.type" :disabled="!!question">
          <el-option v-for="t in typeOptions" :key="t.value" :label="t.label" :value="t.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="标题">
        <el-input v-model="form.title" placeholder="请输入题目标题" />
      </el-form-item>

      <el-form-item label="副标题">
        <el-input v-model="form.subtitle" placeholder="请输入副标题（可选）" />
      </el-form-item>

      <el-form-item label="必填">
        <el-switch v-model="form.required" />
      </el-form-item>

      <!-- 单选 / 多选：选项列表 -->
      <template v-if="form.type === 'single' || form.type === 'multi'">
        <el-form-item label="选项">
          <div class="options-wrap">
            <div v-for="(opt, idx) in options" :key="opt.id" class="option-row">
              <el-input v-model="opt.label" placeholder="标签" style="width:130px" />
              <el-input v-model="opt.value" placeholder="值" style="width:110px" />
              <el-input v-model="opt.description" placeholder="描述" style="width:130px" />
              <el-color-picker v-model="opt.color" size="small" />
              <el-button text type="primary" size="small" @click="openMapping(idx)">映射</el-button>
              <el-button text type="danger" size="small" @click="removeOption(idx)">×</el-button>
            </div>
            <el-button size="small" @click="addOption">+ 添加选项</el-button>
          </div>
        </el-form-item>
      </template>

      <!-- 技能矩阵 -->
      <template v-if="form.type === 'skill_matrix'">
        <el-form-item label="矩阵项">
          <div class="matrix-wrap">
            <div v-for="(item, idx) in matrixItems" :key="idx" class="matrix-row">
              <el-input v-model="item.key" placeholder="键名" style="width:100px" />
              <el-input v-model="item.label" placeholder="标签" style="width:130px" />
              <el-select v-model="item.levels" multiple allow-create filterable placeholder="等级" style="width:240px">
                <template #tag="{ tag }">
                  <el-tag size="small">{{ tag }}</el-tag>
                </template>
              </el-select>
              <el-button text type="danger" size="small" @click="removeMatrixItem(idx)">×</el-button>
            </div>
            <el-button size="small" @click="addMatrixItem">+ 添加矩阵项</el-button>
          </div>
        </el-form-item>
      </template>

      <!-- 量表 -->
      <template v-if="form.type === 'scale'">
        <el-form-item label="范围">
          <div class="scale-config">
            <el-input-number v-model="scaleMin" :min="0" size="small" />
            <span class="mx-2">至</span>
            <el-input-number v-model="scaleMax" :min="1" size="small" />
            <span class="mx-2">步长</span>
            <el-input-number v-model="scaleStep" :min="0.1" :step="0.1" size="small" />
          </div>
        </el-form-item>
      </template>
    </el-form>

    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
    </template>

    <!-- 画像映射编辑器对话框 -->
    <el-dialog v-model="mappingDialogVisible" title="编辑画像映射" width="520px" append-to-body destroy-on-close>
      <ProfileMappingEditor v-if="editingMapping" v-model="editingMapping" />
      <template #footer>
        <el-button @click="mappingDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveMapping">保存映射</el-button>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<style scoped>
.options-wrap, .matrix-wrap {
  width: 100%;
}
.option-row {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
  align-items: center;
  flex-wrap: wrap;
}
.matrix-row {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
  align-items: center;
}
.scale-config {
  display: flex;
  align-items: center;
  gap: 8px;
}
.mx-2 {
  margin: 0 4px;
  color: #909399;
}
</style>
