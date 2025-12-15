<template>
  <div id="app">
    <LoginPage v-if="!isLoggedIn" @login-success="handleLoginSuccess" />
    <Home v-else :user="user" @logout="handleLogout" />
  </div>
</template>

<script>
import { ref } from 'vue'
import LoginPage from './views/LoginPage.vue'
import Home from './views/Home.vue'

export default {
  name: 'App',
  components: {
    LoginPage,
    Home,
  },
  setup() {
    const isLoggedIn = ref(!!localStorage.getItem('simplenote_token'))
    const user = ref(JSON.parse(localStorage.getItem('simplenote_user') || 'null'))

    const handleLoginSuccess = (userData) => {
      isLoggedIn.value = true
      user.value = userData
    }

    const handleLogout = () => {
      isLoggedIn.value = false
      user.value = null
      localStorage.removeItem('simplenote_token')
      localStorage.removeItem('simplenote_user')
    }

    return {
      isLoggedIn,
      user,
      handleLoginSuccess,
      handleLogout
    }
  }
}
</script>

<style>
/* 全局样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  background-color: #f8f9fa;
  height: 100vh;
  overflow: hidden;
}

#app {
  height: 100%;
}

/* 全局toast样式 */
.toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.85);
  color: white;
  padding: 12px 18px;
  border-radius: 8px;
  z-index: 10000;
  font-size: 14px;
  animation: slideIn 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  max-width: 300px;
  word-break: break-word;
  font-weight: 500;
}

@keyframes slideIn {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* 自定义滚动条 - 全局 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f8f9fa;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 输入框和按钮基础样式 */
input, textarea, button {
  font-family: inherit;
  font-size: inherit;
}

button {
  cursor: pointer;
}

/* 响应式基础 */
@media (max-width: 768px) {
  .toast {
    bottom: 10px;
    right: 10px;
    left: 10px;
    max-width: none;
    text-align: center;
  }
}
</style>