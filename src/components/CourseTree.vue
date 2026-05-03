<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <h1>实验记录器</h1>
      <p>计算机科学实验管理</p>
    </div>
    
    <div class="course-tree">
      <div 
        v-for="course in experimentStore.courses" 
        :key="course.id"
        class="course-item"
        :class="{ selected: experimentStore.selectedCourseId === course.id }"
      >
        <div class="course-header" @click="toggleCourse(course.id)">
          <span class="course-icon">{{ course.icon }}</span>
          <span class="course-name">{{ course.name }}</span>
          <span class="course-count">{{ getExperimentCount(course.id) }}</span>
        </div>
        
        <div 
          v-if="experimentStore.selectedCourseId === course.id"
          class="experiment-list"
        >
          <div 
            v-for="experiment in getCourseExperiments(course.id)" 
            :key="experiment.id"
            class="experiment-item"
            :class="{ 
              selected: experimentStore.selectedExperimentId === experiment.id,
              'for-comparison': experimentStore.comparisonMode && experimentStore.selectedExperimentsForComparison.includes(experiment.id)
            }"
            @click="handleExperimentClick(experiment.id)"
          >
            <span class="experiment-title">{{ experiment.title }}</span>
            <span 
              class="experiment-status" 
              :class="experiment.status"
            ></span>
          </div>
          
          <button 
            class="btn btn-secondary btn-sm"
            style="margin-top: 8px; width: 100%;"
            @click="createNewExperiment(course.id)"
          >
            + 新建实验
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useExperimentStore } from '../stores/experimentStore'
import type { Experiment } from '../types'

const experimentStore = useExperimentStore()

const toggleCourse = (courseId: string) => {
  if (experimentStore.selectedCourseId === courseId) {
    experimentStore.selectCourse(null)
  } else {
    experimentStore.selectCourse(courseId)
  }
}

const getExperimentCount = (courseId: string): number => {
  return experimentStore.experiments.filter(exp => exp.courseId === courseId).length
}

const getCourseExperiments = (courseId: string): Experiment[] => {
  return experimentStore.experiments.filter(exp => exp.courseId === courseId)
}

const handleExperimentClick = (experimentId: string) => {
  if (experimentStore.comparisonMode) {
    experimentStore.selectExperimentForComparison(experimentId)
  } else {
    experimentStore.selectExperiment(experimentId)
  }
}

const createNewExperiment = (courseId: string) => {
  const title = prompt('请输入实验名称：')
  if (title && title.trim()) {
    experimentStore.selectCourse(courseId)
    experimentStore.createExperiment(courseId, title.trim())
  }
}
</script>
