<template>
  <div class="song-list">
    <table class="song-table">
      <thead>
        <tr>
          <th width="50">#</th>
          <th>歌曲</th>
          <th width="150">歌手</th>
          <th width="150">专辑</th>
          <th width="100">时长</th>
          <th width="120">操作</th>
        </tr>
      </thead>
      <tbody>
        <tr 
          v-for="(song, index) in songs" 
          :key="song.id"
          :class="{ 'playing-row': currentSongId === song.id }"
          @click="playSong(song)"
        >
          <td class="index-col">
            <template v-if="currentSongId === song.id">
              <el-icon class="playing-icon"><VideoPlay /></el-icon>
            </template>
            <template v-else>
              {{ index + 1 }}
            </template>
          </td>
          <td class="song-col">
            <div class="song-info">
              <img :src="song.cover" :alt="song.title" class="song-cover" />
              <div class="song-detail">
                <span class="song-title">{{ song.title }}</span>
              </div>
            </div>
          </td>
          <td class="artist-col">{{ song.artist }}</td>
          <td class="album-col">{{ song.album }}</td>
          <td class="duration-col">{{ formatDuration(song.duration) }}</td>
          <td class="action-col" @click.stop>
            <el-tooltip :content="isFavorite(song.id) ? '取消收藏' : '收藏'" placement="top">
              <el-button 
                :type="isFavorite(song.id) ? 'danger' : 'default'" 
                link 
                @click="toggleFavorite(song.id)"
              >
                <el-icon :class="{ 'favorite-icon': isFavorite(song.id) }">
                  <Star v-if="isFavorite(song.id)" />
                  <StarFilled v-else />
                </el-icon>
              </el-button>
            </el-tooltip>
            <el-tooltip content="更多" placement="top">
              <el-button link>
                <el-icon><MoreFilled /></el-icon>
              </el-button>
            </el-tooltip>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useStore } from 'vuex'
import { VideoPlay, Star, StarFilled, MoreFilled } from '@element-plus/icons-vue'
import type { Song } from '@/types'

interface Props {
  songs: Song[]
}

const props = defineProps<Props>()
const store = useStore()

const currentSongId = computed(() => store.getters['player/currentSong']?.id)
const favorites = computed<number[]>(() => store.getters['playlist/favorites'])

const isFavorite = (songId: number) => {
  return favorites.value.includes(songId)
}

const playSong = (song: Song) => {
  store.dispatch('player/playSong', song)
}

const toggleFavorite = (songId: number) => {
  store.dispatch('playlist/toggleFavorite', songId)
}

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
</script>

<style lang="scss" scoped>
.song-list {
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.song-table {
  width: 100%;
  border-collapse: collapse;
  
  thead {
    background: var(--bg-color);
    
    th {
      padding: 16px 12px;
      text-align: left;
      font-size: 13px;
      font-weight: 500;
      color: var(--text-light);
      border-bottom: 1px solid var(--border-color);
    }
  }
  
  tbody {
    tr {
      cursor: pointer;
      transition: var(--transition);
      
      &:hover {
        background: var(--bg-color);
        
        .action-col .el-button {
          opacity: 1;
        }
      }
      
      &.playing-row {
        background: linear-gradient(90deg, rgba(102, 179, 255, 0.1) 0%, transparent 100%);
        
        .song-title {
          color: var(--primary-color);
        }
      }
      
      td {
        padding: 12px;
        border-bottom: 1px solid var(--border-color);
        font-size: 14px;
      }
    }
  }
  
  .index-col {
    text-align: center;
    color: var(--text-lighter);
    font-size: 13px;
    
    .playing-icon {
      color: var(--primary-color);
      animation: pulse 1s ease-in-out infinite;
    }
  }
  
  .song-col {
    .song-info {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .song-cover {
        width: 48px;
        height: 48px;
        border-radius: var(--radius-sm);
        object-fit: cover;
        box-shadow: var(--shadow-sm);
      }
      
      .song-detail {
        flex: 1;
        min-width: 0;
        
        .song-title {
          color: var(--text-color);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
  
  .artist-col, .album-col {
    color: var(--text-light);
  }
  
  .duration-col {
    color: var(--text-lighter);
    font-size: 13px;
  }
  
  .action-col {
    .el-button {
      opacity: 0;
      transition: var(--transition);
      
      &.el-button--text {
        padding: 4px;
        
        .favorite-icon {
          color: #f59e0b;
        }
      }
    }
    
    &:hover .el-button {
      opacity: 1;
    }
  }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
