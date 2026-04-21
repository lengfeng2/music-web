<template>
  <div class="music-player">
    <audio
      ref="audioRef"
      :src="currentSong?.url"
      @timeupdate="handleTimeUpdate"
      @durationchange="handleDurationChange"
      @ended="handleEnded"
      @play="onPlay"
      @pause="onPause"
    />
    
    <div class="player-content">
      <div class="song-info">
        <div class="song-cover" :class="{ spinning: isPlaying }">
          <img :src="currentSong?.cover" :alt="currentSong?.title" />
          <div class="cover-center"></div>
        </div>
        <div class="song-detail">
          <h4 class="song-title">{{ currentSong?.title }}</h4>
          <p class="song-artist">{{ currentSong?.artist }}</p>
        </div>
      </div>
      
      <div class="player-controls">
        <div class="control-buttons">
          <el-button circle @click="togglePlayMode" :title="playModeText">
            <el-icon v-if="playMode === 'sequence'"><Grid /></el-icon>
            <el-icon v-else-if="playMode === 'loop'"><RefreshRight /></el-icon>
            <el-icon v-else><Share /></el-icon>
          </el-button>
          <el-button circle size="large" @click="prevSong">
            <el-icon><DoubleLeft /></el-icon>
          </el-button>
          <el-button type="primary" circle size="large" class="play-btn" @click="togglePlay">
            <el-icon v-if="isPlaying"><VideoPause /></el-icon>
            <el-icon v-else><VideoPlay /></el-icon>
          </el-button>
          <el-button circle size="large" @click="nextSong">
            <el-icon><DoubleRight /></el-icon>
          </el-button>
          <el-button circle @click="togglePlaylist" :title="播放列表">
            <el-icon><List /></el-icon>
          </el-button>
        </div>
        
        <div class="progress-bar">
          <span class="time">{{ formatTime(currentTime) }}</span>
          <el-slider
            v-model="progressValue"
            :max="duration"
            @change="handleProgressChange"
            :show-tooltip="false"
            class="slider"
          />
          <span class="time">{{ formatTime(duration) }}</span>
        </div>
      </div>
      
      <div class="volume-controls">
        <el-button circle @click="toggleMute">
          <el-icon v-if="volume === 0"><CircleClose /></el-icon>
          <el-icon v-else-if="volume < 0.5"><Microphone /></el-icon>
          <el-icon v-else><VolumeFull /></el-icon>
        </el-button>
        <el-slider
          v-model="volumeValue"
          :max="100"
          @change="handleVolumeChange"
          :show-tooltip="false"
          class="volume-slider"
        />
      </div>
    </div>
    
    <el-drawer
      v-model="showPlaylist"
      title="播放列表"
      direction="btt"
      :size="300"
    >
      <div class="playlist-drawer">
        <div class="playlist-header">
          <span>共 {{ playlist.length }} 首歌曲</span>
          <el-button type="danger" link @click="clearPlaylist">清空列表</el-button>
        </div>
        <el-table :data="playlist" style="width: 100%" @row-click="playSong" :row-class-name="getRowClassName">
          <el-table-column prop="title" label="歌曲" width="200">
            <template #default="{ row }">
              <div class="song-item">
                <el-icon v-if="currentSong?.id === row.id" class="playing-icon"><VideoPlay /></el-icon>
                <span>{{ row.title }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="artist" label="歌手" width="150" />
          <el-table-column prop="album" label="专辑" />
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button type="danger" link @click.stop="removeFromPlaylist(row.id)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useStore } from 'vuex'
import { 
  VideoPlay, VideoPause, DoubleLeft, DoubleRight, 
  Share, RefreshRight, Grid, List, Delete,
  Microphone, VolumeFull, CircleClose
} from '@element-plus/icons-vue'
import type { Song } from '@/types'

const store = useStore()

const audioRef = ref<HTMLAudioElement>()
const showPlaylist = ref(false)

const currentSong = computed<Song | null>(() => store.getters['player/currentSong'])
const playlist = computed<Song[]>(() => store.getters['player/playlist'])
const isPlaying = computed<boolean>(() => store.getters['player/isPlaying'])
const playMode = computed<string>(() => store.getters['player/playMode'])
const volume = computed<number>(() => store.getters['player/volume'])
const currentTime = computed<number>(() => store.getters['player/currentTime'])
const duration = computed<number>(() => store.getters['player/duration'])

const progressValue = computed({
  get: () => currentTime.value,
  set: (val) => val
})

const volumeValue = computed({
  get: () => volume.value * 100,
  set: (val) => store.dispatch('player/setVolume', val / 100)
})

const playModeText = computed(() => {
  switch (playMode.value) {
    case 'sequence': return '顺序播放'
    case 'loop': return '循环播放'
    case 'random': return '随机播放'
    default: return '顺序播放'
  }
})

const formatTime = (time: number) => {
  if (!time) return '00:00'
  const minutes = Math.floor(time / 60)
  const seconds = Math.floor(time % 60)
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

const handleTimeUpdate = (e: Event) => {
  const audio = e.target as HTMLAudioElement
  store.dispatch('player/setCurrentTime', audio.currentTime)
}

const handleDurationChange = (e: Event) => {
  const audio = e.target as HTMLAudioElement
  store.dispatch('player/setDuration', audio.duration)
}

const handleProgressChange = (value: number) => {
  if (audioRef.value) {
    audioRef.value.currentTime = value
    store.dispatch('player/setCurrentTime', value)
  }
}

const handleVolumeChange = (value: number) => {
  store.dispatch('player/setVolume', value / 100)
}

const togglePlay = () => {
  store.dispatch('player/togglePlay')
}

const onPlay = () => {
  store.dispatch('player/togglePlay', true)
}

const onPause = () => {
  store.dispatch('player/togglePlay', false)
}

const nextSong = () => {
  store.dispatch('player/nextSong')
}

const prevSong = () => {
  store.dispatch('player/prevSong')
}

const togglePlayMode = () => {
  store.dispatch('player/togglePlayMode')
}

const toggleMute = () => {
  if (volume.value > 0) {
    store.dispatch('player/setVolume', 0)
  } else {
    store.dispatch('player/setVolume', 0.7)
  }
}

const togglePlaylist = () => {
  showPlaylist.value = !showPlaylist.value
}

const playSong = (row: Song) => {
  store.dispatch('player/playSong', row)
}

const removeFromPlaylist = (songId: number) => {
  store.dispatch('player/REMOVE_FROM_PLAYLIST', songId)
}

const clearPlaylist = () => {
  store.dispatch('player/clearPlaylist')
  showPlaylist.value = false
}

const getRowClassName = ({ row }: { row: Song }) => {
  return currentSong.value?.id === row.id ? 'playing-row' : ''
}

const handleEnded = () => {
  store.dispatch('player/nextSong')
}

watch(isPlaying, (val) => {
  if (audioRef.value && currentSong.value) {
    if (val) {
      audioRef.value.play().catch(() => {})
    } else {
      audioRef.value.pause()
    }
  }
})
</script>

<style lang="scss" scoped>
.music-player {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 200;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.98) 100%);
  backdrop-filter: blur(20px);
  border-top: 1px solid var(--border-color);
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.08);
  padding: 12px 24px;
}

.player-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 24px;
}

.song-info {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 250px;
  
  .song-cover {
    width: 56px;
    height: 56px;
    border-radius: var(--radius-md);
    overflow: hidden;
    position: relative;
    box-shadow: var(--shadow-md);
    
    &.spinning {
      animation: spin 20s linear infinite;
    }
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .cover-center {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 16px;
      height: 16px;
      background: var(--bg-white);
      border-radius: 50%;
      box-shadow: var(--shadow-sm);
    }
  }
  
  .song-detail {
    flex: 1;
    min-width: 0;
    
    .song-title {
      font-size: 14px;
      color: var(--text-color);
      margin: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .song-artist {
      font-size: 12px;
      color: var(--text-lighter);
      margin: 4px 0 0 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.player-controls {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  
  .control-buttons {
    display: flex;
    align-items: center;
    gap: 16px;
    
    .play-btn {
      background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
      border: none;
      
      .el-icon {
        font-size: 20px;
      }
    }
  }
  
  .progress-bar {
    width: 100%;
    max-width: 600px;
    display: flex;
    align-items: center;
    gap: 12px;
    
    .time {
      font-size: 12px;
      color: var(--text-lighter);
      min-width: 40px;
      text-align: center;
    }
    
    .slider {
      flex: 1;
      
      :deep(.el-slider__runway) {
        background: var(--border-color);
        height: 4px;
      }
      
      :deep(.el-slider__bar) {
        background: linear-gradient(90deg, var(--primary-color) 0%, var(--secondary-color) 100%);
        height: 4px;
      }
      
      :deep(.el-slider__button) {
        width: 12px;
        height: 12px;
        border: none;
        background: var(--primary-color);
        opacity: 0;
        transition: opacity 0.2s;
      }
      
      &:hover :deep(.el-slider__button) {
        opacity: 1;
      }
    }
  }
}

.volume-controls {
  width: 150px;
  display: flex;
  align-items: center;
  gap: 8px;
  
  .volume-slider {
    flex: 1;
    
    :deep(.el-slider__runway) {
      background: var(--border-color);
      height: 4px;
    }
    
    :deep(.el-slider__bar) {
      background: var(--primary-color);
      height: 4px;
    }
    
    :deep(.el-slider__button) {
      width: 10px;
      height: 10px;
      border: none;
      background: var(--primary-color);
    }
  }
}

.playlist-drawer {
  padding: 16px;
  
  .playlist-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--border-color);
    
    span {
      font-size: 14px;
      color: var(--text-light);
    }
  }
}

.song-item {
  display: flex;
  align-items: center;
  gap: 8px;
  
  .playing-icon {
    color: var(--primary-color);
    animation: pulse 1s ease-in-out infinite;
  }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

:deep(.playing-row) {
  background: linear-gradient(90deg, rgba(102, 179, 255, 0.1) 0%, transparent 100%);
}
</style>
