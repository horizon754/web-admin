<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Upload as UploadIcon } from '@element-plus/icons-vue'
import type { Course } from '@/api/course'
import { uploadCourseDocumentApi } from '@/api/course'

const props = defineProps<{
  modelValue: boolean       // 弹窗可见性（v-model）
  courses: Course[]         // 课程下拉选项
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  success: []
}>()

// ─── 表单数据 ───
const selectedCourseId = ref<number | undefined>(undefined)
const selectedFile = ref<File | null>(null)
const uploading = ref(false)
const fileInputRef = ref<HTMLInputElement>()

// 关闭弹窗
function handleClose() {
  if (uploading.value) return
  emit('update:modelValue', false)
}

// 选择文件
function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files && input.files.length > 0) {
    selectedFile.value = input.files[0]
  }
}

// 移除文件
function handleRemove() {
  selectedFile.value = null
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

// 打开文件选择器
function openFilePicker() {
  fileInputRef.value?.click()
}

// 提交上传
async function handleUpload() {
  if (!selectedCourseId.value) {
    ElMessage.warning('请选择所属课程')
    return
  }
  if (!selectedFile.value) {
    ElMessage.warning('请选择要上传的文件')
    return
  }

  uploading.value = true
  try {
    await uploadCourseDocumentApi(selectedFile.value, selectedCourseId.value)
    ElMessage.success('上传成功')
    handleRemove()
    selectedCourseId.value = undefined
    emit('success')
    emit('update:modelValue', false)
  } catch {
    ElMessage.error('上传失败')
  } finally {
    uploading.value = false
  }
}
</script>

<template>
  <el-dialog
    :model-value="modelValue"
    title="上传课程资料"
    width="480px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form label-width="80px">
      <!-- 课程选择 -->
      <el-form-item label="所属课程">
        <el-select
          v-model="selectedCourseId"
          placeholder="请选择课程"
          style="width: 100%"
        >
          <el-option
            v-for="c in courses"
            :key="c.id"
            :label="c.name"
            :value="c.id"
          />
        </el-select>
      </el-form-item>

      <!-- 文件选择 -->
      <el-form-item label="选择文件">
        <input
          ref="fileInputRef"
          type="file"
          accept=".pdf,.doc,.docx,.md,.ppt,.pptx,.txt"
          style="display: none"
          @change="handleFileChange"
        />

        <!-- 未选择文件：显示拖拽框 -->
        <div
          v-if="!selectedFile"
          class="upload-placeholder"
          @click="openFilePicker"
        >
          <el-icon :size="32" color="#909399"><UploadIcon /></el-icon>
          <p>点击选择文件</p>
          <span class="upload-hint">支持 PDF、Word、Markdown、PPT、TXT</span>
        </div>

        <!-- 已选择文件 -->
        <div v-else class="file-selected">
          <el-tag closable size="large" @close="handleRemove">
            {{ selectedFile.name }}
          </el-tag>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleClose" :disabled="uploading">取消</el-button>
      <el-button type="primary" :loading="uploading" @click="handleUpload">
        {{ uploading ? '上传中...' : '上传' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.upload-placeholder {
  width: 100%;
  min-height: 120px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.3s;
}

.upload-placeholder:hover {
  border-color: #409eff;
}

.upload-placeholder p {
  margin: 8px 0 4px;
  color: #606266;
  font-size: 14px;
}

.upload-hint {
  color: #909399;
  font-size: 12px;
}

.file-selected {
  width: 100%;
  min-height: 40px;
  display: flex;
  align-items: center;
}
</style>
