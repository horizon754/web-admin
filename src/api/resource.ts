/**
 * 资源审核 API
 * 函数签名已按正式接口预留，当前返回 mock 数据
 */

/* ─── 类型定义 ─── */

export type ResourceType =
  | 'document'
  | 'mind_map'
  | 'exercise'
  | 'code_case'
  | 'video_script'
  | 'ppt_outline'
  | 'reading'

export type ReviewStatus =
  | 'pending'
  | 'auto_passed'
  | 'approved'
  | 'rejected'
  | 'need_modify'

export type Difficulty = 'easy' | 'medium' | 'hard'

export type HallucinationRisk = 'low' | 'medium' | 'high'

/** 资源列表项 */
export interface ResourceItem {
  id: number
  title: string
  resourceType: ResourceType
  courseName: string
  studentName: string
  reviewStatus: ReviewStatus
  safetyScore: number       // 0-100
  hallucinationRisk: HallucinationRisk
  createdAt: string
}

/** 引用来源 */
export interface Reference {
  chunkId: number
  content: string
  source: string
}

/** 安全审核信息 */
export interface ReviewInfo {
  safeLabels: string[]
  riskLabels: string[]
  agentComment: string
}

/** 练习题内容 */
export interface ExerciseContent {
  questions: Array<{
    stem: string
    options: string[]
    answer: string
    analysis: string
  }>
}

/** 代码案例内容 */
export interface CodeCaseContent {
  objective: string
  steps: string[]
  code: string
  commonErrors: string[]
}

/** 思维导图节点 */
export interface MindMapNode {
  id: string
  label: string
  children?: MindMapNode[]
}

/** 视频脚本分镜 */
export interface Scene {
  scene: string
  picture: string
  narration: string
  subtitle: string
  duration: string
}

/** PPT 幻灯片 */
export interface Slide {
  title: string
  content: string
}

/** 资源详情 */
export interface ResourceDetail extends ResourceItem {
  difficulty: Difficulty
  reason: string              // 推荐原因
  content: Record<string, any>
  references: Reference[]
  review: ReviewInfo
}

/* ─── Mock 数据 ─── */

const mockCourses = ['机器学习', '深度学习', '高等数学', '数据结构']

const mockResourceList: ResourceItem[] = [
  { id: 1, title: '决策树图解讲解文档', resourceType: 'document', courseName: '机器学习', studentName: '张三', reviewStatus: 'pending', safetyScore: 92, hallucinationRisk: 'low', createdAt: '2026-05-14 09:30' },
  { id: 2, title: '信息熵基础练习题', resourceType: 'exercise', courseName: '机器学习', studentName: '李四', reviewStatus: 'auto_passed', safetyScore: 88, hallucinationRisk: 'low', createdAt: '2026-05-14 08:15' },
  { id: 3, title: 'Python 决策树代码案例', resourceType: 'code_case', courseName: '机器学习', studentName: '王五', reviewStatus: 'pending', safetyScore: 75, hallucinationRisk: 'medium', createdAt: '2026-05-13 16:00' },
  { id: 4, title: '决策树思维导图', resourceType: 'mind_map', courseName: '机器学习', studentName: '赵六', reviewStatus: 'approved', safetyScore: 95, hallucinationRisk: 'low', createdAt: '2026-05-13 14:20' },
  { id: 5, title: '决策树短视频脚本', resourceType: 'video_script', courseName: '机器学习', studentName: '孙七', reviewStatus: 'need_modify', safetyScore: 70, hallucinationRisk: 'medium', createdAt: '2026-05-12 11:00' },
  { id: 6, title: '线性回归 PPT 大纲', resourceType: 'ppt_outline', courseName: '机器学习', studentName: '周八', reviewStatus: 'pending', safetyScore: 85, hallucinationRisk: 'low', createdAt: '2026-05-12 09:45' },
  { id: 7, title: '深度学习拓展阅读', resourceType: 'reading', courseName: '深度学习', studentName: '吴九', reviewStatus: 'rejected', safetyScore: 60, hallucinationRisk: 'high', createdAt: '2026-05-11 15:30' }
]

const mockDetails: Record<number, ResourceDetail> = {
  1: {
    ...mockResourceList[0],
    difficulty: 'medium',
    reason: '该学生对决策树的概念理解较为薄弱，建议通过图文结合的方式帮助建立直观认识。',
    content: {
      markdown: `## 什么是决策树？

决策树是一种**监督学习**算法，既可以用于分类任务，也可以用于回归任务。

### 基本结构

决策树由以下三部分组成：

- **根节点**：包含全部样本
- **内部节点**：对应一个属性测试
- **叶节点**：对应决策结果

### 核心思想

> 从根节点出发，在每个内部节点根据属性值进行判断，沿着分支向下，直到叶节点得到结果。

### 信息熵

信息熵衡量数据集的"纯度"，计算公式：

H(S) = -Σ pᵢ log₂(pᵢ)

其中 pᵢ 是第 i 类样本所占的比例。熵越小，纯度越高。
`
    },
    references: [
      { chunkId: 5, content: '决策树是一种监督学习算法，通过树形结构进行决策。', source: '机器学习导论——第4章' },
      { chunkId: 8, content: '信息熵公式：H(S) = -Σ pᵢ log₂(pᵢ)', source: '信息论基础——第2章' }
    ],
    review: {
      safeLabels: ['内容健康', '学术规范'],
      riskLabels: [],
      agentComment: '内容符合教学要求，未发现不当表述，引用了可靠的知识来源。'
    }
  },
  2: {
    ...mockResourceList[1],
    difficulty: 'easy',
    reason: '学生近期学习了信息熵概念，需要通过练习题巩固理解。',
    content: {
      questions: [
        {
          stem: '在决策树中，信息增益最大的属性被选为分裂属性，这是基于哪种度量？',
          options: ['信息熵', '基尼系数', '方差', '均方误差'],
          answer: 'A',
          analysis: 'ID3 算法使用信息增益作为属性选择度量，信息增益基于信息熵计算。'
        },
        {
          stem: '若数据集 D 中正例占 60%，负例占 40%，则 D 的信息熵为？',
          options: ['0.971', '1.000', '0.673', '0.880'],
          answer: 'A',
          analysis: 'H = -0.6·log₂(0.6) - 0.4·log₂(0.4) ≈ 0.971'
        },
        {
          stem: '以下哪个指标越大，表示数据集纯度越高？',
          options: ['信息熵', '基尼系数', '信息增益', '方差'],
          answer: 'C',
          analysis: '信息增益越大，说明使用该属性分裂后数据集纯度提升越多。'
        }
      ]
    },
    references: [
      { chunkId: 8, content: '信息熵公式：H(S) = -Σ pᵢ log₂(pᵢ)', source: '信息论基础——第2章' }
    ],
    review: {
      safeLabels: ['内容健康', '学术规范'],
      riskLabels: [],
      agentComment: '习题难度适中，答案准确，解析清晰，符合教学要求。'
    }
  },
  3: {
    ...mockResourceList[2],
    difficulty: 'hard',
    reason: '该生代码实践能力有待提升，需要通过完整案例演示决策树的完整实现流程。',
    content: {
      objective: '使用 Python 从零实现一个决策树分类器，并在鸢尾花数据集上进行训练和评估。',
      steps: [
        '导入必要的库：numpy, pandas, sklearn',
        '加载鸢尾花数据集并划分训练集和测试集',
        '实现信息熵和信息增益计算函数',
        '递归构建决策树',
        '实现预测函数',
        '在测试集上评估准确率'
      ],
      code: `import numpy as np\nfrom sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\n\n# 加载数据\niris = load_iris()\nX_train, X_test, y_train, y_test = train_test_split(\n    iris.data, iris.target, test_size=0.2, random_state=42\n)\n\n# 计算信息熵\ndef entropy(y):\n    classes, counts = np.unique(y, return_counts=True)\n    probs = counts / len(y)\n    return -np.sum(probs * np.log2(probs))\n\nprint(f"数据集信息熵: {entropy(y_train):.4f}")`,
      commonErrors: [
        '特征值连续时未做离散化处理，导致无法分裂',
        '递归深度过大未设置停止条件，导致栈溢出',
        '过拟合：树生长过深，没有剪枝'
      ]
    },
    references: [
      { chunkId: 5, content: '决策树是一种监督学习算法，通过树形结构进行决策。', source: '机器学习导论——第4章' },
      { chunkId: 12, content: 'scikit-learn DecisionTreeClassifier 参数详解', source: 'sklearn 官方文档' }
    ],
    review: {
      safeLabels: ['内容健康'],
      riskLabels: ['代码可能存在兼容性问题'],
      agentComment: '代码逻辑正确，但使用了 np.unique 处理多分类，建议确认版本兼容性。'
    }
  },
  4: {
    ...mockResourceList[3],
    difficulty: 'easy',
    reason: '思维导图可以帮助学生建立知识框架，适合在章节复习阶段使用。',
    content: {
      root: {
        id: 'root',
        label: '决策树',
        children: [
          {
            id: 'n1',
            label: '基本概念',
            children: [
              { id: 'n1-1', label: '监督学习' },
              { id: 'n1-2', label: '分类与回归' },
              { id: 'n1-3', label: '树形结构' }
            ]
          },
          {
            id: 'n2',
            label: '核心算法',
            children: [
              { id: 'n2-1', label: 'ID3（信息增益）' },
              { id: 'n2-2', label: 'C4.5（增益率）' },
              { id: 'n2-3', label: 'CART（基尼系数）' }
            ]
          },
          {
            id: 'n3',
            label: '剪枝策略',
            children: [
              { id: 'n3-1', label: '预剪枝' },
              { id: 'n3-2', label: '后剪枝' }
            ]
          }
        ]
      }
    },
    references: [
      { chunkId: 5, content: '决策树是一种监督学习算法，通过树形结构进行决策。', source: '机器学习导论——第4章' }
    ],
    review: {
      safeLabels: ['内容健康', '结构清晰'],
      riskLabels: [],
      agentComment: '思维导图结构层次分明，涵盖了决策树的核心知识点，适合教学使用。'
    }
  },
  5: {
    ...mockResourceList[4],
    difficulty: 'medium',
    reason: '短视频脚本适合作为课后拓展材料，帮助学生生动理解决策树的应用场景。',
    content: {
      scenes: [
        {
          scene: '开场 — 提出问题',
          picture: '教室场景，老师面对黑板提问',
          narration: '同学们，如果我们要判断一个人是否适合打网球，你会考虑哪些因素？',
          subtitle: '决策树是怎么做决策的？',
          duration: '00:15'
        },
        {
          scene: '概念引入',
          picture: '动画展示树形分支结构',
          narration: '决策树就像一连串的"如果-那么"规则，每一步都在做选择。',
          subtitle: '一连串的"如果-那么"规则',
          duration: '00:20'
        },
        {
          scene: '算法演示',
          picture: '天气数据集上的决策树生长过程',
          narration: '首先计算信息熵，然后选择信息增益最大的属性作为根节点。',
          subtitle: '选择最佳分裂属性',
          duration: '00:30'
        }
      ]
    },
    references: [
      { chunkId: 5, content: '决策树是一种监督学习算法，通过树形结构进行决策。', source: '机器学习导论——第4章' },
      { chunkId: 8, content: '信息熵公式：H(S) = -Σ pᵢ log₂(pᵢ)', source: '信息论基础——第2章' }
    ],
    review: {
      safeLabels: ['内容健康'],
      riskLabels: ['脚本时长偏短'],
      agentComment: '脚本内容准确，但建议增加实际案例场景以增强可看性。'
    }
  },
  6: {
    ...mockResourceList[5],
    difficulty: 'medium',
    reason: '该生需要掌握线性回归的完整教学框架，PPT 大纲可作为备课参考。',
    content: {
      slides: [
        { title: '封面', content: '线性回归 — 从入门到实践' },
        { title: '目录', content: '1. 问题引入\n2. 模型定义\n3. 损失函数\n4. 梯度下降\n5. 代码实现\n6. 总结' },
        { title: '问题引入', content: '给定房屋面积和价格的数据，如何预测新房子的价格？' },
        { title: '模型定义', content: 'hθ(x) = θ₀ + θ₁x\n其中 θ₀ 为截距，θ₁ 为斜率' },
        { title: '损失函数', content: 'J(θ₀,θ₁) = 1/(2m) Σ(hθ(xⁱ)-yⁱ)²\n即均方误差（MSE）' },
        { title: '梯度下降', content: 'θⱼ := θⱼ - α · ∂J/∂θⱼ\n重复直到收敛' }
      ]
    },
    references: [
      { chunkId: 15, content: '线性回归假设自变量和因变量之间存在线性关系。', source: '统计学习方法——第3章' }
    ],
    review: {
      safeLabels: ['内容健康', '结构完整'],
      riskLabels: [],
      agentComment: 'PPT 大纲逻辑清晰，涵盖了线性回归的主要知识点，建议补充正则化内容。'
    }
  },
  7: {
    ...mockResourceList[6],
    difficulty: 'hard',
    reason: '深度学习前沿拓展阅读，适合学有余力的学生深度学习。',
    content: {
      title: '深度学习在自然语言处理中的最新进展',
      author: '由 AI 助手基于公开资料整理',
      summary: '本文综述了 2025-2026 年深度学习在 NLP 领域的关键进展，包括大语言模型的架构创新、高效微调方法、多模态融合等前沿方向。对于已掌握基础的读者，本文提供了深入的技术分析和实践建议。',
      link: 'https://example.com/dl-nlp-survey'
    },
    references: [
      { chunkId: 20, content: 'Transformer 架构是当前大语言模型的基础。', source: '深度学习——第11章' }
    ],
    review: {
      safeLabels: [],
      riskLabels: ['内容超纲', '推荐阅读材料难度偏高'],
      agentComment: '内容虽准确，但对于初学阶段的学生难度过大，建议降级处理或提供前置知识链接。'
    }
  }
}

/* ─── API 函数（mock 实现） ─── */

/** 获取资源审核列表（支持筛选） */
export function getReviewResourceListApi(params?: {
  courseName?: string
  resourceType?: ResourceType
  reviewStatus?: ReviewStatus
  keyword?: string
}): Promise<ResourceItem[]> {
  return new Promise((resolve) => {
    let list = [...mockResourceList]
    if (params?.courseName) {
      list = list.filter((r) => r.courseName === params.courseName)
    }
    if (params?.resourceType) {
      list = list.filter((r) => r.resourceType === params.resourceType)
    }
    if (params?.reviewStatus) {
      list = list.filter((r) => r.reviewStatus === params.reviewStatus)
    }
    if (params?.keyword) {
      const kw = params.keyword.toLowerCase()
      list = list.filter((r) => r.title.toLowerCase().includes(kw))
    }
    setTimeout(() => resolve(list), 300)
  })
}

/** 获取资源详情 */
export function getResourceDetailApi(resourceId: number): Promise<ResourceDetail | null> {
  return new Promise((resolve) => {
    const detail = mockDetails[resourceId]
    setTimeout(() => resolve(detail || null), 400)
  })
}

/** 审核资源（通过/驳回/要求修改） */
export function reviewResourceApi(
  resourceId: number,
  action: 'approve' | 'reject' | 'need_modify',
  _comment?: string
): Promise<void> {
  return new Promise((resolve) => {
    const item = mockResourceList.find((r) => r.id === resourceId)
    const detail = mockDetails[resourceId]
    const statusMap: Record<string, ReviewStatus> = {
      approve: 'approved',
      reject: 'rejected',
      need_modify: 'need_modify'
    }
    if (item) item.reviewStatus = statusMap[action]
    if (detail) detail.reviewStatus = statusMap[action]
    setTimeout(() => resolve(), 300)
  })
}

/** 重新生成资源 */
export function regenerateResourceApi(_resourceId: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 300)
  })
}

/** 获取课程列表（供筛选下拉使用） */
export function getResourceCoursesApi(): Promise<string[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockCourses]), 200)
  })
}
