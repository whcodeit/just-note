import axios from 'axios'

const API_BASE_URL = 'https://note.whok.top'

class ApiService {
  constructor() {
    this.token = localStorage.getItem('simplenote_token')
    this.user = JSON.parse(localStorage.getItem('simplenote_user') || 'null')
    this.axios = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { 'Authorization': `Bearer ${this.token}` })
      }
    })
  }

  setAuth(token, user) {
    this.token = token
    this.user = user
    if (token) {
      localStorage.setItem('simplenote_token', token)
      localStorage.setItem('simplenote_user', JSON.stringify(user))
      this.axios.defaults.headers['Authorization'] = `Bearer ${token}`
    } else {
      localStorage.removeItem('simplenote_token')
      localStorage.removeItem('simplenote_user')
      delete this.axios.defaults.headers['Authorization']
    }
  }

  async login(username, password) {
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (username === 'admin' && password === 'admin123') {
        const data = {
          token: 'mock-jwt-token-123456',
          user: { id: 1, username: 'admin', email: 'admin@example.com' }
        }
        this.setAuth(data.token, data.user)
        return { success: true, data }
      }else if(username === 'user' && password === 'qwe123') {
        const data = {
          token: 'mock-jwt-token-123456',
          user: { id: 1, username: 'user', email: 'user@example.com' }
        }
        this.setAuth(data.token, data.user)
        return { success: true, data }
      }
      
      return { success: false, error: '用户名或密码错误' }
    } catch (error) {
      return { success: false, error: '登录失败' }
    }
  }

  async getNotes() {
    try {
      await new Promise(resolve => setTimeout(resolve, 800))
      const notes = JSON.parse(localStorage.getItem(`simplenote_notes_${this.user?.id}`) || '[]')
      return { success: true, data: notes }
    } catch (error) {
      return { success: false, error: '获取失败' }
    }
  }

  async createNote(noteData) {
    try {
      await new Promise(resolve => setTimeout(resolve, 600))
      const notes = JSON.parse(localStorage.getItem(`simplenote_notes_${this.user?.id}`) || '[]')
      const newNote = {
        ...noteData,
        id: Date.now().toString(),
        userId: this.user.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      notes.unshift(newNote)
      localStorage.setItem(`simplenote_notes_${this.user?.id}`, JSON.stringify(notes))
      return { success: true, data: newNote }
    } catch (error) {
      return { success: false, error: '创建失败' }
    }
  }

  async updateNote(id, noteData) {
    try {
      await new Promise(resolve => setTimeout(resolve, 600))
      const notes = JSON.parse(localStorage.getItem(`simplenote_notes_${this.user?.id}`) || '[]')
      const index = notes.findIndex(n => n.id === id)
      if (index === -1) return { success: false, error: '笔记不存在' }
      
      notes[index] = { ...notes[index], ...noteData, updatedAt: new Date().toISOString() }
      localStorage.setItem(`simplenote_notes_${this.user?.id}`, JSON.stringify(notes))
      return { success: true, data: notes[index] }
    } catch (error) {
      return { success: false, error: '更新失败' }
    }
  }

  async deleteNote(id) {
    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      const notes = JSON.parse(localStorage.getItem(`simplenote_notes_${this.user?.id}`) || '[]')
      const filtered = notes.filter(n => n.id !== id)
      localStorage.setItem(`simplenote_notes_${this.user?.id}`, JSON.stringify(filtered))
      return { success: true }
    } catch (error) {
      return { success: false, error: '删除失败' }
    }
  }
}

export default ApiService