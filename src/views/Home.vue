<template>
  <div class="app-container">
    <Sidebar 
      :user="user"
      :notes="filteredNotes"
      :search-query="searchQuery"
      :current-note-id="currentNote?.id"
      :is-loading="isLoading"
      @logout="$emit('logout')"
      @search="handleSearch"
      @new-note="createNote"
      @select-note="openNote"
    />
    
    <Editor 
      v-if="currentNote"
      :note="currentNote"
      :is-saving="isSaving"
      @update:title="updateNoteTitle"
      @update:content="updateNoteContent"
      @save="saveNote"
      @delete="deleteNote"
    />
    
    <div v-else class="empty-main-content">
      <div class="empty-state">
        <div class="empty-state-icon">📝</div>
        <div class="empty-state-text">
          {{ hasNotes ? '选择一个笔记开始编辑' : '欢迎使用 JustNote' }}
        </div>
        <div class="empty-state-hint" v-if="!hasNotes">
          点击"新建笔记"开始记录你的想法
        </div>
        <button 
          v-if="!hasNotes" 
          class="create-first-note-btn"
          @click="createNote"
          :disabled="isLoading"
        >
          创建你的第一条笔记
        </button>
      </div>
    </div>
    
    <Toast 
      v-if="showToast" 
      :message="toastMessage" 
      @close="showToast = false"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import Sidebar from '../components/Sidebar.vue'
import Editor from '../components/Editor.vue'
import Toast from '../components/Toast.vue'
import ApiService from '../api/api'

export default {
  name: 'Home',
  components: {
    Sidebar,
    Editor,
    Toast
  },
  props: {
    user: {
      type: Object,
      required: true
    }
  },
  emits: ['logout'],
  setup(props, { emit }) {
    const apiService = new ApiService()
    const notes = ref([])
    const currentNote = ref(null)
    const searchQuery = ref('')
    const isLoading = ref(false)
    const isSaving = ref(false)
    const toastMessage = ref('')
    const showToast = ref(false)

    // 计算属性
    const filteredNotes = computed(() => {
      if (!searchQuery.value.trim()) return notes.value
      const query = searchQuery.value.toLowerCase()
      return notes.value.filter(note => 
        note.title.toLowerCase().includes(query) || 
        note.content.toLowerCase().includes(query)
      )
    })

    const hasNotes = computed(() => notes.value.length > 0)

    // 方法
    const showMessage = (message, duration = 2000) => {
      toastMessage.value = message
      showToast.value = true
      setTimeout(() => {
        showToast.value = false
      }, duration)
    }

    const loadNotes = async () => {
      isLoading.value = true
      const result = await apiService.getNotes()
      isLoading.value = false
      
      if (result.success) {
        notes.value = result.data
      } else {
        showMessage(`加载失败: ${result.error}`)
      }
    }

    const handleSearch = (query) => {
      searchQuery.value = query
    }

    const createNote = async () => {
      isLoading.value = true
      const result = await apiService.createNote({
        title: '新笔记',
        content: '# 新笔记\n\n从这里开始记录...'
      })
      isLoading.value = false
      
      if (result.success) {
        notes.value.unshift(result.data)
        openNote(result.data.id)
        showMessage('新笔记已创建')
      } else {
        showMessage(`创建失败: ${result.error}`)
      }
    }

    const openNote = async (noteId) => {
      // 如果已经加载了笔记内容，直接使用
      const existingNote = notes.value.find(n => n.id === noteId)
      if (existingNote) {
        currentNote.value = existingNote
        return
      }
      
      // 否则从API加载完整笔记
      isLoading.value = true
      const result = await apiService.getNote(noteId)
      isLoading.value = false
      
      if (result.success) {
        currentNote.value = result.data
        
        // 更新列表中的笔记
        const noteIndex = notes.value.findIndex(n => n.id === noteId)
        if (noteIndex !== -1) {
          notes.value[noteIndex] = result.data
        }
      } else {
        showMessage(`加载失败: ${result.error}`)
      }
    }

    const saveNote = async () => {
      if (!currentNote.value) return
      
      isSaving.value = true
      const result = await apiService.updateNote(currentNote.value.id, {
        title: currentNote.value.title || '未命名笔记',
        content: currentNote.value.content
      })
      isSaving.value = false
      
      if (result.success) {
        // 更新本地数据
        const noteIndex = notes.value.findIndex(n => n.id === currentNote.value.id)
        if (noteIndex !== -1) {
          notes.value[noteIndex] = result.data
        }
        currentNote.value = result.data
        showMessage('笔记已保存')
      } else {
        showMessage(`保存失败: ${result.error}`)
      }
    }

    const deleteNote = async () => {
      if (!currentNote.value) return
      
      const result = await apiService.deleteNote(currentNote.value.id)
      
      if (result.success) {
        // 从列表中移除
        notes.value = notes.value.filter(n => n.id !== currentNote.value.id)
        
        // 清空当前笔记
        currentNote.value = null
        
        showMessage('笔记已删除')
      } else {
        showMessage(`删除失败: ${result.error}`)
      }
    }

    const updateNoteTitle = (title) => {
      if (currentNote.value) {
        currentNote.value.title = title
        
        // 更新列表中的笔记标题
        const noteIndex = notes.value.findIndex(n => n.id === currentNote.value.id)
        if (noteIndex !== -1) {
          notes.value[noteIndex].title = title
          notes.value[noteIndex].updatedAt = new Date().toISOString()
        }
      }
    }

    const updateNoteContent = (content) => {
      if (currentNote.value) {
        currentNote.value.content = content
      }
    }

    // 初始化
    onMounted(async () => {
      await loadNotes()
      
      // 如果用户没有笔记，添加示例笔记
      if (notes.value.length === 0) {
        const sampleNotes = [
          {
            title: '欢迎使用 JustNote',
            content: `# 欢迎使用 JustNote 🎉

这是一个简洁的笔记应用，支持 **Markdown** 语法。

## ✨ 主要功能

- **实时预览**：左侧编辑，右侧即时预览
- **Markdown 支持**：标题、列表、代码块、表格等
- **搜索功能**：快速查找笔记
- **云同步**：数据安全存储

## 🚀 快速开始

1. 点击左侧"新建笔记"按钮
2. 在左侧编辑区编写内容
3. 右侧会实时显示预览效果
4. 点击保存按钮保存笔记

试试下面的 Markdown 语法：

### 标题
# 一级标题
## 二级标题
### 三级标题

### 样式
**粗体文本**、*斜体文本*、\`内联代码\`

### 列表
- 无序列表项 1
- 无序列表项 2

1. 有序列表项 1
2. 有序列表项 2

### 代码块
\`\`\`javascript
function hello() {
  console.log('Hello, SimpleNote!');
}
\`\`\`

### 引用
> 这是引用文本

### 链接和图片
[访问 Vue.js](https://vuejs.org)

祝你使用愉快！ 📝`
          },
          {
            title: '购物清单',
            content: `# 购物清单 🛒

## 🍎 生鲜食品
- [ ] 鸡蛋 ×12
- [ ] 牛奶 2L
- [ ] 面包 1条
- [ ] 苹果 6个
- [ ] 香蕉 1把
- [ ] 西红柿 4个

## 🥦 蔬菜类
- [ ] 胡萝卜 2根
- [ ] 土豆 1kg
- [ ] 西兰花 1个
- [ ] 洋葱 3个
- [ ] 大蒜 1头

## 🥩 肉类
- [ ] 鸡胸肉 500g
- [ ] 牛肉片 300g
- [ ] 三文鱼 1块

## 🍞 日常用品
- [ ] 纸巾 12卷
- [ ] 洗发水 1瓶
- [ ] 牙膏 2支
- [ ] 垃圾袋 1卷

## 📝 备注
- 优先购买打折商品
- 检查食品保质期
- 带环保购物袋`
          }
        ]
        
        for (const sample of sampleNotes) {
          await apiService.createNote(sample)
        }
        
        // 重新加载笔记
        await loadNotes()
      }
    })

    return {
      // 状态
      notes,
      currentNote,
      searchQuery,
      isLoading,
      isSaving,
      toastMessage,
      showToast,
      
      // 计算属性
      filteredNotes,
      hasNotes,
      
      // 方法
      handleSearch,
      createNote,
      openNote,
      saveNote,
      deleteNote,
      updateNoteTitle,
      updateNoteContent,
      showMessage
    }
  }
}
</script>

<style scoped>
.app-container {
  display: flex;
  height: 100vh;
  background: #f8f9fa;
}

.empty-main-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
}

.empty-state {
  text-align: center;
  padding: 40px;
  max-width: 500px;
}

.empty-state-icon {
  font-size: 4rem;
  margin-bottom: 20px;
  color: #3498db;
}

.empty-state-text {
  font-size: 1.5rem;
  color: #2c3e50;
  margin-bottom: 15px;
  font-weight: 600;
}

.empty-state-hint {
  font-size: 1rem;
  color: #7f8c8d;
  margin-bottom: 30px;
  line-height: 1.6;
}

.create-first-note-btn {
  padding: 12px 30px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.create-first-note-btn:hover:not(:disabled) {
  background: #2980b9;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}

.create-first-note-btn:disabled {
  background: #95a5a6;
  cursor: not-allowed;
}
</style>