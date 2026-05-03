<template>
  <div class="record-panel">
    <template v-if="experimentStore.currentExperiment">
      <div class="panel-header">
        <h2>实验编辑</h2>
        <div class="panel-actions">
          <button 
            class="btn btn-secondary btn-sm"
            @click="copyCurrentExperiment"
          >
            📋 复制实验
          </button>
          <button 
            class="btn btn-danger btn-sm"
            @click="deleteCurrentExperiment"
          >
            🗑️ 删除
          </button>
        </div>
      </div>
      
      <div class="experiment-details">
        <!-- 实验元信息 -->
        <div class="experiment-meta">
          <input 
            v-model="currentExperiment.title"
            placeholder="实验名称"
            @change="saveExperiment"
          />
          <textarea 
            v-model="currentExperiment.description"
            placeholder="实验描述..."
            @change="saveExperiment"
          ></textarea>
          
          <div style="margin-top: 12px;">
            <span class="status-badge" :class="currentExperiment.status">
              {{ getStatusText(currentExperiment.status) }}
            </span>
            <select 
              v-model="currentExperiment.status"
              @change="saveExperiment"
              style="padding: 4px 8px; border-radius: 4px; border: 1px solid var(--border-color); font-size: 0.8rem;"
            >
              <option value="pending">进行中</option>
              <option value="success">成功</option>
              <option value="failed">失败</option>
            </select>
          </div>
        </div>
        
        <!-- 步骤列表 -->
        <div class="steps-section">
          <div class="steps-header">
            <h3>实验步骤 ({{ currentExperiment.steps.length }})</h3>
            <button 
              class="btn btn-primary btn-sm"
              @click="addNewStep"
            >
              + 添加步骤
            </button>
          </div>
          
          <div v-if="currentExperiment.steps.length === 0" class="empty-state" style="height: 150px;">
            <div class="empty-state-icon">📝</div>
            <h3>暂无步骤</h3>
            <p>点击上方按钮添加实验步骤</p>
          </div>
          
          <StepCard 
            v-for="step in currentExperiment.steps" 
            :key="step.id"
            :step="step"
            :experiment-id="currentExperiment.id"
          />
        </div>
      </div>
    </template>
    
    <!-- 空状态 -->
    <template v-else>
      <div class="empty-state">
        <div class="empty-state-icon">🔬</div>
        <h3>选择或创建实验</h3>
        <p>从左侧课程树选择一个实验开始编辑</p>
        <button 
          v-if="experimentStore.selectedCourseId"
          class="btn btn-primary"
          @click="createExperimentFromSelectedCourse"
        >
          + 新建实验
        </button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useExperimentStore } from '../stores/experimentStore'
import StepCard from './StepCard.vue'
import type { Experiment } from '../types'

const experimentStore = useExperimentStore()

const currentExperiment = computed<Experiment>({
  get() {
    return experimentStore.currentExperiment as Experiment
  },
  set(value) {
    experimentStore.updateExperiment(value.id, value)
  }
})

const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    'pending': '⏳ 进行中',
    'success': '✅ 成功',
    'failed': '❌ 失败'
  }
  return statusMap[status] || status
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

const copyCurrentExperiment = () => {
  if (experimentStore.currentExperiment) {
    if (confirm('确定要复制这个实验吗？')) {
      experimentStore.copyExperiment(experimentStore.currentExperiment.id)
    }
  }
}

const deleteCurrentExperiment = () => {
  if (experimentStore.currentExperiment) {
    if (confirm('确定要删除这个实验吗？此操作不可恢复。')) {
      experimentStore.deleteExperiment(experimentStore.currentExperiment.id)
    }
  }
}

const addNewStep = () => {
  if (experimentStore.currentExperiment) {
    experimentStore.addStep(experimentStore.currentExperiment.id)
    experimentStore.saveToStorage()
  }
}

const createExperimentFromSelectedCourse = () => {
  if (experimentStore.selectedCourseId) {
    const title = prompt('请输入实验名称：')
    if (title && title.trim()) {
      experimentStore.createExperiment(
        experimentStore.selectedCourseId,
        title.trim()
      )
    }
  }
}

// 监听实验变化，自动保存
watch(
  () => experimentStore.currentExperiment,
  () => {
    experimentStore.saveToStorage()
  },
  { deep: true }
)
</script>
