<script setup lang="ts">
import { ref } from 'vue'
import { User, Document, Monitor, TrendCharts } from '@element-plus/icons-vue'

// ─── mock 统计卡片数据 ───
const statsCards = [
  { label: '学生总数', value: '128', icon: User, color: '#409eff' },
  { label: '已生成资源', value: '356', icon: Document, color: '#67c23a' },
  { label: '今日智能体任务', value: '28', icon: Monitor, color: '#e6a23c' },
  { label: '平均练习正确率', value: '76%', icon: TrendCharts, color: '#f56c6c' }
]

// ─── mock 进度数据 ───
const progresses = [
  { label: '学习路径完成率', percentage: 68, status: 'success' as const },
  { label: '智能体任务成功率', percentage: 94, status: 'success' as const },
  { label: '知识库索引完成率', percentage: 86, status: 'success' as const }
]

// ─── mock 薄弱知识点排行 ───
const weakPoints = ref([
  { rank: 1, name: '微积分——泰勒展开', studentCount: 42, avgErrorRate: '68%', trend: 'up' },
  { rank: 2, name: '线性代数——特征向量', studentCount: 38, avgErrorRate: '61%', trend: 'up' },
  { rank: 3, name: '概率论——贝叶斯公式', studentCount: 35, avgErrorRate: '57%', trend: 'down' },
  { rank: 4, name: '数据结构——红黑树', studentCount: 29, avgErrorRate: '52%', trend: 'up' },
  { rank: 5, name: '操作系统——死锁检测', studentCount: 24, avgErrorRate: '48%', trend: 'down' }
])

// ─── mock 最近智能体任务 ───
const agentTasks = ref([
  { id: 'AT-001', type: '资源生成', status: 'completed', progress: 100, time: '2026-05-14 09:30' },
  { id: 'AT-002', type: '学习路径规划', status: 'running', progress: 65, time: '2026-05-14 10:15' },
  { id: 'AT-003', type: '知识点诊断', status: 'completed', progress: 100, time: '2026-05-14 08:00' },
  { id: 'AT-004', type: '作业批改', status: 'running', progress: 42, time: '2026-05-14 11:00' },
  { id: 'AT-005', type: '资源审核', status: 'pending', progress: 0, time: '2026-05-14 11:30' }
])

// 状态对应的 tag 类型
function statusType(status: string) {
  const map: Record<string, string> = {
    completed: 'success',
    running: 'warning',
    pending: 'info'
  }
  return map[status] || 'info'
}

// 状态中文名
function statusLabel(status: string) {
  const map: Record<string, string> = {
    completed: '已完成',
    running: '进行中',
    pending: '等待中'
  }
  return map[status] || status
}

// 趋势箭头
function trendIcon(trend: string) {
  return trend === 'up' ? '↑' : '↓'
}

function trendColor(trend: string) {
  return trend === 'up' ? '#f56c6c' : '#67c23a'
}
</script>

<template>
  <div class="dashboard">
    <!-- ─── 统计卡片 ─── -->
    <el-row :gutter="20" class="stat-row">
      <el-col v-for="card in statsCards" :key="card.label" :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-card__inner">
            <div class="stat-card__info">
              <p class="stat-card__label">{{ card.label }}</p>
              <p class="stat-card__value">{{ card.value }}</p>
            </div>
            <el-icon :size="48" :color="card.color">
              <component :is="card.icon" />
            </el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- ─── 进度模块 ─── -->
    <el-row :gutter="20" class="progress-row">
      <el-col v-for="item in progresses" :key="item.label" :span="8">
        <el-card shadow="hover" class="progress-card">
          <h3 class="section-title">{{ item.label }}</h3>
          <el-progress
            :percentage="item.percentage"
            :status="item.percentage >= 80 ? 'success' : 'warning'"
            :stroke-width="16"
            :text-inside="true"
          />
          <p class="progress-hint">
            {{ item.percentage >= 80 ? '情况良好' : '有待提升' }}
          </p>
        </el-card>
      </el-col>
    </el-row>

    <!-- ─── 底部表格 ─── -->
    <el-row :gutter="20" class="table-row">
      <!-- 薄弱知识点排行 -->
      <el-col :span="12">
        <el-card shadow="hover">
          <h3 class="section-title">热门薄弱知识点排行</h3>
          <el-table :data="weakPoints" stripe style="width: 100%" size="small">
            <el-table-column label="排名" width="60" align="center">
              <template #default="{ $index }">{{ $index + 1 }}</template>
            </el-table-column>
            <el-table-column prop="name" label="知识点" min-width="160" />
            <el-table-column prop="studentCount" label="人数" width="70" align="center" />
            <el-table-column prop="avgErrorRate" label="错误率" width="80" align="center" />
            <el-table-column label="趋势" width="60" align="center">
              <template #default="{ row }">
                <span :style="{ color: trendColor(row.trend), fontWeight: 'bold' }">
                  {{ trendIcon(row.trend) }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <!-- 最近智能体任务 -->
      <el-col :span="12">
        <el-card shadow="hover">
          <h3 class="section-title">最近智能体任务</h3>
          <el-table :data="agentTasks" stripe style="width: 100%" size="small">
            <el-table-column prop="id" label="任务 ID" width="80" />
            <el-table-column prop="type" label="类型" width="110" />
            <el-table-column prop="time" label="时间" width="150" />
            <el-table-column label="状态" width="80" align="center">
              <template #default="{ row }">
                <el-tag :type="statusType(row.status)" size="small">
                  {{ statusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="进度" width="130">
              <template #default="{ row }">
                <el-progress
                  :percentage="row.progress"
                  :stroke-width="10"
                  style="max-width: 100px;"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.dashboard {
  max-width: 1400px;
}

/* 统计卡片 */
.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
}

.stat-card__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-card__label {
  font-size: 14px;
  color: #909399;
  margin: 0 0 8px 0;
}

.stat-card__value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

/* 进度模块 */
.progress-row {
  margin-bottom: 20px;
}

.progress-card {
  border-radius: 8px;
}

.progress-hint {
  font-size: 13px;
  color: #909399;
  margin: 12px 0 0 0;
}

/* 通用标题 */
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 16px 0;
  padding-left: 10px;
  border-left: 3px solid #409eff;
}

/* 底部表格行 */
.table-row {
  margin-bottom: 0;
}
</style>
