<template>
  <div class="login-container">
    <div class="login-box">
      <h1>📝 JustNote</h1>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="username">用户名</label>
          <input 
            type="text" 
            id="username" 
            class="form-control" 
            v-model="form.username" 
            placeholder="请输入用户名"
            :disabled="isLoading"
            required
          />
        </div>
        
        <div class="form-group">
          <label for="password">密码</label>
          <input 
            type="password" 
            id="password" 
            class="form-control" 
            v-model="form.password" 
            placeholder="请输入密码"
            :disabled="isLoading"
            required
            @keyup.enter="handleLogin"
          />
          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>
        </div>
        
        <button 
          type="submit" 
          class="login-btn" 
          :disabled="isLoading || !form.username || !form.password"
        >
          <span v-if="isLoading">登录中...</span>
          <span v-else>登录</span>
        </button>
      </form>
      
      <div class="demo-credentials">
        <p>测试账号：</p>
        <p>user / qwe123</p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import ApiService from '../api/api'

export default {
  name: 'LoginPage',
  emits: ['login-success'],
  setup(props, { emit }) {
    const apiService = new ApiService()
    const form = reactive({
      username: '',
      password: ''
    })
    const isLoading = ref(false)
    const errorMessage = ref('')

    const handleLogin = async () => {
      if (!form.username.trim() || !form.password.trim()) {
        errorMessage.value = '请输入用户名和密码'
        return
      }

      isLoading.value = true
      errorMessage.value = ''

      try {
        const result = await apiService.login(form.username, form.password)
        
        if (result.success) {
          // 登录成功，通知父组件
          emit('login-success', result.data.user)
        } else {
          errorMessage.value = result.error || '登录失败，请重试'
        }
      } catch (error) {
        errorMessage.value = '网络错误，请检查连接'
      } finally {
        isLoading.value = false
      }
    }

    return {
      form,
      isLoading,
      errorMessage,
      handleLogin
    }
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
}

.login-box {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.login-box h1 {
  color: #2c3e50;
  margin-bottom: 30px;
  text-align: center;
  font-size: 1.8rem;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #555;
  font-weight: 500;
}

.form-control {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-control:focus {
  outline: none;
  border-color: #3498db;
}

.form-control:disabled {
  background-color: #f8f9fa;
  cursor: not-allowed;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: background-color 0.2s;
}

.login-btn:hover:not(:disabled) {
  background: #2980b9;
}

.login-btn:disabled {
  background: #95a5a6;
  cursor: not-allowed;
}

.error-message {
  color: #e74c3c;
  font-size: 0.9rem;
  margin-top: 5px;
  min-height: 20px;
}

.demo-credentials {
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  text-align: center;
  font-size: 0.9rem;
  color: #7f8c8d;
}

.demo-credentials p {
  margin: 5px 0;
}

.demo-credentials p:first-child {
  font-weight: 600;
  margin-bottom: 10px;
}
</style>