<script setup lang="ts">
import { ref, watch } from 'vue'
import type { ProfileMapping } from '@/api/onboarding'

const props = defineProps<{ modelValue: ProfileMapping | null }>()
const emit = defineEmits<{ 'update:modelValue': [value: ProfileMapping] }>()

const resourceOptions = [
  { label: '文档', value: 'document' },
  { label: '思维导图', value: 'mind_map' },
  { label: '练习题', value: 'exercise' },
  { label: '代码案例', value: 'code_case' },
  { label: '视频脚本', value: 'video_script' },
  { label: 'PPT 大纲', value: 'ppt_outline' },
  { label: '阅读材料', value: 'reading' }
]

const form = ref<ProfileMapping>({
  target_course: '',
  learning_preferences: [],
  cognitive_style: [],
  resource_preference: [],
  weaknesses: [],
  learning_goals: [],
  weight: 0
})

watch(() => props.modelValue, (val) => {
  if (val) form.value = { ...val }
  else form.value = { target_course: '', learning_preferences: [], cognitive_style: [], resource_preference: [], weaknesses: [], learning_goals: [], weight: 0 }
}, { immediate: true })

function emitChange() {
  emit('update:modelValue', { ...form.value })
}
</script>

<template>
  <el-form label-width="100px" size="small" label-position="top">
    <el-form-item label="目标课程">
      <el-input v-model="form.target_course" placeholder="课程标识符，如 python_101" @input="emitChange" />
    </el-form-item>

    <el-form-item label="学习偏好">
      <el-select v-model="form.learning_preferences" multiple allow-create filterable placeholder="输入后回车添加" @change="emitChange" />
    </el-form-item>

    <el-form-item label="认知风格">
      <el-select v-model="form.cognitive_style" multiple allow-create filterable placeholder="输入后回车添加" @change="emitChange" />
    </el-form-item>

    <el-form-item label="资源偏好">
      <el-select v-model="form.resource_preference" multiple placeholder="选择资源类型" @change="emitChange">
        <el-option v-for="item in resourceOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>

    <el-form-item label="薄弱项">
      <el-select v-model="form.weaknesses" multiple allow-create filterable placeholder="输入后回车添加" @change="emitChange" />
    </el-form-item>

    <el-form-item label="学习目标">
      <el-select v-model="form.learning_goals" multiple allow-create filterable placeholder="输入后回车添加" @change="emitChange" />
    </el-form-item>

    <el-form-item label="权重">
      <el-slider v-model="form.weight" :min="0" :max="1" :step="0.05" @change="emitChange" />
    </el-form-item>
  </el-form>
</template>
