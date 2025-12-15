<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <h1>📝 JustNote</h1>
      <div class="user-info">
        <span class="username">欢迎, {{ user.username }}</span>
        <button class="logout-btn" @click="$emit('logout')">退出</button>
      </div>
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input 
          type="text" 
          :value="searchQuery" 
          @input="$emit('search', $event.target.value)"
          placeholder="搜索笔记..." 
        />
      </div>
      <button 
        class="new-note-btn" 
        @click="$emit('new-note')"
        :disabled="isLoading"
      >
        + 新建笔记
      </button>
    </div>
    
    <div class="notes-list">
      <div v-if="isLoading && notes.length === 0" class="loading-note">
        加载中...
      </div>
      
      <div v-else-if="notes.length === 0" class="empty-state">
        <div class="empty-state-icon">📝</div>
        <div class="empty-state-text">没有笔记</div>
      </div>
      
      <div 
        v-for="note in notes" 
        :key="note.id"
        class="note-item" 
        :class="{ active: currentNoteId === note.id }"
        @click="$emit('select-note', note.id)"
      >
        <div class="note-title">{{ note.title || '未命名笔记' }}</div>
        <div class="note-preview">
          {{ getNotePreview(note.content) }}
        </div>
        <div class="note-date">
          {{ formatDate(note.updatedAt) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Sidebar',
  props: {
    user: Object,
    notes: Array,
    searchQuery: String,
    currentNoteId: [String, Number],
    isLoading: Boolean
  },
  emits: ['logout', 'search', 'new-note', 'select-note'],
  methods: {
    getNotePreview(content) {
      return content
        .replace(/[#*_~\`\[\]]/g, '')
        .substring(0, 100) + (content.length > 100 ? '...' : '')
    },
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('zh-CN')
    }
  }
}
</script>

<style scoped>
.sidebar {
  width: 250px; /* 从300px改为250px */
  background: white;
  border-right: 1px solid #e9ecef;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.sidebar-header {
  padding: 20px 16px; /* 调整左右内边距 */
  border-bottom: 1px solid #e9ecef;
  flex-shrink: 0; /* 防止header被压缩 */
}

.sidebar-header h1 {
  font-size: 1.4rem; /* 稍微减小标题大小 */
  color: #2c3e50;
  margin-bottom: 15px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  font-size: 0.9rem;
}

.username {
  font-weight: 600;
  color: #3498db;
  max-width: 140px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.logout-btn {
  padding: 4px 8px;
  background: #f8f9fa;
  color: #7f8c8d;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  white-space: nowrap;
}

.logout-btn:hover {
  background: #e9ecef;
}

.search-box {
  position: relative;
  margin-bottom: 15px;
}

.search-box input {
  width: 100%;
  padding: 8px 10px 8px 28px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 0.85rem;
}

.search-icon {
  position: absolute;
  left: 8px;
  top: 50%;
  transform: translateY(-50%);
  color: #95a5a6;
  font-size: 0.9rem;
}

.new-note-btn {
  width: 100%;
  padding: 10px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: background-color 0.2s;
  font-weight: 500;
}

.new-note-btn:hover:not(:disabled) {
  background: #2980b9;
}

.new-note-btn:disabled {
  background: #95a5a6;
  cursor: not-allowed;
}

.notes-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px 8px; /* 调整左右内边距 */
}

.note-item {
  padding: 10px;
  border: 1px solid #eee;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  background: #fff;
  transition: all 0.2s;
}

.note-item:hover {
  background: #f8f9fa;
  border-color: #3498db;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.note-item.active {
  background: #e3f2fd;
  border-color: #3498db;
  box-shadow: 0 0 0 1px #3498db;
}

.note-title {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 0.95rem;
}

.note-preview {
  font-size: 0.8rem;
  color: #7f8c8d;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 2.8em;
}

.note-date {
  font-size: 0.7rem;
  color: #95a5a6;
  margin-top: 4px;
}

.loading-note {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 0;
  color: #95a5a6;
  font-size: 0.9rem;
}

.empty-state {
  text-align: center;
  padding: 30px 15px;
  color: #95a5a6;
}

.empty-state-icon {
  font-size: 2.5rem;
  margin-bottom: 15px;
  opacity: 0.7;
}

.empty-state-text {
  font-size: 0.95rem;
  margin-bottom: 8px;
  color: #7f8c8d;
}

.empty-state-subtext {
  font-size: 0.8rem;
  color: #bdc3c7;
}

/* 自定义滚动条 */
.notes-list::-webkit-scrollbar {
  width: 4px;
}

.notes-list::-webkit-scrollbar-track {
  background: #f8f9fa;
}

.notes-list::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.notes-list::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    height: 40vh;
  }
  
  .sidebar-header {
    padding: 15px;
  }
  
  .sidebar-header h1 {
    font-size: 1.3rem;
  }
}
</style>