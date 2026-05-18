<script setup lang="ts">
/**
 * 资源卡片组件
 * 备用组件，可在卡片布局和表格布局间切换时使用。
 */
import type { ResourceItem } from '@/api/resource'

const props = defineProps<{
  resource: ResourceItem
}>()

const emit = defineEmits<{
  viewDetail: [id: number]
  approve: [id: number]
  reject: [id: number]
  needModify: [id: number]
  regenerate: [id: number]
}>()

const resourceTypeLabels: Record<string, string> = {
  document: '讲解文档',
  mind_map: '思维导图',
  exercise: '练习题',
  code_case: '代码案例',
  video_script: '视频脚本',
  ppt_outline: 'PPT 大纲',
  reading: '拓展阅读'
}

const reviewStatusLabels: Record<string, string> = {
  pending: '待审核',
  auto_passed: '自动通过',
  approved: '人工通过',
  rejected: '已驳回',
  need_modify: '需修改'
}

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

function riskColor(risk: string): string {
  if (risk === 'low') return '#67c23a'
  if (risk === 'medium') return '#e6a23c'
  return '#f56c6c'
}
</script>

<template>
  <el-card shadow="hover" class="resource-card">
    <div class="card-body">
      <div class="card-header">
        <el-tag size="small" type="info" effect="plain">
          {{ resourceTypeLabels[resource.resourceType] || resource.resourceType }}
        </el-tag>
        <el-tag :type="reviewTagType(resource.reviewStatus)" size="small">
          {{ reviewStatusLabels[resource.reviewStatus] || resource.reviewStatus }}
        </el-tag>
      </div>

      <h4 class="card-title">{{ resource.title }}</h4>

      <div class="card-meta">
        <span>{{ resource.courseName }}</span>
        <span>生成：{{ resource.studentName }}</span>
        <span>{{ resource.createdAt }}</span>
      </div>

      <div class="card-scores">
        <span class="score-item">
          安全评分：
          <span :style="{ color: resource.safetyScore >= 80 ? '#67c23a' : '#e6a23c', fontWeight: 600 }">
            {{ resource.safetyScore }}
          </span>
        </span>
        <span class="score-item" :style="{ color: riskColor(resource.hallucinationRisk) }">
          幻觉风险：{{ resource.hallucinationRisk === 'low' ? '低' : resource.hallucinationRisk === 'medium' ? '中' : '高' }}
        </span>
      </div>

      <div class="card-actions">
        <el-button text type="primary" size="small" @click="emit('viewDetail', resource.id)">查看详情</el-button>
        <el-button v-if="resource.reviewStatus === 'pending'" text type="success" size="small" @click="emit('approve', resource.id)">通过</el-button>
        <el-button v-if="resource.reviewStatus === 'pending'" text type="danger" size="small" @click="emit('reject', resource.id)">驳回</el-button>
        <el-button v-if="resource.reviewStatus === 'pending' || resource.reviewStatus === 'need_modify'" text type="warning" size="small" @click="emit('needModify', resource.id)">要求修改</el-button>
        <el-button text type="primary" size="small" @click="emit('regenerate', resource.id)">重新生成</el-button>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.resource-card {
  border-radius: 8px;
  transition: transform 0.2s;
}
.resource-card:hover {
  transform: translateY(-2px);
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.card-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #909399;
}

.card-scores {
  display: flex;
  gap: 20px;
  font-size: 13px;
}

.score-item {
  color: #606266;
}

.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  border-top: 1px solid #f0f0f0;
  padding-top: 10px;
}
</style>
