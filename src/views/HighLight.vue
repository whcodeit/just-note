<template>
  <div>
    <h3>📝 Markdown 代码高亮测试 (终极方案)</h3>
    <div v-html="htmlOutput"></div>
  </div>
  <!-- 在模板中，为预览容器添加一个特定类名，如 `markdown-preview` -->
<div class="preview-content markdown-preview" v-html="previewContent"></div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { marked } from 'marked'
import hljs from 'highlight.js'
import 'highlight.js/styles/github.css'
// import 'highlight.js/styles/default.css'; // 一个流行的深色主题
// import 'highlight.js/styles/vs.css'; // 一个流行的深色主题
// import '../assets/deepseek-dark.css'; // 你的自定义CSS文件路径


// ✅ 终极方案：直接覆盖 marked 的代码块渲染器
const renderer = new marked.Renderer()
const originalCodeRenderer = renderer.code.bind(renderer)
renderer.code = function(code, language, escaped) {
  console.log('[✅ 渲染器被调用] 正在处理代码块，语言:', language)
  // 在这里进行高亮处理
  const highlightedCode = hljs.highlightAuto(code).value
  // 调用原始的渲染器，但传入高亮后的代码
  return originalCodeRenderer(highlightedCode, language, true)
}

// 配置 marked 使用我们修改过的渲染器
marked.setOptions({
  renderer: renderer, // 关键：使用自定义渲染器
  gfm: true,
  breaks: true,
  // 注意：这里不再需要 highlight 选项
})

const htmlOutput = ref('')

onMounted(() => {
  const testMarkdown = `
# 测试终极方案

普通段落。

\`\`\`javascript
console.log('Hello, World!');
\`\`\`

\`\`\`python
def hello():
    print("Hello from Python")
\`\`\`
  `
  console.log('[DEBUG] 开始解析Markdown...')
  htmlOutput.value = marked.parse(testMarkdown)
  console.log('[DEBUG] Markdown解析完成')
})
</script>

<style>
/* 基础样式 */
pre {
  background: #f5f5f5;
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
  margin: 1em 0;
}




</style>