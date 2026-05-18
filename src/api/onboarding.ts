/**
 * 引导问卷配置 API
 * 函数签名已按正式接口预留，当前返回 mock 数据
 */

import request from './request'

/* ─── 类型定义 ─── */

export type SurveyStatus = 'draft' | 'published' | 'archived'
export type QuestionType = 'single' | 'multi' | 'skill_matrix' | 'text' | 'scale'

export interface SurveyItem {
  id: number | string
  survey_id?: string
  title: string
  description: string
  version: number
  status: SurveyStatus
  is_default: boolean
  question_count: number
  submit_count: number
  created_by: string
  updated_at: string
}

export interface SurveyDetail extends SurveyItem {
  target_role: string
  target_course_id: number | string
  questions: Question[]
}

export interface Question {
  id: number | string
  survey_id: number | string
  question_id?: string
  step: number
  title: string
  subtitle: string
  type: QuestionType
  required: boolean
  options: OptionItem[]
  matrix_items?: MatrixItem[]
}

export interface OptionItem {
  id: number | string
  question_id: number | string
  option_id?: string
  label: string
  value: string
  description: string
  icon: string
  color: string
  sort_order: number
  profile_mapping?: ProfileMapping
}

export interface MatrixItem {
  key: string
  label: string
  levels: string[]
}

export interface ProfileMapping {
  target_course: string
  learning_preferences: string[]
  cognitive_style: string[]
  resource_preference: string[]
  weaknesses: string[]
  learning_goals: string[]
  weight: number
}

export interface SurveySubmission {
  id: number | string
  survey_id: number | string
  survey_title: string
  student_name: string
  profile_id: string
  submitted_at: string
}

export interface SubmissionDetail {
  id: number
  survey_title: string
  student_name: string
  student_id: string
  answers: Array<{
    question_title: string
    question_type: QuestionType
    answer: string | string[]
  }>
  profile_result: Record<string, any>
  submitted_at: string
}

export interface SurveyStatistics {
  survey_id: number | string
  survey_title: string
  submit_count: number
  questions: Array<{
    question_id: number | string
    question_title: string
    question_type: QuestionType
    options: Array<{
      option_id: number | string
      label: string
      count: number
      ratio: number
    }>
  }>
}

/* ─── 列表接口类型 ─── */

export interface SurveyListParams {
  status?: string
  keyword?: string
  page?: number
  page_size?: number
}

export interface PageResult<T> {
  items: T[]
  total: number
  page: number
  page_size: number
}

/* ─── Mock 数据 ─── */

const mockSurveys: SurveyItem[] = [
  { id: 1, title: '学生首次兴趣问卷', description: '用于新生入学时采集学习兴趣和基础水平', version: 2, status: 'published', is_default: true, question_count: 6, submit_count: 128, created_by: '管理员', updated_at: '2026-05-14 09:00' },
  { id: 2, title: 'Python 程序设计学习画像问卷', description: '针对 Python 课程的学习偏好和基础调查', version: 1, status: 'draft', is_default: false, question_count: 4, submit_count: 0, created_by: '管理员', updated_at: '2026-05-13 14:30' }
]

const mockQuestions: Record<number, Question[]> = {
  1: [
    { id: 1, survey_id: 1, step: 1, title: '你最想学习哪个方向？', subtitle: '选择一个你最感兴趣的方向', type: 'single', required: true, options: [
      { id: 1, question_id: 1, label: '人工智能与机器学习', value: 'ai_ml', description: '包含深度学习、NLP、CV 等', icon: '🤖', color: '#409eff', sort_order: 1, profile_mapping: { target_course: 'ai_ml', learning_preferences: [], cognitive_style: ['logical'], resource_preference: ['video_script', 'code_case'], weaknesses: [], learning_goals: ['掌握AI基础'], weight: 0.3 } },
      { id: 2, question_id: 1, label: 'Web 全栈开发', value: 'web_dev', description: '前后端与数据库开发', icon: '🌐', color: '#67c23a', sort_order: 2, profile_mapping: { target_course: 'web_dev', learning_preferences: [], cognitive_style: ['practical'], resource_preference: ['code_case', 'document'], weaknesses: [], learning_goals: ['能独立开发项目'], weight: 0.3 } },
      { id: 3, question_id: 1, label: '移动端开发', value: 'mobile', description: 'Android / iOS / 跨平台', icon: '📱', color: '#e6a23c', sort_order: 3, profile_mapping: { target_course: 'mobile', learning_preferences: [], cognitive_style: ['practical'], resource_preference: ['code_case', 'video_script'], weaknesses: [], learning_goals: ['掌握移动开发'], weight: 0.2 } },
      { id: 4, question_id: 1, label: '数据科学', value: 'data_sci', description: '数据分析、可视化与大数据', icon: '📊', color: '#f56c6c', sort_order: 4, profile_mapping: { target_course: 'data_sci', learning_preferences: [], cognitive_style: ['logical'], resource_preference: ['exercise', 'document'], weaknesses: [], learning_goals: ['掌握数据分析'], weight: 0.2 } }
    ] },
    { id: 2, survey_id: 1, step: 2, title: '你的学习目标是什么？', subtitle: '可以多选', type: 'multi', required: true, options: [
      { id: 5, question_id: 2, label: '掌握基础知识', value: 'basics', description: '系统学习基础理论', icon: '', color: '#409eff', sort_order: 1, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: ['theoretical'], resource_preference: ['document'], weaknesses: [], learning_goals: ['建立知识体系'], weight: 0.2 } },
      { id: 6, question_id: 2, label: '能独立完成项目', value: 'projects', description: '具备独立开发能力', icon: '', color: '#67c23a', sort_order: 2, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: ['practical'], resource_preference: ['code_case'], weaknesses: [], learning_goals: ['能独立完成项目'], weight: 0.25 } },
      { id: 7, question_id: 2, label: '准备考证', value: 'certification', description: '获得行业认证', icon: '', color: '#e6a23c', sort_order: 3, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: ['structured'], resource_preference: ['document', 'exercise'], weaknesses: [], learning_goals: ['获得认证'], weight: 0.15 } },
      { id: 8, question_id: 2, label: '参加竞赛', value: 'competition', description: '参与学科竞赛', icon: '', color: '#f56c6c', sort_order: 4, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: ['competitive'], resource_preference: ['exercise', 'code_case'], weaknesses: [], learning_goals: ['竞赛获奖'], weight: 0.2 } }
    ] },
    { id: 3, survey_id: 1, step: 3, title: '你更喜欢怎样学习？', subtitle: '选你最喜欢的学习方式', type: 'multi', required: true, options: [
      { id: 9, question_id: 3, label: '看视频课程', value: 'video', description: '通过视频讲解学习', icon: '', color: '#409eff', sort_order: 1, profile_mapping: { target_course: '', learning_preferences: ['visual'], cognitive_style: [], resource_preference: ['video_script'], weaknesses: [], learning_goals: [], weight: 0.2 } },
      { id: 10, question_id: 3, label: '阅读文档', value: 'reading', description: '通过文档和教材学习', icon: '', color: '#67c23a', sort_order: 2, profile_mapping: { target_course: '', learning_preferences: ['reading'], cognitive_style: ['theoretical'], resource_preference: ['document', 'reading'], weaknesses: [], learning_goals: [], weight: 0.2 } },
      { id: 11, question_id: 3, label: '动手练习', value: 'hands_on', description: '通过实践和练习学习', icon: '', color: '#e6a23c', sort_order: 3, profile_mapping: { target_course: '', learning_preferences: ['kinesthetic'], cognitive_style: ['practical'], resource_preference: ['exercise', 'code_case'], weaknesses: [], learning_goals: [], weight: 0.25 } },
      { id: 12, question_id: 3, label: '小组讨论', value: 'group', description: '和同学一起讨论学习', icon: '', color: '#f56c6c', sort_order: 4, profile_mapping: { target_course: '', learning_preferences: ['social'], cognitive_style: ['collaborative'], resource_preference: ['mind_map'], weaknesses: [], learning_goals: [], weight: 0.2 } }
    ] },
    { id: 4, survey_id: 1, step: 4, title: '你当前基础如何？', subtitle: '请评价自己各项基础水平', type: 'skill_matrix', required: true, options: [], matrix_items: [
      { key: 'programming', label: '编程基础', levels: ['零基础', '了解基本语法', '能写简单项目', '有丰富经验'] },
      { key: 'math', label: '数学基础', levels: ['高中数学', '大一水平', '掌握微积分', '数学专业水平'] },
      { key: 'english', label: '英语水平', levels: ['基础阅读', '能读文档', '能看英文视频', '流利'] }
    ] },
    { id: 5, survey_id: 1, step: 5, title: '你每天能学习多长时间？', subtitle: '选择每天可用于学习的时长', type: 'single', required: true, options: [
      { id: 13, question_id: 5, label: '少于 15 分钟', value: 'lt_15min', description: '时间非常有限', icon: '', color: '#909399', sort_order: 1, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: [], resource_preference: [], weaknesses: ['时间有限'], learning_goals: [], weight: 0.1 } },
      { id: 14, question_id: 5, label: '15~30 分钟', value: '15_30min', description: '碎片化学习', icon: '', color: '#e6a23c', sort_order: 2, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: [], resource_preference: ['mind_map', 'video_script'], weaknesses: ['时间碎片化'], learning_goals: [], weight: 0.15 } },
      { id: 15, question_id: 5, label: '30~60 分钟', value: '30_60min', description: '中等时长', icon: '', color: '#67c23a', sort_order: 3, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: [], resource_preference: [], weaknesses: [], learning_goals: [], weight: 0.2 } },
      { id: 16, question_id: 5, label: '1 小时以上', value: 'gt_60min', description: '充足的学习时间', icon: '', color: '#409eff', sort_order: 4, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: [], resource_preference: [], weaknesses: [], learning_goals: [], weight: 0.25 } }
    ] },
    { id: 6, survey_id: 1, step: 6, title: '你还有什么学习困难？', subtitle: '告诉我们你的困扰', type: 'text', required: false, options: [] }
  ],
  2: [
    { id: 7, survey_id: 2, step: 1, title: '你之前用过 Python 吗？', subtitle: '了解你的 Python 基础', type: 'single', required: true, options: [
      { id: 17, question_id: 7, label: '完全没用过', value: 'never', description: '零基础', icon: '', color: '#909399', sort_order: 1, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: [], resource_preference: ['document', 'video_script'], weaknesses: ['Python零基础'], learning_goals: ['掌握Python基础'], weight: 0.3 } },
      { id: 18, question_id: 7, label: '写过简单代码', value: 'basic', description: '了解基本语法', icon: '', color: '#e6a23c', sort_order: 2, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: [], resource_preference: ['code_case', 'exercise'], weaknesses: [], learning_goals: ['提升Python能力'], weight: 0.2 } },
      { id: 19, question_id: 7, label: '有一定项目经验', value: 'experienced', description: '能独立完成项目', icon: '', color: '#67c23a', sort_order: 3, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: ['practical'], resource_preference: ['code_case', 'reading'], weaknesses: [], learning_goals: ['深入学习'], weight: 0.15 } }
    ] },
    { id: 8, survey_id: 2, step: 2, title: '你想用 Python 做什么？', subtitle: '选择你的目标方向', type: 'multi', required: true, options: [
      { id: 20, question_id: 8, label: 'Web 后端开发', value: 'backend', description: '用 Django/Flask 开发', icon: '', color: '#409eff', sort_order: 1, profile_mapping: { target_course: 'web_dev', learning_preferences: [], cognitive_style: ['practical'], resource_preference: ['code_case'], weaknesses: [], learning_goals: ['掌握Web开发'], weight: 0.25 } },
      { id: 21, question_id: 8, label: '数据分析', value: 'data_analysis', description: 'Pandas / NumPy 数据分析', icon: '', color: '#67c23a', sort_order: 2, profile_mapping: { target_course: 'data_sci', learning_preferences: [], cognitive_style: ['logical'], resource_preference: ['exercise', 'document'], weaknesses: [], learning_goals: ['掌握数据分析'], weight: 0.25 } },
      { id: 22, question_id: 8, label: '自动化脚本', value: 'automation', description: '编写自动化工具', icon: '', color: '#e6a23c', sort_order: 3, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: ['practical'], resource_preference: ['code_case'], weaknesses: [], learning_goals: ['提高效率'], weight: 0.15 } }
    ] },
    { id: 9, survey_id: 2, step: 3, title: '你更习惯哪种学习节奏？', subtitle: '选最适合你的节奏', type: 'single', required: true, options: [
      { id: 23, question_id: 9, label: '循序渐进', value: 'step_by_step', description: '按部就班学习', icon: '', color: '#409eff', sort_order: 1, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: ['structured'], resource_preference: ['document', 'ppt_outline'], weaknesses: [], learning_goals: [], weight: 0.2 } },
      { id: 24, question_id: 9, label: '快速突破', value: 'fast', description: '先掌握核心再补细节', icon: '', color: '#f56c6c', sort_order: 2, profile_mapping: { target_course: '', learning_preferences: [], cognitive_style: ['practical'], resource_preference: ['video_script', 'code_case'], weaknesses: [], learning_goals: [], weight: 0.15 } },
      { id: 25, question_id: 9, label: '项目驱动', value: 'project', description: '通过做项目来学习', icon: '', color: '#67c23a', sort_order: 3, profile_mapping: { target_course: '', learning_preferences: ['kinesthetic'], cognitive_style: ['practical'], resource_preference: ['code_case', 'exercise'], weaknesses: [], learning_goals: ['积累项目经验'], weight: 0.2 } }
    ] },
    { id: 10, survey_id: 2, step: 4, title: '你对哪方面最感兴趣？', subtitle: '选择你最想探索的领域', type: 'skill_matrix', required: true, options: [], matrix_items: [
      { key: 'web_framework', label: 'Web 框架', levels: ['不了解', '听说过', '用过基础', '熟练使用'] },
      { key: 'data_viz', label: '数据可视化', levels: ['不了解', '知道 Matplotlib', '能做图表', '精通可视化'] },
      { key: 'testing', label: '软件测试', levels: ['没接触过', '了解概念', '写过测试', '熟练'] }
    ] }
  ]
}

/* ─── API 函数 ─── */

/** 获取问卷列表 */
export function getSurveyListApi(params: SurveyListParams) {
  return request.get('/admin/onboarding/surveys', { params })
    .then(res => {
      const data = res.data.data as { items: any[]; total: number; page: number; page_size: number }
      return {
        ...data,
        items: data.items.map((item: any) => ({ ...item, id: item.survey_id }))
      } as PageResult<SurveyItem>
    })
}

/** 获取问卷列表（mock 兜底） */
export function getMockSurveyList(params?: { status?: string; keyword?: string }): SurveyItem[] {
  let list = [...mockSurveys]
  if (params?.status) list = list.filter(s => s.status === params.status)
  if (params?.keyword) list = list.filter(s => s.title.includes(params.keyword!))
  return list
}

/** 创建问卷 */
export function createSurveyApi(data: {
  title: string
  description?: string
  target_role?: string
  target_course_id?: string
}) {
  return request.post('/admin/onboarding/surveys', data)
    .then(res => {
      const item = res.data.data as any
      return { ...item, id: item.survey_id } as SurveyItem
    })
}

/** 获取问卷详情 */
export function getSurveyDetailApi(surveyId: number | string) {
  return request.get(`/admin/onboarding/surveys/${surveyId}`)
    .then(res => {
      const data = res.data.data as any
      return {
        ...data,
        id: data.survey_id,
        questions: (data.questions || []).map((q: any) => ({
          ...q,
          id: q.question_id,
          survey_id: data.survey_id,
          options: (q.options || []).map((o: any) => ({
            ...o,
            id: o.option_id,
            question_id: q.question_id,
            profile_mapping: o.profile_mapping
          })),
          matrix_items: q.matrix_items
        }))
      } as SurveyDetail
    })
}

/** 更新问卷基础信息 */
export function updateSurveyApi(surveyId: number | string, data: Record<string, any>) {
  return request.put(`/admin/onboarding/surveys/${surveyId}`, data)
    .then(res => res.data.data)
}

/** 归档问卷 */
export function archiveSurveyApi(surveyId: number | string) {
  return request.delete(`/admin/onboarding/surveys/${surveyId}`)
    .then(res => res.data.data)
}

/** 发布问卷 */
export function publishSurveyApi(surveyId: number | string, makeDefault: boolean) {
  return request.post(`/admin/onboarding/surveys/${surveyId}/publish`, { make_default: makeDefault })
    .then(res => res.data.data)
}

/** 复制问卷 */
export function duplicateSurveyApi(surveyId: number | string) {
  return request.post(`/admin/onboarding/surveys/${surveyId}/duplicate`)
    .then(res => {
      const item = res.data.data as any
      return { ...item, id: item.survey_id } as SurveyItem
    })
}

/** 创建问题 */
export function createQuestionApi(surveyId: number | string, data: Partial<Question>) {
  return request.post(`/admin/onboarding/surveys/${surveyId}/questions`, data)
    .then(res => {
      const item = res.data.data as any
      return { ...data, id: item.question_id, survey_id: surveyId, options: [] } as Question
    })
}

/** 更新问题 */
export function updateQuestionApi(questionId: number | string, data: Partial<Question>) {
  return request.put(`/admin/onboarding/questions/${questionId}`, data)
    .then(res => res.data.data)
}

/** 删除问题 */
export function deleteQuestionApi(questionId: number | string) {
  return request.delete(`/admin/onboarding/questions/${questionId}`)
    .then(res => res.data.data)
}

/** 调整问题顺序 */
export function reorderQuestionsApi(surveyId: number | string, questionIds: (number | string)[]) {
  const question_orders = questionIds.map((id, idx) => ({ question_id: id, step: idx + 1 }))
  return request.put(`/admin/onboarding/surveys/${surveyId}/questions/reorder`, { question_orders })
    .then(res => res.data.data)
}

/** 创建选项 */
export function createOptionApi(questionId: number | string, data: Partial<OptionItem>) {
  return request.post(`/admin/onboarding/questions/${questionId}/options`, data)
    .then(res => {
      const item = res.data.data as any
      return { ...data, id: item.option_id, question_id: questionId } as OptionItem
    })
}

/** 更新选项 */
export function updateOptionApi(optionId: number | string, data: Partial<OptionItem>) {
  return request.put(`/admin/onboarding/options/${optionId}`, data)
    .then(res => res.data.data)
}

/** 删除选项 */
export function deleteOptionApi(optionId: number | string) {
  return request.delete(`/admin/onboarding/options/${optionId}`)
    .then(res => res.data.data)
}

/** 更新选项画像映射 */
export function updateOptionProfileMappingApi(optionId: number | string, mapping: ProfileMapping) {
  return request.put(`/admin/onboarding/options/${optionId}`, { profile_mapping: mapping })
    .then(res => res.data.data)
}

/** 预览问卷 */
export function previewSurveyApi(surveyId: number | string) {
  return getSurveyDetailApi(surveyId)
}

/** 获取提交记录（mock） */
export function getSurveySubmissionsApi(): Promise<SurveySubmission[]> {
  return new Promise((resolve) => {
    const data: SurveySubmission[] = [
      { id: 1, survey_id: 1, survey_title: '学生首次兴趣问卷', student_name: '张三', profile_id: 'profile_001', submitted_at: '2026-05-14 10:30' },
      { id: 2, survey_id: 1, survey_title: '学生首次兴趣问卷', student_name: '李四', profile_id: 'profile_002', submitted_at: '2026-05-14 11:00' },
      { id: 3, survey_id: 1, survey_title: '学生首次兴趣问卷', student_name: '王五', profile_id: 'profile_003', submitted_at: '2026-05-13 15:20' }
    ]
    setTimeout(() => resolve(data), 300)
  })
}

/** 获取提交记录详情（mock） */
export function getSurveySubmissionDetailApi(_submissionId: number): Promise<SubmissionDetail> {
  return new Promise((resolve) => {
    const detail: SubmissionDetail = {
      id: _submissionId,
      survey_title: '学生首次兴趣问卷',
      student_name: '张三',
      student_id: 'stu_001',
      answers: [
        { question_title: '你最想学习哪个方向？', question_type: 'single', answer: 'ai_ml' },
        { question_title: '你的学习目标是什么？', question_type: 'multi', answer: ['basics', 'projects'] },
        { question_title: '你当前基础如何？', question_type: 'skill_matrix', answer: 'programming:basic, math:high_school, english:document_reading' },
        { question_title: '你每天能学习多长时间？', question_type: 'single', answer: '30_60min' }
      ],
      profile_result: {
        target_course: 'ai_ml',
        learning_preferences: ['visual', 'kinesthetic'],
        cognitive_style: ['logical', 'practical'],
        resource_preference: ['video_script', 'code_case'],
        weaknesses: ['时间有限'],
        learning_goals: ['掌握AI基础', '能独立完成项目']
      },
      submitted_at: '2026-05-14 10:30'
    }
    setTimeout(() => resolve(detail), 300)
  })
}

/** 获取问卷统计（mock） */
export function getSurveyStatisticsApi(surveyId: number | string): Promise<SurveyStatistics | null> {
  return new Promise((resolve) => {
    const survey = mockSurveys.find(s => s.id === surveyId)
    if (!survey) { setTimeout(() => resolve(null), 300); return }
    const questions = mockQuestions[Number(surveyId)] || []
    const stats: SurveyStatistics = {
      survey_id: surveyId,
      survey_title: survey.title,
      submit_count: survey.submit_count,
      questions: questions.filter(q => q.type !== 'text').map(q => ({
        question_id: q.id,
        question_title: q.title,
        question_type: q.type,
        options: q.options.map((opt, _i) => ({
          option_id: opt.id,
          label: opt.label,
          count: Math.floor(Math.random() * 40) + 10,
          ratio: 0
        })).map(o => ({ ...o, ratio: Math.round(o.count / (o.count + Math.random() * 5 + 30) * 100) / 100 }))
      }))
    }
    setTimeout(() => resolve(stats), 400)
  })
}
