<template>
  <div class="app-container">
    <!-- 左侧课程树 -->
    <CourseTree />
    
    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 中间记录区 -->
      <ExperimentEditor />
      
      <!-- 右侧结果面板 -->
      <ResultsPanel />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useExperimentStore } from './stores/experimentStore'
import CourseTree from './components/CourseTree.vue'
import ExperimentEditor from './components/ExperimentEditor.vue'
import ResultsPanel from './components/ResultsPanel.vue'

const experimentStore = useExperimentStore()

onMounted(() => {
  experimentStore.loadFromStorage()
  experimentStore.initializeSampleData()
})
</script>
