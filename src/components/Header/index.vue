<template>
  <header class="header">
    <div class="header-content">
      <div class="logo" @click="goHome">
        <span class="logo-icon">🎵</span>
        <span class="logo-text">音乐播放器</span>
      </div>
      
      <div class="search-box">
        <el-input
          v-model="keyword"
          placeholder="搜索歌曲、歌单..."
          prefix-icon="Search"
          @keyup.enter="handleSearch"
          class="search-input"
        >
          <template #append>
            <el-button @click="handleSearch">搜索</el-button>
          </template>
        </el-input>
      </div>
      
      <div class="user-actions">
        <template v-if="isLoggedIn">
          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar :src="userInfo.avatar" class="user-avatar" />
              <span class="username">{{ userInfo.nickname || userInfo.username }}</span>
              <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="favorites">我的收藏</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <el-button type="primary" @click="goLogin">登录</el-button>
          <el-button @click="goRegister">注册</el-button>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { ArrowDown } from '@element-plus/icons-vue'
import type { User } from '@/types'

const store = useStore()
const router = useRouter()

const keyword = ref('')
const isLoggedIn = computed(() => store.getters['user/isLoggedIn'])
const userInfo = computed<User>(() => store.getters['user/userInfo'])

const goHome = () => {
  router.push('/')
}

const goLogin = () => {
  router.push('/login')
}

const goRegister = () => {
  router.push('/register')
}

const handleSearch = () => {
  if (keyword.value.trim()) {
    router.push({ name: 'Search', query: { keyword: keyword.value } })
  }
}

const handleCommand = (command: string) => {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'favorites':
      router.push('/favorites')
      break
    case 'logout':
      store.dispatch('user/logout')
      router.push('/')
      break
  }
}
</script>

<style lang="scss" scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow-sm);
  padding: 12px 0;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  
  .logo-icon {
    font-size: 28px;
  }
  
  .logo-text {
    font-size: 20px;
    font-weight: 600;
    background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
}

.search-box {
  flex: 1;
  max-width: 500px;
  margin: 0 40px;
  
  .search-input {
    :deep(.el-input-group__append) {
      padding: 0;
      
      .el-button {
        border-radius: 0 var(--radius-full) var(--radius-full) 0;
        height: 100%;
        padding: 0 24px;
      }
    }
  }
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: var(--radius-full);
  transition: var(--transition);
  
  &:hover {
    background: var(--bg-color);
  }
  
  .user-avatar {
    width: 36px;
    height: 36px;
    border: 2px solid var(--primary-light);
  }
  
  .username {
    max-width: 100px;
    font-size: 14px;
    color: var(--text-color);
  }
  
  .dropdown-icon {
    font-size: 12px;
    color: var(--text-lighter);
  }
}
</style>
