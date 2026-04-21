<template>
  <div class="search-page">
    <Header />
    
    <div class="search-container">
      <div class="search-header">
        <h2 class="search-title">搜索结果</h2>
        <p class="search-keyword">关键词：<span>{{ keyword }}</span></p>
      </div>
      
      <el-tabs v-model="activeTab" class="search-tabs">
        <el-tab-pane label="歌曲" name="songs">
          <div class="search-results" v-loading="loading">
            <template v-if="songs.length > 0">
              <SongList :songs="songs" />
            </template>
            <template v-else>
              <div class="empty-state">
                <el-icon class="empty-icon"><Search /></el-icon>
                <p>暂无搜索结果</p>
                <p class="empty-hint">试试其他关键词吧</p>
              </div>
            </template>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="歌单" name="playlists">
          <div class="search-results" v-loading="loading">
            <template v-if="playlists.length > 0">
              <div class="playlist-grid">
                <PlaylistCard 
                  v-for="playlist in playlists" 
                  :key="playlist.id" 
                  :playlist="playlist"
                />
              </div>
            </template>
            <template v-else>
              <div class="empty-state">
                <el-icon class="empty-icon"><Search /></el-icon>
                <p>暂无搜索结果</p>
                <p class="empty-hint">试试其他关键词吧</p>
              </div>
            </template>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { Search } from '@element-plus/icons-vue'
import Header from '@/components/Header/index.vue'
import SongList from '@/components/SongList/index.vue'
import PlaylistCard from '@/components/PlaylistCard/index.vue'
import type { Song, Playlist } from '@/types'

const route = useRoute()
const store = useStore()

const activeTab = ref('songs')
const loading = ref(false)
const songs = ref<Song[]>([])
const playlists = ref<Playlist[]>([])

const keyword = computed(() => route.query.keyword as string || '')

const handleSearch = async () => {
  if (!keyword.value) return
  
  loading.value = true
  try {
    const result = await store.dispatch('playlist/search', keyword.value) as {
      songs: Song[]
      playlists: Playlist[]
    }
    songs.value = result.songs
    playlists.value = result.playlists
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (keyword.value) {
    handleSearch()
  }
})

watch(() => route.query.keyword, () => {
  if (keyword.value) {
    handleSearch()
  }
})
</script>

<style lang="scss" scoped>
.search-page {
  min-height: 100vh;
  padding-bottom: 100px;
}

.search-container {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 24px;
}

.search-header {
  margin-bottom: 24px;
  
  .search-title {
    font-size: 24px;
    font-weight: 600;
    color: var(--text-color);
    margin: 0 0 8px 0;
  }
  
  .search-keyword {
    font-size: 14px;
    color: var(--text-light);
    margin: 0;
    
    span {
      color: var(--primary-color);
      font-weight: 500;
    }
  }
}

.search-tabs {
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-md);
  
  :deep(.el-tabs__header) {
    margin-bottom: 24px;
    border-bottom: 1px solid var(--border-color);
  }
  
  :deep(.el-tabs__item) {
    font-size: 15px;
    height: 40px;
    line-height: 40px;
    
    &.is-active {
      color: var(--primary-color);
      font-weight: 600;
    }
  }
  
  :deep(.el-tabs__active-bar) {
    background: linear-gradient(90deg, var(--primary-color) 0%, var(--secondary-color) 100%);
  }
}

.search-results {
  min-height: 300px;
}

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}

.empty-state {
  text-align: center;
  padding: 80px 24px;
  
  .empty-icon {
    font-size: 64px;
    color: var(--text-lighter);
    margin-bottom: 16px;
  }
  
  p {
    font-size: 16px;
    color: var(--text-light);
    margin: 8px 0;
  }
  
  .empty-hint {
    font-size: 14px;
    color: var(--text-lighter);
  }
}
</style>
