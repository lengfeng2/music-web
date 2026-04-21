<template>
  <div class="song-page">
    <Header />
    
    <div class="song-container">
      <div class="song-info card" v-if="song">
        <div class="info-content">
          <div class="song-cover-wrapper">
            <img :src="song.cover" :alt="song.title" class="song-cover" />
            <div class="cover-shine"></div>
          </div>
          
          <div class="info-detail">
            <div class="info-tag">单曲</div>
            <h1 class="song-title">{{ song.title }}</h1>
            <div class="song-meta">
              <span class="meta-item"><el-icon><User /></el-icon> 歌手：{{ song.artist }}</span>
              <span class="meta-item"><el-icon><Collection /></el-icon> 专辑：{{ song.album }}</span>
              <span class="meta-item"><el-icon><Timer /></el-icon> 时长：{{ formatDuration(song.duration) }}</span>
            </div>
            
            <div class="rating-section">
              <div class="rating-header">
                <span class="rating-label">评分</span>
                <el-rate
                  v-model="currentRating"
                  :max="5"
                  :show-text="true"
                  :texts="['极差', '较差', '一般', '较好', '极好']"
                  :disabled="!isLoggedIn"
                  @change="handleRatingChange"
                />
              </div>
              <div class="rating-info">
                <span class="avg-rating">{{ rating.rating.toFixed(1) }}</span>
                <span class="rating-count">{{ rating.count }} 人评分</span>
              </div>
            </div>
            
            <div class="info-actions">
              <el-button type="primary" size="large" @click="playSong">
                <el-icon><VideoPlay /></el-icon>
                播放
              </el-button>
              <el-button size="large" @click="toggleFavorite">
                <el-icon>
                  <StarFilled v-if="isFavorite(song.id)" />
                  <Star v-else />
                </el-icon>
                {{ isFavorite(song.id) ? '已收藏' : '收藏' }}
              </el-button>
              <el-button size="large">
                <el-icon><Share /></el-icon>
                分享
              </el-button>
            </div>
          </div>
        </div>
      </div>
      
      <div class="comments-section card">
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
  VideoPlay, User, Collection, Timer, 
  Share, Star, StarFilled, ThumbUp, 
  ChatDotRound 
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import Header from '@/components/Header/index.vue'
import type { Song, Comment, Rating } from '@/types'

const route = useRoute()
const router = useRouter()
const store = useStore()

const song = ref<Song | null>(null)
const currentRating = ref(0)
const rating = ref<Rating>({ rating: 0, total: 0, count: 0 })
const commentContent = ref('')
const commentLoading = ref(false)
const comments = ref<Comment[]>([
  {
    id: 1,
    userId: 1,
    username: '音乐爱好者',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20music%20lover%20friendly&image_size=square',
    content: '这首歌真的太好听了！旋律优美，歌词动人，每次听都有新的感受。',
    createTime: '2024-01-15 12:30',
    likes: 128
  }
])

const isLoggedIn = computed(() => store.getters['user/isLoggedIn'])
const userInfo = computed(() => store.getters['user/userInfo'])
const favorites = computed<number[]>(() => store.getters['playlist/favorites'])

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}分${secs}秒`
}

const isFavorite = (songId: number) => {
  return favorites.value.includes(songId)
}

const fetchSongDetail = async () => {
  const id = Number(route.params.id)
  if (!id) return
  
  song.value = {
    id,
    title: '夜曲',
    artist: '周杰伦',
    album: '十一月的肖邦',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20pop%20music%20album%20cover%20jay%20chou%20style&image_size=square',
    duration: 240,
    url: ''
  }
  
  rating.value = store.getters['playlist/getRating'](id)
}

const playSong = () => {
  if (song.value) {
    store.dispatch('player/playSong', song.value)
  }
}

const toggleFavorite = () => {
  if (!isLoggedIn.value) {
    ElMessage.warning('请先登录')
    goLogin()
    return
  }
  
  if (song.value) {
    store.dispatch('playlist/toggleFavorite', song.value.id)
    ElMessage.success(isFavorite(song.value.id) ? '已取消收藏' : '收藏成功')
  }
}

const handleRatingChange = async (val: number) => {
  if (!song.value) return
  
  await store.dispatch('playlist/submitRating', {
    id: song.value.id,
    rating: val
  })
  
  rating.value = store.getters['playlist/getRating'](song.value.id)
  ElMessage.success('评分成功')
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
  fetchSongDetail()
})
</script>

<style lang="scss" scoped>
.song-page {
  min-height: 100vh;
  padding-bottom: 100px;
}

.song-container {
  max-width: 1000px;
  margin: 40px auto;
  padding: 0 24px;
}

.song-info {
  padding: 40px;
  margin-bottom: 24px;
  
  .info-content {
    display: flex;
    gap: 48px;
    
    .song-cover-wrapper {
      position: relative;
      flex-shrink: 0;
      
      .song-cover {
        width: 300px;
        height: 300px;
        border-radius: var(--radius-lg);
        object-fit: cover;
        box-shadow: var(--shadow-lg);
      }
      
      .cover-shine {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.3) 0%, transparent 50%);
        border-radius: var(--radius-lg);
        pointer-events: none;
      }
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
        margin-bottom: 16px;
      }
      
      .song-title {
        font-size: 32px;
        font-weight: 600;
        color: var(--text-color);
        margin: 0 0 20px 0;
        line-height: 1.3;
      }
      
      .song-meta {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-bottom: 24px;
        
        .meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: var(--text-light);
          
          .el-icon {
            color: var(--primary-color);
          }
        }
      }
      
      .rating-section {
        margin-bottom: 28px;
        padding: 20px;
        background: var(--bg-color);
        border-radius: var(--radius-lg);
        
        .rating-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 12px;
          
          .rating-label {
            font-size: 14px;
            color: var(--text-light);
          }
        }
        
        .rating-info {
          display: flex;
          align-items: baseline;
          gap: 12px;
          
          .avg-rating {
            font-size: 36px;
            font-weight: 600;
            background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          
          .rating-count {
            font-size: 13px;
            color: var(--text-lighter);
          }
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
    
    .song-cover-wrapper {
      margin: 0 auto;
    }
    
    .rating-section {
      text-align: center;
    }
    
    .info-actions {
      justify-content: center;
      flex-wrap: wrap;
    }
  }
}
</style>
