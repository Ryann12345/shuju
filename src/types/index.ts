export interface Course {
  id: string
  name: string
  icon: string
  color: string
}

export interface ExperimentStep {
  id: string
  order: number
  title: string
  description: string
  command: string
  parameters: string
  error: string
  result: string
  status: 'pending' | 'success' | 'failed'
}

export interface Experiment {
  id: string
  courseId: string
  title: string
  description: string
  createdAt: string
  updatedAt: string
  status: 'pending' | 'success' | 'failed'
  steps: ExperimentStep[]
  conclusion: string
  tags: string[]
}

export interface ExperimentComparison {
  experiment1Id: string
  experiment2Id: string
  differences: {
    stepId: string
    field: string
    value1: string
    value2: string
  }[]
}
