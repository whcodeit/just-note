<template>
  <div class="main-content">
    <div class="editor-header">
      <input 
        type="text" 
        class="note-title-input" 
        :value="note.title" 
        @input="updateTitle($event.target.value)"
        placeholder="笔记标题"
        :disabled="isSaving"
      />
      <div class="note-actions">
        <button 
          class="action-btn save-btn" 
          @click="$emit('save')"
          :disabled="isSaving"
        >
          <span v-if="isSaving">保存中...</span>
          <span v-else>💾 保存</span>
        </button>
        <button 
          class="action-btn delete-btn" 
          @click="handleDelete"
          :disabled="isSaving"
        >
          🗑️ 删除
        </button>
      </div>
    </div>
    
    <div class="editor-container">
      <div class="editor-panel">
        <textarea 
          :value="note.content" 
          @input="updateContent($event.target.value)"
          placeholder="开始编写你的笔记... 支持 Markdown 语法"
          :disabled="isSaving"
        ></textarea>
      </div>
      <div class="preview-panel ">
        <div class="preview-content" v-html="previewContent" ref="previewContainer"></div>
      </div>
    </div>
    
    <div v-if="isSaving" class="loading-overlay">
      <div class="spinner"></div>
      <div>保存中...</div>
    </div>
  </div>

</template>

<script>
import { ref, computed } from 'vue'
import { marked } from 'marked'; // 如果已全局引入则可省略
import hljs from  'highlight.js'; // 导入核心库
// import 'highlight.js/styles/github.css'; // 导入一个喜欢的样式主题，如github风格
import 'highlight.js/styles/vs.css'; // 导入一个喜欢的样式主题，如github风格
export default {
  name: 'Editor',
  props: {
    note: {
      type: Object,
      required: true
    },
    isSaving: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:title', 'update:content', 'save', 'delete'],
  
  setup(props, { emit }) {
    // 1. 创建自定义渲染器
    const renderer = new marked.Renderer()
    const originalCodeRenderer = renderer.code.bind(renderer)
    // 2. 重写 code 渲染方法
    renderer.code = function(code, language, escaped) {
        // 可选：保留调试日志
        console.log('[渲染器] 高亮代码，语言:', language)
        // 使用 highlight.js 处理代码
        const highlightedCode = hljs.highlightAuto(code).value
        // 调用原始渲染器输出被高亮后的HTML
        return originalCodeRenderer(highlightedCode, language, true)
    }
    // 3. 配置 marked 使用我们的渲染器
    marked.setOptions({
    renderer: renderer, // 关键：注入自定义渲染器
    gfm: true,
    breaks: true,
    // 注意：这里不再需要 `highlight` 选项
    })

    const updateTitle = (title) => {
      emit('update:title', title)
    }

    const updateContent = (content) => {
      emit('update:content', content)
    }

    const handleDelete = () => {
      if (confirm('确定要删除这个笔记吗？')) {
        emit('delete')
      }
    }

    const previewContent = computed(() => {
      if (!props.note.content.trim()) {
        return '<p class="empty-preview">预览将在这里显示...</p>'
      }
      // 现在，marked.parse() 将能调用上面的highlight函数
      return marked.parse(props.note.content)
    });

    return {
      previewContent,
      updateTitle,
      updateContent,
      handleDelete
    }
  }
}


</script>

<style scoped>
/* 1. 核心：强制代码块容器(<pre>)透明，以便显示内部背景 */
#app .main-content .editor-container .preview-panel :deep(pre) {
  background: transparent !important;
  padding: 1em !important;
  border-radius: 8px !important;
  overflow-x: auto !important;
  margin: 1.2em 0 !important;
  /* 保留你的“代码底框”样式，例如边框或阴影 */
  border: 1px solid #e0e0e0 !important; /* 这就是你看到的“底框” */
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05) !important;
}

/* 2. 核心：强制 .hljs 元素使用 vs.css 的深色背景 */
/* 这条规则将覆盖任何其他背景色设置 */
#app .main-content .editor-container .preview-panel :deep(code.hljs) {
  background-color: #1e1e1e !important; /* vs.css 的典型深色背景 */
  color: #dcdcdc !important; /* vs.css 的默认文字色 */
  display: block !important;
  padding: 1em !important;
  border-radius: 6px !important;
  font-family: Consolas, 'Courier New', monospace !important;
  overflow-x: auto !important;
}

/* 3. 保护关键语法颜色不被覆盖 (vs.css 典型颜色) */
#app .main-content .editor-container .preview-panel :deep(.hljs-keyword) {
  color: #569cd6 !important; /* 蓝色 - 如 public, static */
}
#app .main-content .editor-container .preview-panel :deep(.hljs-title) {
  color: #dcdcaa !important; /* 浅黄色 - 如函数名 */
}

/* 4. 非常重要：分离内联代码样式，防止其污染代码块 */
/* 仅影响不在 <pre> 标签内的内联代码 */
.preview-content :not(pre) > code {
  background: #f1f3f4 !important;
  padding: 2px 6px !important;
  border-radius: 4px !important;
  font-family: 'SF Mono', Monaco, monospace !important;
  font-size: 0.9em !important;
  color: #d63031 !important;
}
/* 明确重置代码块内的 <code>，防止上述规则影响 */
#app .main-content .editor-container .preview-panel :deep(pre code) {
  background: transparent !important;
  padding: 0 !important;
  border-radius: 0 !important;
  color: inherit !important;
  font-family: inherit !important;
}

/* ===== 4. 你原有的其他布局样式（保持不变） ===== */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: white;
  position: relative;
}
.editor-header {
  padding: 15px 20px;
  border-bottom: 1px solid #e9ecef;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: white;
  z-index: 10;
  min-height: 60px;
}
.note-title-input {
  flex: 1;
  border: none;
  font-size: 1.4rem;
  font-weight: 600;
  outline: none;
  background: transparent;
  min-width: 0;
  padding: 8px 10px;
  color: #2c3e50;
}
.note-title-input:disabled {
  color: #95a5a6;
  cursor: not-allowed;
}
.note-actions {
  display: flex;
  gap: 10px;
}
.action-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 500;
  transition: all 0.2s;
  min-width: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.action-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}
.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}
.save-btn {
  background: #3498db;
  color: white;
  border: none;
}
.save-btn:hover:not(:disabled) {
  background: #2980b9;
}
.delete-btn {
  background: #e74c3c;
  color: white;
  border: none;
}
.delete-btn:hover:not(:disabled) {
  background: #c0392b;
}
.editor-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}
.editor-panel,
.preview-panel {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
.editor-panel {
  border-right: 1px solid #e9ecef;
  background: #fafafa;
}
.editor-panel textarea {
  width: 100%;
  height: 100%;
  border: none;
  resize: none;
  font-family: 'SF Mono', Monaco, 'Cascadia Mono', monospace;
  font-size: 0.95rem;
  line-height: 1.6;
  outline: none;
  padding: 15px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  /* 保持原有的西文字体栈 */
  font-family: 'SF Mono', Monaco, 'Cascadia Mono', 'PingFang SC', 'Microsoft YaHei', 'SimHei', sans-serif, monospace;
  font-weight: 4000 !important;
}
.editor-panel textarea:focus {
  box-shadow: 0 2px 12px rgba(52, 152, 219, 0.15);
}
.editor-panel textarea:disabled {
  background: #f8f9fa;
  color: #95a5a6;
}
.preview-panel {
  background: white;
  padding: 25px 30px;
}
.preview-content {
  line-height: 1.7;
  font-size: 1rem;
}
.preview-content h1 {
  font-size: 2em;
  margin: 1em 0 0.5em;
  color: #2c3e50;
  border-bottom: 2px solid #eee;
  padding-bottom: 0.3em;
}
.preview-content h2 {
  font-size: 1.5em;
  margin: 1.2em 0 0.5em;
  color: #34495e;
}
.preview-content h3 {
  font-size: 1.2em;
  margin: 1.2em 0 0.5em;
  color: #2c3e50;
}
.preview-content p {
  margin: 1em 0;
  color: #333;
}
.preview-content ul,
.preview-content ol {
  margin: 1em 0;
  padding-left: 2em;
}
.preview-content li {
  margin: 0.5em 0;
}
.preview-content blockquote {
  border-left: 4px solid #3498db;
  margin: 1.5em 0;
  padding: 0.5em 1em;
  background: #f8f9fa;
  color: #555;
}
.preview-content blockquote p {
  margin: 0;
}
.preview-content a {
  color: #3498db;
  text-decoration: none;
}
.preview-content a:hover {
  text-decoration: underline;
}
.preview-content table {
  border-collapse: collapse;
  margin: 1.5em 0;
  width: 100%;
}
.preview-content th,
.preview-content td {
  border: 1px solid #ddd;
  padding: 8px 12px;
  text-align: left;
}
.preview-content th {
  background: #f8f9fa;
  font-weight: 600;
}
.empty-preview {
  color: #95a5a6;
  font-style: italic;
  text-align: center;
  margin-top: 40px;
  font-size: 1.1em;
}
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 100;
  color: #3498db;
  font-weight: 500;
}
.spinner {
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3498db;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@media (max-width: 768px) {
  .editor-container {
    flex-direction: column;
  }
  .editor-panel {
    border-right: none;
    border-bottom: 1px solid #e9ecef;
    height: 50vh;
  }
  .preview-panel {
    height: 50vh;
  }
  .note-actions {
    flex-direction: column;
    gap: 8px;
  }
  .action-btn {
    width: 100%;
    min-width: 0;
  }
}


</style>