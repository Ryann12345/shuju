<template>
  <div class="step-card">
    <div class="step-header">
      <div style="display: flex; align-items: center; flex: 1;">
        <span class="step-number">{{ step.order }}</span>
        <input 
          v-model="step.title"
          class="step-title-input"
          placeholder="步骤标题..."
          @change="saveStep"
        />
        <span 
          class="status-badge" 
          :class="step.status"
          style="margin-left: 12px;"
        >
          {{ getStatusText(step.status) }}
        </span>
      </div>
      <div class="step-actions">
        <select 
          v-model="step.status"
          @change="saveStep"
          style="padding: 4px 8px; border-radius: 4px; border: 1px solid var(--border-color); font-size: 0.75rem;"
        >
          <option value="pending">待完成</option>
          <option value="success">成功</option>
          <option value="failed">失败</option>
        </select>
        <button 
          class="btn btn-danger btn-sm"
          @click="deleteStep"
        >
          删除
        </button>
      </div>
    </div>
    
    <div class="step-content">
      <div class="form-group">
        <label>📝 步骤描述</label>
        <textarea 
          v-model="step.description"
          placeholder="描述这个步骤的目的和操作内容..."
          @change="saveStep"
        ></textarea>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div class="form-group">
          <label>💻 命令/代码</label>
          <textarea 
            v-model="step.command"
            placeholder="输入执行的命令或代码..."
            @change="saveStep"
          ></textarea>
        </div>
        
        <div class="form-group">
          <label>⚙️ 参数配置</label>
          <textarea 
            v-model="step.parameters"
            placeholder="输入参数配置或环境变量..."
            @change="saveStep"
          ></textarea>
        </div>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div class="form-group">
          <label>❌ 报错信息</label>
          <textarea 
            v-model="step.error"
            placeholder="记录遇到的错误信息..."
            :style="{ backgroundColor: step.error ? 'rgba(239, 68, 68, 0.05)' : 'inherit' }"
            @change="saveStep"
          ></textarea>
        </div>
        
        <div class="form-group">
          <label>✅ 运行结果</label>
          <textarea 
            v-model="step.result"
            placeholder="记录执行结果或输出..."
            :style="{ backgroundColor: step.result ? 'rgba(16, 185, 129, 0.05)' : 'inherit' }"
            @change="saveStep"
          ></textarea>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useExperimentStore } from '../stores/experimentStore'
import type { ExperimentStep } from '../types'

interface Props {
  step: ExperimentStep
  experimentId: string
}

const props = defineProps<Props>()
const experimentStore = useExperimentStore()

const step = ref<ExperimentStep>({ ...props.step })

const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    'pending': '⏳ 待完成',
    'success': '✅ 成功',
    'failed': '❌ 失败'
  }
  return statusMap[status] || status
}

const saveStep = () => {
  experimentStore.updateStep(
    props.experimentId,
    props.step.id,
    step.value
  )
  experimentStore.saveToStorage()
}

const deleteStep = () => {
  if (confirm('确定要删除这个步骤吗？')) {
    experimentStore.deleteStep(props.experimentId, props.step.id)
    experimentStore.saveToStorage()
  }
}

// 监听props变化
watch(
  () => props.step,
  (newStep) => {
    step.value = { ...newStep }
  },
  { deep: true }
)
</script>
