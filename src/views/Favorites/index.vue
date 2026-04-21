<template>
  <div class="favorites-page">
    <Header />
    
    <div class="favorites-container">
      <div class="favorites-header">
        <h2 class="favorites-title">我的收藏</h2>
        <p class="favorites-desc">共收藏 {{ favoriteSongs.length }} 首歌曲</p>
      </div>
      
      <div class="favorites-content card">
        <template v-if="favoriteSongs.length > 0">
          <div class="content-header">
            <el-button type="primary" size="large" @click="playAll">
              <el-icon><VideoPlay /></el-icon>
              播放全部
            </el-button>
            <el-button size="large" @click="clearAll">
              <el-icon><Delete /></el-icon>
              清空收藏
            </el-button>
          </div>
          
          <SongList :songs="favoriteSongs" />
        </template>
        
        <template v-else>
          <div class="empty-state">
            <el-icon class="empty-icon"><StarFilled /></el-icon>
            <h3>暂无收藏</h3>
            <p>去发现一些喜欢的音乐吧</p>
            <el-button type="primary" size="large" @click="goHome">
              去探索
            </el-button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { VideoPlay, Delete, StarFilled } from '@element-plus/icons-vue'
import Header from '@/components/Header/index.vue'
import SongList from '@/components/SongList/index.vue'
import type { Song } from '@/types'

const router = useRouter()
const store = useStore()

const favorites = computed<number[]>(() => store.getters['playlist/favorites'])

const favoriteSongs = computed<Song[]>(() => {
  const songs: Song[] = [
    { id: 1, title: '夜曲', artist: '周杰伦', album: '十一月的肖邦', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20pop%20music%20album%20cover%20jay%20chou%20style&image_size=square', duration: 240, url: '' },
    { id: 2, title: '稻香', artist: '周杰伦', album: '魔杰座', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=peaceful%20countryside%20music%20album%20cover&image_size=square', duration: 223, url: '' },
    { id: 3, title: '七里香', artist: '周杰伦', album: '七里香', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=summer%20romance%20music%20album%20cover&image_size=square', duration: 258, url: '' },
    { id: 4, title: '青花瓷', artist: '周杰伦', album: '我很忙', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20traditional%20porcelain%20music%20album%20cover%20elegant&image_size=square', duration: 239, url: '' }
  ]
  
  return songs.filter(song => favorites.value.includes(song.id))
})

const playAll = () => {
  if (favoriteSongs.value.length > 0) {
    store.dispatch('player/playPlaylist', favoriteSongs.value)
  }
}

const clearAll = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要清空所有收藏吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    localStorage.removeItem('favorites')
    store.commit('playlist/CLEAR_PLAYLIST')
    ElMessage.success('已清空收藏')
  } catch {
    // 用户取消
  }
}

const goHome = () => {
  router.push('/')
}
</script>

<style lang="scss" scoped>
.favorites-page {
  min-height: 100vh;
  padding-bottom: 100px;
}

.favorites-container {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 24px;
}

.favorites-header {
  margin-bottom: 24px;
  
  .favorites-title {
    font-size: 28px;
    font-weight: 600;
    color: var(--text-color);
    margin: 0 0 8px 0;
  }
  
  .favorites-desc {
    font-size: 14px;
    color: var(--text-light);
    margin: 0;
  }
}

.favorites-content {
  padding: 24px;
  
  .content-header {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border-color);
    
    .el-button {
      border-radius: var(--radius-full);
      padding: 10px 24px;
      
      &.el-button--primary {
        background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
        border: none;
      }
    }
  }
}

.empty-state {
  text-align: center;
  padding: 80px 24px;
  
  .empty-icon {
    font-size: 80px;
    color: var(--text-lighter);
    margin-bottom: 20px;
  }
  
  h3 {
    font-size: 20px;
    color: var(--text-color);
    margin: 0 0 8px 0;
  }
  
  p {
    font-size: 14px;
    color: var(--text-light);
    margin: 0 0 24px 0;
  }
  
  .el-button {
    border-radius: var(--radius-full);
    padding: 10px 32px;
    background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
    border: none;
  }
}
</style>
