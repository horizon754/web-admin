<script setup lang="ts">
/**
 * 简易 Markdown 查看器
 * 不做复杂解析，以原文展示为主，添加基础样式增强可读性。
 */

const props = defineProps<{
  content: string         // markdown 原文
}>()

// 简单处理：对标题、代码块、引用添加样式类
function renderLine(line: string, _idx: number): string {
  if (line.startsWith('### ')) {
    return `<h3 class="md-h3">${line.slice(4)}</h3>`
  }
  if (line.startsWith('## ')) {
    return `<h2 class="md-h2">${line.slice(3)}</h2>`
  }
  if (line.startsWith('# ')) {
    return `<h1 class="md-h1">${line.slice(2)}</h1>`
  }
  if (line.startsWith('> ')) {
    return `<blockquote class="md-blockquote">${line.slice(2)}</blockquote>`
  }
  if (line.startsWith('- ')) {
    return `<li class="md-li">${line.slice(2)}</li>`
  }
  if (line.startsWith('```')) {
    return '' // 代码块标记不渲染
  }
  // 转义 HTML 后返回
  const escaped = line
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // 简单处理行内粗体
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // 行内代码
    .replace(/`(.+?)`/g, '<code class="md-inline-code">$1</code>')
  return `<p class="md-p">${escaped}</p>`
}

// 分行渲染
function renderedContent(): string {
  const lines = props.content.split('\n')
  let inCode = false
  let codeBuf: string[] = []
  const result: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (line.startsWith('```')) {
      if (inCode) {
        result.push(`<pre class="md-code"><code>${codeBuf.join('\n')}</code></pre>`)
        codeBuf = []
      }
      inCode = !inCode
      continue
    }
    if (inCode) {
      codeBuf.push(line)
      continue
    }
    if (line.trim() === '') {
      result.push('<br/>')
      continue
    }
    result.push(renderLine(line, i))
  }
  return result.join('\n')
}
</script>

<template>
  <div class="markdown-viewer" v-html="renderedContent()" />
</template>

<style scoped>
.markdown-viewer {
  line-height: 1.8;
  color: #303133;
  white-space: normal;
}

.md-h1 { font-size: 22px; font-weight: 700; margin: 20px 0 12px; }
.md-h2 { font-size: 18px; font-weight: 600; margin: 18px 0 10px; }
.md-h3 { font-size: 16px; font-weight: 600; margin: 14px 0 8px; }
.md-p  { margin: 6px 0; }
.md-li { margin: 4px 0 4px 18px; list-style: disc; }
.md-blockquote {
  margin: 10px 0;
  padding: 8px 16px;
  background: #f5f7fa;
  border-left: 4px solid #409eff;
  color: #606266;
  border-radius: 2px;
}
.md-inline-code {
  background: #f5f7fa;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 13px;
  color: #d14;
  font-family: 'Courier New', monospace;
}
.md-code {
  background: #282c34;
  color: #abb2bf;
  padding: 14px 16px;
  border-radius: 6px;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.6;
  font-family: 'Courier New', monospace;
  white-space: pre;
}
</style>
