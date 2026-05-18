/**
 * 课程 & 知识库 API
 * 函数签名已按正式接口预留，当前返回 mock 数据
 */

/* ─── 类型定义 ─── */

export interface Course {
  id: number
  name: string
}

export interface CourseDocument {
  id: number
  filename: string
  fileType: string          // pdf | word | markdown | ppt | txt
  courseId: number
  courseName: string
  parseStatus: 'pending' | 'parsing' | 'completed' | 'failed'
  indexStatus: 'not_indexed' | 'indexing' | 'completed' | 'failed'
  chunkCount: number
  uploadTime: string
}

export interface KnowledgeChunk {
  id: number
  docId: number
  content: string
  pageNum?: number
  createdAt: string
}

/* ─── Mock 数据 ─── */

const mockCourses: Course[] = [
  { id: 1, name: '高等数学' },
  { id: 2, name: '线性代数' },
  { id: 3, name: '概率论与数理统计' },
  { id: 4, name: '数据结构与算法' }
]

let docIdCounter = 10
const mockDocuments: CourseDocument[] = [
  { id: 1, filename: '第一章_极限与连续.pdf', fileType: 'pdf', courseId: 1, courseName: '高等数学', parseStatus: 'completed', indexStatus: 'completed', chunkCount: 42, uploadTime: '2026-05-10 09:00' },
  { id: 2, filename: '第二章_导数与微分.docx', fileType: 'word', courseId: 1, courseName: '高等数学', parseStatus: 'completed', indexStatus: 'completed', chunkCount: 38, uploadTime: '2026-05-11 10:30' },
  { id: 3, filename: '积分学总结笔记.md', fileType: 'markdown', courseId: 1, courseName: '高等数学', parseStatus: 'pending', indexStatus: 'not_indexed', chunkCount: 0, uploadTime: '2026-05-13 14:00' },
  { id: 4, filename: '矩阵运算详解.pdf', fileType: 'pdf', courseId: 2, courseName: '线性代数', parseStatus: 'parsing', indexStatus: 'not_indexed', chunkCount: 0, uploadTime: '2026-05-13 14:00' },
  { id: 5, filename: '特征值与特征向量.pptx', fileType: 'ppt', courseId: 2, courseName: '线性代数', parseStatus: 'completed', indexStatus: 'failed', chunkCount: 12, uploadTime: '2026-05-12 16:20' },
  { id: 6, filename: '贝叶斯公式推导.txt', fileType: 'txt', courseId: 3, courseName: '概率论与数理统计', parseStatus: 'completed', indexStatus: 'completed', chunkCount: 8, uploadTime: '2026-05-09 11:15' },
  { id: 7, filename: '二叉树遍历.pdf', fileType: 'pdf', courseId: 4, courseName: '数据结构与算法', parseStatus: 'completed', indexStatus: 'indexing', chunkCount: 15, uploadTime: '2026-05-14 08:00' }
]

const mockChunks: KnowledgeChunk[] = [
  { id: 1, docId: 1, content: '函数极限的定义：设函数 f(x) 在点 x₀ 的某去心邻域内有定义...', pageNum: 3, createdAt: '2026-05-10 09:30' },
  { id: 2, docId: 1, content: '极限的运算法则：若 lim f(x)=A, lim g(x)=B，则 lim[f(x)±g(x)]=A±B...', pageNum: 5, createdAt: '2026-05-10 09:30' },
  { id: 3, docId: 1, content: '两个重要极限：lim(x→0) sin x/x = 1，lim(x→∞) (1+1/x)^x = e', pageNum: 8, createdAt: '2026-05-10 09:31' },
  { id: 4, docId: 1, content: '函数的连续性：若 lim(x→x₀) f(x) = f(x₀)，则称 f 在 x₀ 处连续', pageNum: 10, createdAt: '2026-05-10 09:31' }
]

/* ─── API 函数（mock 实现） ─── */

/** 获取课程列表 */
export function getCoursesApi(): Promise<Course[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockCourses]), 300)
  })
}

/** 获取某个课程下已上传的文档列表（courseId 为空则返回全部） */
export function getCourseDocumentsApi(courseId?: number): Promise<CourseDocument[]> {
  return new Promise((resolve) => {
    const list = courseId
      ? mockDocuments.filter((d) => d.courseId === courseId)
      : [...mockDocuments]
    setTimeout(() => resolve(list), 400)
  })
}

/** 上传课程文件 */
export function uploadCourseDocumentApi(file: File, courseId: number): Promise<void> {
  return new Promise((resolve) => {
    const newDoc: CourseDocument = {
      id: ++docIdCounter,
      filename: file.name,
      fileType: file.name?.split('.').pop()?.toLowerCase() || 'unknown',
      courseId,
      courseName: mockCourses.find((c) => c.id === courseId)?.name || '',
      parseStatus: 'pending',
      indexStatus: 'not_indexed',
      chunkCount: 0,
      uploadTime: new Date().toLocaleString('zh-CN', { hour12: false })
    }
    mockDocuments.unshift(newDoc)
    setTimeout(() => resolve(), 500)
  })
}

/** 解析文档（提取知识块） */
export function parseCourseDocumentApi(docId: number): Promise<void> {
  return new Promise((resolve) => {
    const doc = mockDocuments.find((d) => d.id === docId)
    if (doc) {
      doc.parseStatus = 'parsing'
      // 模拟 2s 后解析完成
      setTimeout(() => {
        doc.parseStatus = 'completed'
        doc.chunkCount = Math.floor(Math.random() * 30) + 5
      }, 2000)
    }
    setTimeout(() => resolve(), 300)
  })
}

/** 构建知识库索引 */
export function buildCourseIndexApi(docId: number): Promise<void> {
  return new Promise((resolve) => {
    const doc = mockDocuments.find((d) => d.id === docId)
    if (doc) {
      doc.indexStatus = 'indexing'
      // 模拟 2s 后索引完成
      setTimeout(() => {
        doc.indexStatus = 'completed'
      }, 2000)
    }
    setTimeout(() => resolve(), 300)
  })
}

/** 获取某个文档的知识块列表 */
export function getCourseChunksApi(docId: number): Promise<KnowledgeChunk[]> {
  return new Promise((resolve) => {
    const list = mockChunks.filter((c) => c.docId === docId)
    setTimeout(() => resolve(list.length > 0 ? list : [
      { id: Date.now(), docId, content: '这是从文档中提取的第一个知识块，内容来自文件解析结果。', createdAt: new Date().toLocaleString('zh-CN', { hour12: false }) },
      { id: Date.now() + 1, docId, content: '这是从文档中提取的第二个知识块，涵盖不同的知识点内容。', createdAt: new Date().toLocaleString('zh-CN', { hour12: false }) }
    ]), 300)
  })
}
