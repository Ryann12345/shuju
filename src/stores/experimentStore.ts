import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import type { Course, Experiment, ExperimentStep, ExperimentComparison } from '../types'

export const useExperimentStore = defineStore('experiment', () => {
  // 课程数据
  const courses = ref<Course[]>([
    { id: '1', name: '算法', icon: '📊', color: '#3b82f6' },
    { id: '2', name: '操作系统', icon: '💻', color: '#8b5cf6' },
    { id: '3', name: '数据库', icon: '🗄️', color: '#10b981' },
    { id: '4', name: '网络', icon: '🌐', color: '#f59e0b' }
  ])

  // 实验数据
  const experiments = ref<Experiment[]>([])

  // 当前选中的课程
  const selectedCourseId = ref<string | null>(null)

  // 当前选中的实验
  const selectedExperimentId = ref<string | null>(null)

  // 对比模式
  const comparisonMode = ref(false)
  const selectedExperimentsForComparison = ref<string[]>([])

  // 计算属性：获取当前课程的实验
  const currentCourseExperiments = computed(() => {
    if (!selectedCourseId.value) return []
    return experiments.value.filter(exp => exp.courseId === selectedCourseId.value)
  })

  // 计算属性：获取当前选中的实验
  const currentExperiment = computed(() => {
    if (!selectedExperimentId.value) return null
    return experiments.value.find(exp => exp.id === selectedExperimentId.value) || null
  })

  // 初始化一些示例数据
  const initializeSampleData = () => {
    if (experiments.value.length > 0) return

    const sampleExperiment: Experiment = {
      id: uuidv4(),
      courseId: '1',
      title: '快速排序算法实现',
      description: '实现快速排序算法并分析时间复杂度',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'success',
      steps: [
        {
          id: uuidv4(),
          order: 1,
          title: '理解快速排序原理',
          description: '快速排序使用分治法，选择一个基准元素，将数组分为两部分',
          command: '',
          parameters: '',
          error: '',
          result: '基准元素：数组最后一个元素',
          status: 'success'
        },
        {
          id: uuidv4(),
          order: 2,
          title: '实现分区函数',
          description: '编写partition函数，将数组分成小于基准和大于基准的两部分',
          command: 'def partition(arr, low, high):\n    pivot = arr[high]\n    i = low - 1\n    for j in range(low, high):\n        if arr[j] <= pivot:\n            i = i + 1\n            arr[i], arr[j] = arr[j], arr[i]\n    arr[i+1], arr[high] = arr[high], arr[i+1]\n    return i + 1',
          parameters: 'arr: 待排序数组, low: 起始索引, high: 结束索引',
          error: '',
          result: '分区函数实现成功，能够正确返回基准元素的最终位置',
          status: 'success'
        },
        {
          id: uuidv4(),
          order: 3,
          title: '实现快速排序主函数',
          description: '编写quick_sort函数，递归调用分区函数',
          command: 'def quick_sort(arr, low, high):\n    if low < high:\n        pi = partition(arr, low, high)\n        quick_sort(arr, low, pi-1)\n        quick_sort(arr, pi+1, high)',
          parameters: 'arr: 待排序数组, low: 起始索引, high: 结束索引',
          error: '',
          result: '快速排序函数实现成功',
          status: 'success'
        },
        {
          id: uuidv4(),
          order: 4,
          title: '测试快速排序',
          description: '使用测试用例验证排序结果',
          command: 'arr = [10, 7, 8, 9, 1, 5]\nquick_sort(arr, 0, len(arr)-1)\nprint("排序后的数组:", arr)',
          parameters: '',
          error: '',
          result: '排序后的数组: [1, 5, 7, 8, 9, 10]',
          status: 'success'
        }
      ],
      conclusion: '快速排序算法实现成功，平均时间复杂度为O(n log n)，空间复杂度为O(log n)。该算法是一种不稳定的排序算法，但在实际应用中性能表现优秀。',
      tags: ['排序算法', '分治法', 'Python']
    }

    experiments.value.push(sampleExperiment)
  }

  // 创建新实验
  const createExperiment = (courseId: string, title: string, description: string = '') => {
    const newExperiment: Experiment = {
      id: uuidv4(),
      courseId,
      title,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'pending',
      steps: [],
      conclusion: '',
      tags: []
    }
    experiments.value.push(newExperiment)
    selectExperiment(newExperiment.id)
    return newExperiment
  }

  // 复制实验
  const copyExperiment = (experimentId: string) => {
    const originalExperiment = experiments.value.find(exp => exp.id === experimentId)
    if (!originalExperiment) return null

    const copiedExperiment: Experiment = {
      ...originalExperiment,
      id: uuidv4(),
      title: `${originalExperiment.title} (副本)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'pending',
      steps: originalExperiment.steps.map(step => ({
        ...step,
        id: uuidv4()
      }))
    }

    experiments.value.push(copiedExperiment)
    selectExperiment(copiedExperiment.id)
    return copiedExperiment
  }

  // 删除实验
  const deleteExperiment = (experimentId: string) => {
    const index = experiments.value.findIndex(exp => exp.id === experimentId)
    if (index !== -1) {
      experiments.value.splice(index, 1)
      if (selectedExperimentId.value === experimentId) {
        selectedExperimentId.value = null
      }
    }
  }

  // 选择课程
  const selectCourse = (courseId: string | null) => {
    selectedCourseId.value = courseId
    selectedExperimentId.value = null
  }

  // 选择实验
  const selectExperiment = (experimentId: string | null) => {
    selectedExperimentId.value = experimentId
  }

  // 更新实验
  const updateExperiment = (experimentId: string, updates: Partial<Experiment>) => {
    const experiment = experiments.value.find(exp => exp.id === experimentId)
    if (experiment) {
      Object.assign(experiment, updates)
      experiment.updatedAt = new Date().toISOString()
    }
  }

  // 添加步骤
  const addStep = (experimentId: string) => {
    const experiment = experiments.value.find(exp => exp.id === experimentId)
    if (experiment) {
      const newStep: ExperimentStep = {
        id: uuidv4(),
        order: experiment.steps.length + 1,
        title: '',
        description: '',
        command: '',
        parameters: '',
        error: '',
        result: '',
        status: 'pending'
      }
      experiment.steps.push(newStep)
      experiment.updatedAt = new Date().toISOString()
    }
  }

  // 更新步骤
  const updateStep = (experimentId: string, stepId: string, updates: Partial<ExperimentStep>) => {
    const experiment = experiments.value.find(exp => exp.id === experimentId)
    if (experiment) {
      const step = experiment.steps.find(s => s.id === stepId)
      if (step) {
        Object.assign(step, updates)
        experiment.updatedAt = new Date().toISOString()
      }
    }
  }

  // 删除步骤
  const deleteStep = (experimentId: string, stepId: string) => {
    const experiment = experiments.value.find(exp => exp.id === experimentId)
    if (experiment) {
      const index = experiment.steps.findIndex(s => s.id === stepId)
      if (index !== -1) {
        experiment.steps.splice(index, 1)
        // 重新排序
        experiment.steps.forEach((step, idx) => {
          step.order = idx + 1
        })
        experiment.updatedAt = new Date().toISOString()
      }
    }
  }

  // 切换对比模式
  const toggleComparisonMode = () => {
    comparisonMode.value = !comparisonMode.value
    if (!comparisonMode.value) {
      selectedExperimentsForComparison.value = []
    }
  }

  // 选择实验进行对比
  const selectExperimentForComparison = (experimentId: string) => {
    const index = selectedExperimentsForComparison.value.indexOf(experimentId)
    if (index === -1) {
      if (selectedExperimentsForComparison.value.length < 2) {
        selectedExperimentsForComparison.value.push(experimentId)
      }
    } else {
      selectedExperimentsForComparison.value.splice(index, 1)
    }
  }

  // 对比两个实验
  const compareExperiments = (): ExperimentComparison | null => {
    if (selectedExperimentsForComparison.value.length !== 2) return null

    const [exp1Id, exp2Id] = selectedExperimentsForComparison.value
    const exp1 = experiments.value.find(exp => exp.id === exp1Id)
    const exp2 = experiments.value.find(exp => exp.id === exp2Id)

    if (!exp1 || !exp2) return null

    const differences: { stepId: string; field: string; value1: string; value2: string }[] = []

    // 对比基本信息
    if (exp1.title !== exp2.title) {
      differences.push({
        stepId: 'metadata',
        field: '标题',
        value1: exp1.title,
        value2: exp2.title
      })
    }

    if (exp1.description !== exp2.description) {
      differences.push({
        stepId: 'metadata',
        field: '描述',
        value1: exp1.description,
        value2: exp2.description
      })
    }

    if (exp1.status !== exp2.status) {
      differences.push({
        stepId: 'metadata',
        field: '状态',
        value1: exp1.status,
        value2: exp2.status
      })
    }

    // 对比步骤
    const maxSteps = Math.max(exp1.steps.length, exp2.steps.length)
    for (let i = 0; i < maxSteps; i++) {
      const step1 = exp1.steps[i]
      const step2 = exp2.steps[i]

      if (step1 && step2) {
        // 两个步骤都存在，对比内容
        const fieldsToCompare: (keyof ExperimentStep)[] = ['title', 'description', 'command', 'parameters', 'error', 'result', 'status']
        fieldsToCompare.forEach(field => {
          const value1 = String(step1[field] || '')
          const value2 = String(step2[field] || '')
          if (value1 !== value2) {
            differences.push({
              stepId: step1.id,
              field: `步骤 ${i + 1} - ${getFieldName(field)}`,
              value1,
              value2
            })
          }
        })
      } else if (step1 && !step2) {
        // 只有第一个实验有这个步骤
        differences.push({
          stepId: step1.id,
          field: `步骤 ${i + 1}`,
          value1: '存在',
          value2: '不存在'
        })
      } else if (!step1 && step2) {
        // 只有第二个实验有这个步骤
        differences.push({
          stepId: step2.id,
          field: `步骤 ${i + 1}`,
          value1: '不存在',
          value2: '存在'
        })
      }
    }

    // 对比结论
    if (exp1.conclusion !== exp2.conclusion) {
      differences.push({
        stepId: 'conclusion',
        field: '结论',
        value1: exp1.conclusion,
        value2: exp2.conclusion
      })
    }

    return {
      experiment1Id: exp1Id,
      experiment2Id: exp2Id,
      differences
    }
  }

  // 获取字段名称
  const getFieldName = (field: keyof ExperimentStep): string => {
    const fieldNames: Record<keyof ExperimentStep, string> = {
      id: 'ID',
      order: '顺序',
      title: '标题',
      description: '描述',
      command: '命令',
      parameters: '参数',
      error: '报错',
      result: '结果',
      status: '状态'
    }
    return fieldNames[field] || field
  }

  // 从localStorage加载数据
  const loadFromStorage = () => {
    const saved = localStorage.getItem('experimentData')
    if (saved) {
      try {
        const data = JSON.parse(saved)
        experiments.value = data.experiments || []
      } catch (e) {
        console.error('Failed to load data from localStorage:', e)
      }
    }
  }

  // 保存到localStorage
  const saveToStorage = () => {
    const data = {
      experiments: experiments.value
    }
    localStorage.setItem('experimentData', JSON.stringify(data))
  }

  return {
    // 状态
    courses,
    experiments,
    selectedCourseId,
    selectedExperimentId,
    comparisonMode,
    selectedExperimentsForComparison,
    
    // 计算属性
    currentCourseExperiments,
    currentExperiment,
    
    // 方法
    initializeSampleData,
    createExperiment,
    copyExperiment,
    deleteExperiment,
    selectCourse,
    selectExperiment,
    updateExperiment,
    addStep,
    updateStep,
    deleteStep,
    toggleComparisonMode,
    selectExperimentForComparison,
    compareExperiments,
    loadFromStorage,
    saveToStorage
  }
})
