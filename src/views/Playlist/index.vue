<template>
  <div class="playlist-page">
    <Header />
    
    <div class="playlist-container">
      <div class="playlist-info card" v-if="playlistInfo">
        <div class="info-content">
          <img :src="playlistInfo.cover" :alt="playlistInfo.name" class="playlist-cover" />
          <div class="info-detail">
            <div class="info-tag">歌单</div>
            <h1 class="playlist-name">{{ playlistInfo.name }}</h1>
            <div class="creator-info">
              <el-avatar :src="playlistInfo.creator.avatar" size="32" />
              <span class="creator-name">{{ playlistInfo.creator.name }}</span>
              <span class="create-time">2024-01-01 创建</span>
            </div>
            <p class="playlist-desc">{{ playlistInfo.description }}</p>
            <div class="info-stats">
              <span><el-icon><Headset /></el-icon> {{ formatPlayCount(playlistInfo.playCount) }} 播放</span>
              <span><el-icon><Music /></el-icon> {{ playlistInfo.songCount }} 首歌</span>
            </div>
            <div class="info-actions">
              <el-button type="primary" size="large" @click="playAll">
                <el-icon><VideoPlay /></el-icon>
                播放全部
              </el-button>
              <el-button size="large">
                <el-icon><Plus /></el-icon>
                收藏
              </el-button>
              <el-button size="large">
                <el-icon><Share /></el-icon>
                分享
              </el-button>
            </div>
          </div>
        </div>
      </div>
      
      <div class="songs-section card">
        <div class="section-header">
          <h3 class="section-title">歌曲列表</h3>
          <div class="comments-tab" @click="showComments = !showComments">
            <span>评论 ({{ comments.length }})</span>
            <el-icon><ChatDotRound /></el-icon>
          </div>
        </div>
        
        <SongList :songs="songs" />
      </div>
      
      <div class="comments-section card" v-if="showComments">
        <div class="comments-header">
          <h3>发表评论</h3>
        </div>
        
        <el-form v-if="isLoggedIn" class="comment-form">
          <el-input
            v-model="commentContent"
            type="textarea"
            :rows="3"
            placeholder="写下你的评论..."
            maxlength="200"
            show-word-limit
          />
          <div class="form-actions">
            <el-button type="primary" :loading="commentLoading" @click="submitComment">
              发表评论
            </el-button>
          </div>
        </el-form>
        
        <el-empty v-else description="请先登录后再评论">
          <el-button type="primary" @click="goLogin">去登录</el-button>
        </el-empty>
        
        <div class="comments-list">
          <div class="comment-item" v-for="comment in comments" :key="comment.id">
            <el-avatar :src="comment.avatar" size="40" />
            <div class="comment-content">
              <div class="comment-header">
                <span class="username">{{ comment.username }}</span>
                <span class="time">{{ comment.createTime }}</span>
              </div>
              <p class="comment-text">{{ comment.content }}</p>
              <div class="comment-actions">
                <el-button type="primary" link size="small">
                  <el-icon><ThumbUp /></el-icon>
                  {{ comment.likes }}
                </el-button>
                <el-button link size="small">
                  <el-icon><ChatDotRound /></el-icon>
                  回复
                </el-button>
              </div>
            </div>
          </div>
          
          <el-empty v-if="comments.length === 0" description="暂无评论，快来抢沙发吧~" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import { 
  VideoPlay, Headset, Music, Plus, Share, 
  ChatDotRound, ThumbUp 
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import Header from '@/components/Header/index.vue'
import SongList from '@/components/SongList/index.vue'
import type { Playlist, Song, Comment } from '@/types'

const route = useRoute()
const router = useRouter()
const store = useStore()

const playlistInfo = ref<Playlist | null>(null)
const songs = ref<Song[]>([])
const showComments = ref(false)
const commentContent = ref('')
const commentLoading = ref(false)
const comments = ref<Comment[]>([
  {
    id: 1,
    userId: 1,
    username: '音乐爱好者',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20music%20lover%20friendly&image_size=square',
    content: '这个歌单太棒了！每首歌都是经典，值得反复聆听。',
    createTime: '2024-01-15 12:30',
    likes: 128
  },
  {
    id: 2,
    userId: 2,
    username: '安静时光',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20peaceful%20person&image_size=square',
    content: '听了好多遍了，每次都有新的感受。感谢分享这么好的歌单！',
    createTime: '2024-01-14 09:15',
    likes: 86
  }
])

const isLoggedIn = computed(() => store.getters['user/isLoggedIn'])
const userInfo = computed(() => store.getters['user/userInfo'])

const formatPlayCount = (count: number) => {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}万`
  }
  return count.toString()
}

const fetchPlaylistDetail = async () => {
  const id = Number(route.params.id)
  if (!id) return
  
  const result = await store.dispatch('playlist/fetchPlaylistDetail', id) as {
    info: Playlist
    songs: Song[]
  }
  playlistInfo.value = result.info
  songs.value = result.songs
}

const playAll = () => {
  if (songs.value.length > 0) {
    store.dispatch('player/playPlaylist', songs.value)
  }
}

const submitComment = async () => {
  if (!commentContent.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }
  
  commentLoading.value = true
  try {
    const newComment: Comment = {
      id: Date.now(),
      userId: userInfo.value.id || 0,
      username: userInfo.value.nickname || userInfo.value.username,
      avatar: userInfo.value.avatar,
      content: commentContent.value,
      createTime: dayjs().format('YYYY-MM-DD HH:mm'),
      likes: 0
    }
    
    comments.value.unshift(newComment)
    commentContent.value = ''
    ElMessage.success('评论发表成功')
  } finally {
    commentLoading.value = false
  }
}

const goLogin = () => {
  router.push({ name: 'Login', query: { redirect: route.fullPath } })
}

onMounted(() => {
  fetchPlaylistDetail()
})
</script>

<style lang="scss" scoped>
.playlist-page {
  min-height: 100vh;
  padding-bottom: 100px;
}

.playlist-container {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 24px;
}

.playlist-info {
  padding: 32px;
  margin-bottom: 24px;
  
  .info-content {
    display: flex;
    gap: 32px;
    
    .playlist-cover {
      width: 250px;
      height: 250px;
      border-radius: var(--radius-lg);
      object-fit: cover;
      box-shadow: var(--shadow-lg);
      flex-shrink: 0;
    }
    
    .info-detail {
      flex: 1;
      min-width: 0;
      
      .info-tag {
        display: inline-block;
        background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
        color: white;
        padding: 4px 12px;
        border-radius: var(--radius-full);
        font-size: 12px;
        margin-bottom: 12px;
      }
      
      .playlist-name {
        font-size: 28px;
        font-weight: 600;
        color: var(--text-color);
        margin: 0 0 16px 0;
        line-height: 1.3;
      }
      
      .creator-info {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 16px;
        
        .creator-name {
          font-size: 14px;
          color: var(--text-color);
          font-weight: 500;
        }
        
        .create-time {
          font-size: 13px;
          color: var(--text-lighter);
        }
      }
      
      .playlist-desc {
        font-size: 14px;
        color: var(--text-light);
        line-height: 1.6;
        margin: 0 0 20px 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      
      .info-stats {
        display: flex;
        gap: 24px;
        margin-bottom: 24px;
        
        span {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
          color: var(--text-light);
        }
      }
      
      .info-actions {
        display: flex;
        gap: 12px;
        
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
  }
}

.songs-section {
  padding: 24px;
  margin-bottom: 24px;
  
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border-color);
    
    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: var(--text-color);
      margin: 0;
    }
    
    .comments-tab {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      color: var(--text-light);
      cursor: pointer;
      padding: 6px 16px;
      border-radius: var(--radius-full);
      transition: var(--transition);
      
      &:hover {
        background: var(--bg-color);
        color: var(--primary-color);
      }
    }
  }
}

.comments-section {
  padding: 24px;
  
  .comments-header {
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border-color);
    
    h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--text-color);
      margin: 0;
    }
  }
  
  .comment-form {
    margin-bottom: 32px;
    
    .form-actions {
      text-align: right;
      margin-top: 12px;
    }
  }
  
  .comments-list {
    .comment-item {
      display: flex;
      gap: 16px;
      padding: 20px 0;
      border-bottom: 1px solid var(--border-color);
      
      &:last-child {
        border-bottom: none;
      }
      
      .comment-content {
        flex: 1;
        min-width: 0;
        
        .comment-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
          
          .username {
            font-size: 14px;
            font-weight: 500;
            color: var(--text-color);
          }
          
          .time {
            font-size: 12px;
            color: var(--text-lighter);
          }
        }
        
        .comment-text {
          font-size: 14px;
          color: var(--text-color);
          line-height: 1.6;
          margin: 0 0 12px 0;
        }
        
        .comment-actions {
          display: flex;
          gap: 16px;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .info-content {
    flex-direction: column;
    text-align: center;
    
    .playlist-cover {
      margin: 0 auto;
    }
    
    .info-actions {
      justify-content: center;
      flex-wrap: wrap;
    }
  }
}
</style>
