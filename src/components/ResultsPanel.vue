<template>
  <div class="results-panel">
    <div class="panel-header">
      <h2>结果面板</h2>
      <div class="panel-actions">
        <button 
          class="btn btn-secondary btn-sm"
          :class="{ 'btn-primary': experimentStore.comparisonMode }"
          @click="toggleComparisonMode"
        >
          {{ experimentStore.comparisonMode ? '退出对比' : '🔍 对比模式' }}
        </button>
        <button 
          class="btn btn-success btn-sm"
          @click="exportReport"
          :disabled="!experimentStore.currentExperiment"
        >
          📄 导出报告
        </button>
      </div>
    </div>
    
    <div class="results-content">
      <!-- 对比模式提示 -->
      <div 
        v-if="experimentStore.comparisonMode"
        style="background-color: rgba(139, 92, 246, 0.1); border: 1px solid rgba(139, 92, 246, 0.3); border-radius: var(--radius); padding: 12px; margin-bottom: 16px;"
      >
        <strong>对比模式：</strong>请从左侧选择2个实验进行对比
        <div style="margin-top: 8px;">
          已选择: {{ experimentStore.selectedExperimentsForComparison.length }}/2
          <button 
            v-if="experimentStore.selectedExperimentsForComparison.length === 2"
            class="btn btn-primary btn-sm"
            style="margin-left: 8px;"
            @click="performComparison"
          >
            开始对比
          </button>
        </div>
      </div>
      
      <!-- 对比结果 -->
      <div v-if="comparisonResult" class="comparison-panel">
        <h3>📊 对比结果</h3>
        <div v-if="comparisonResult.differences.length === 0">
          <p style="color: var(--text-secondary); text-align: center; padding: 20px;">
            两个实验完全相同
          </p>
        </div>
        <div v-else>
          <div 
            v-for="(diff, index) in comparisonResult.differences" 
            :key="index"
            class="comparison-item"
          >
            <div class="comparison-field">{{ diff.field }}</div>
            <div class="comparison-values">
              <div class="comparison-value old" v-if="diff.value1">
                <strong>实验1:</strong><br>
                {{ diff.value1 || '(空)' }}
              </div>
              <div class="comparison-value new" v-if="diff.value2">
                <strong>实验2:</strong><br>
                {{ diff.value2 || '(空)' }}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 实验统计信息 -->
      <template v-if="experimentStore.currentExperiment && !experimentStore.comparisonMode">
        <div class="stats-section">
          <h3>📈 实验统计</h3>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">{{ experimentStore.currentExperiment.steps.length }}</div>
              <div class="stat-label">总步骤</div>
            </div>
            <div class="stat-item">
              <div class="stat-value" style="color: var(--success-color);">
                {{ getStepCountByStatus('success') }}
              </div>
              <div class="stat-label">已完成</div>
            </div>
            <div class="stat-item">
              <div class="stat-value" style="color: var(--danger-color);">
                {{ getStepCountByStatus('failed') }}
              </div>
              <div class="stat-label">失败</div>
            </div>
            <div class="stat-item">
              <div class="stat-value" style="color: var(--warning-color);">
                {{ getStepCountByStatus('pending') }}
              </div>
              <div class="stat-label">待完成</div>
            </div>
          </div>
        </div>
        
        <!-- 结论部分 -->
        <div class="conclusion-section">
          <h3>💡 实验结论</h3>
          <textarea 
            v-model="experimentStore.currentExperiment.conclusion"
            placeholder="记录实验结论、心得体会、遇到的问题和解决方案..."
            @change="saveExperiment"
          ></textarea>
        </div>
        
        <!-- 标签部分 -->
        <div class="tags-section">
          <h3>🏷️ 标签</h3>
          <div class="tags-container">
            <span 
              v-for="(tag, index) in experimentStore.currentExperiment.tags" 
              :key="index"
              class="tag"
            >
              {{ tag }}
              <span class="tag-remove" @click="removeTag(index)">×</span>
            </span>
            <input 
              v-model="newTag"
              class="tag-input"
              placeholder="添加标签"
              @keyup.enter="addTag"
            />
          </div>
        </div>
        
        <!-- 时间信息 -->
        <div style="padding: 16px; background-color: var(--card-bg); border-radius: var(--radius);">
          <h3 style="font-size: 1rem; font-weight: 600; margin-bottom: 12px;">📅 时间信息</h3>
          <div style="font-size: 0.875rem; color: var(--text-secondary);">
            <p>创建时间: {{ formatDate(experimentStore.currentExperiment.createdAt) }}</p>
            <p>更新时间: {{ formatDate(experimentStore.currentExperiment.updatedAt) }}</p>
          </div>
        </div>
      </template>
      
      <!-- 空状态 -->
      <div v-if="!experimentStore.currentExperiment && !experimentStore.comparisonMode" class="empty-state" style="margin-top: 40px;">
        <div class="empty-state-icon">📋</div>
        <h3>选择一个实验</h3>
        <p>查看实验统计、结论和导出报告</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useExperimentStore } from '../stores/experimentStore'
import type { ExperimentComparison } from '../types'

const experimentStore = useExperimentStore()
const newTag = ref('')
const comparisonResult = ref<ExperimentComparison | null>(null)

const getStepCountByStatus = (status: string): number => {
  if (!experimentStore.currentExperiment) return 0
  return experimentStore.currentExperiment.steps.filter(step => step.status === status).length
}

const saveExperiment = () => {
  if (experimentStore.currentExperiment) {
    experimentStore.updateExperiment(
      experimentStore.currentExperiment.id,
      experimentStore.currentExperiment
    )
    experimentStore.saveToStorage()
  }
}

const addTag = () => {
  if (newTag.value.trim() && experimentStore.currentExperiment) {
    if (!experimentStore.currentExperiment.tags.includes(newTag.value.trim())) {
      experimentStore.currentExperiment.tags.push(newTag.value.trim())
      saveExperiment()
    }
    newTag.value = ''
  }
}

const removeTag = (index: number) => {
  if (experimentStore.currentExperiment) {
    experimentStore.currentExperiment.tags.splice(index, 1)
    saveExperiment()
  }
}

const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const toggleComparisonMode = () => {
  experimentStore.toggleComparisonMode()
  comparisonResult.value = null
}

const performComparison = () => {
  comparisonResult.value = experimentStore.compareExperiments()
}

const exportReport = () => {
  if (!experimentStore.currentExperiment) return
  
  const exp = experimentStore.currentExperiment
  const course = experimentStore.courses.find(c => c.id === exp.courseId)
  
  let report = `# ${exp.title}\n\n`
  report += `**课程**: ${course?.name || '未知课程'}\n`
  report += `**状态**: ${getStatusText(exp.status)}\n`
  report += `**创建时间**: ${formatDate(exp.createdAt)}\n`
  report += `**更新时间**: ${formatDate(exp.updatedAt)}\n`
  report += `**标签**: ${exp.tags.join(', ') || '无'}\n\n`
  
  report += `## 实验描述\n\n${exp.description || '暂无描述'}\n\n`
  
  report += `## 实验步骤\n\n`
  exp.steps.forEach((step, index) => {
    report += `### 步骤 ${index + 1}: ${step.title || '未命名步骤'}\n\n`
    report += `**状态**: ${getStatusText(step.status)}\n\n`
    
    if (step.description) {
      report += `**描述**: ${step.description}\n\n`
    }
    
    if (step.command) {
      report += `**命令/代码**:\n\`\`\`\n${step.command}\n\`\`\`\n\n`
    }
    
    if (step.parameters) {
      report += `**参数配置**:\n\`\`\`\n${step.parameters}\n\`\`\`\n\n`
    }
    
    if (step.error) {
      report += `**报错信息**:\n\`\`\`\n${step.error}\n\`\`\`\n\n`
    }
    
    if (step.result) {
      report += `**运行结果**:\n\`\`\`\n${step.result}\n\`\`\`\n\n`
    }
  })
  
  report += `## 实验结论\n\n${exp.conclusion || '暂无结论'}\n\n`
  
  report += `---\n`
  report += `*由实验复现记录器生成*`
  
  // 创建并下载文件
  const blob = new Blob([report], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${exp.title}.md`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    'pending': '进行中',
    'success': '成功',
    'failed': '失败'
  }
  return statusMap[status] || status
}
</script>
