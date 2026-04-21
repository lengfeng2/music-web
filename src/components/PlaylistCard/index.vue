<template>
  <div class="playlist-card card" @click="goDetail">
    <div class="card-cover">
      <img :src="playlist.cover" :alt="playlist.name" />
      <div class="cover-overlay">
        <el-icon class="play-icon"><VideoPlay /></el-icon>
      </div>
      <div class="play-count">
        <el-icon><Headset /></el-icon>
        <span>{{ formatPlayCount(playlist.playCount) }}</span>
      </div>
    </div>
    <div class="card-info">
      <h4 class="card-name">{{ playlist.name }}</h4>
      <p class="card-desc">{{ playlist.description }}</p>
      <div class="card-creator">
        <el-avatar :src="playlist.creator.avatar" size="20" />
        <span class="creator-name">{{ playlist.creator.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { VideoPlay, Headset } from '@element-plus/icons-vue'
import type { Playlist } from '@/types'

interface Props {
  playlist: Playlist
}

const props = defineProps<Props>()
const router = useRouter()

const goDetail = () => {
  router.push(`/playlist/${props.playlist.id}`)
}

const formatPlayCount = (count: number) => {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}万`
  }
  return count.toString()
}
</script>

<style lang="scss" scoped>
.playlist-card {
  cursor: pointer;
  overflow: hidden;
  transition: var(--transition);
  
  &:hover {
    transform: translateY(-8px);
    
    .cover-overlay {
      opacity: 1;
    }
  }
}

.card-cover {
  position: relative;
  width: 100%;
  padding-top: 100%;
  overflow: hidden;
  
  img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .cover-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: var(--transition);
    
    .play-icon {
      font-size: 48px;
      color: white;
      background: var(--primary-color);
      border-radius: 50%;
      padding: 12px;
    }
  }
  
  .play-count {
    position: absolute;
    top: 8px;
    right: 8px;
    background: rgba(0, 0, 0, 0.5);
    color: white;
    padding: 4px 8px;
    border-radius: var(--radius-full);
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

.card-info {
  padding: 16px;
  
  .card-name {
    font-size: 14px;
    color: var(--text-color);
    margin: 0;
    line-height: 1.5;
    height: 42px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .card-desc {
    font-size: 12px;
    color: var(--text-lighter);
    margin: 8px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  .card-creator {
    display: flex;
    align-items: center;
    gap: 8px;
    
    .creator-name {
      font-size: 12px;
      color: var(--text-light);
    }
  }
}
</style>
