<template>
  <div class="profile-page">
    <Header />
    
    <div class="profile-container">
      <div class="profile-card card">
        <div class="profile-header">
          <div class="avatar-section">
            <el-avatar :size="120" :src="userInfo.avatar" class="user-avatar" />
            <el-upload
              class="avatar-uploader"
              :show-file-list="false"
              :on-change="handleAvatarChange"
              :before-upload="beforeAvatarUpload"
              accept="image/*"
            >
              <div class="upload-overlay">
                <el-icon><Camera /></el-icon>
                <span>更换头像</span>
              </div>
            </el-upload>
          </div>
          <div class="info-section">
            <h2 class="user-name">{{ userInfo.nickname || userInfo.username }}</h2>
            <p class="user-email">{{ userInfo.email }}</p>
            <p class="user-desc">{{ userInfo.description || '这个人很懒，什么都没留下~' }}</p>
            <div class="user-stats">
              <div class="stat-item">
                <span class="stat-value">{{ favorites.length }}</span>
                <span class="stat-label">收藏</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">0</span>
                <span class="stat-label">歌单</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">0</span>
                <span class="stat-label">评论</span>
              </div>
            </div>
          </div>
        </div>
        
        <el-tabs v-model="activeTab" class="profile-tabs">
          <el-tab-pane label="编辑资料" name="edit">
            <el-form
              ref="formRef"
              :model="form"
              :rules="rules"
              class="edit-form"
              label-width="100px"
            >
              <el-form-item label="用户名" prop="username">
                <el-input v-model="form.username" placeholder="请输入用户名" />
              </el-form-item>
              
              <el-form-item label="昵称" prop="nickname">
                <el-input v-model="form.nickname" placeholder="请输入昵称" />
              </el-form-item>
              
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="form.email" placeholder="请输入邮箱" />
              </el-form-item>
              
              <el-form-item label="个人简介" prop="description">
                <el-input
                  v-model="form.description"
                  type="textarea"
                  :rows="4"
                  placeholder="介绍一下自己吧..."
                  maxlength="200"
                  show-word-limit
                />
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" :loading="loading" @click="handleSave">
                  保存修改
                </el-button>
                <el-button @click="resetForm">重置</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="修改密码" name="password">
            <el-form
              ref="passwordFormRef"
              :model="passwordForm"
              :rules="passwordRules"
              class="password-form"
              label-width="120px"
            >
              <el-form-item label="原密码" prop="oldPassword">
                <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
              </el-form-item>
              
              <el-form-item label="新密码" prop="newPassword">
                <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
              </el-form-item>
              
              <el-form-item label="确认密码" prop="confirmPassword">
                <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请确认新密码" />
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" :loading="passwordLoading" @click="handleChangePassword">
                  修改密码
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useStore } from 'vuex'
import { ElMessage, type FormInstance, type FormRules, type UploadFile } from 'element-plus'
import { Camera } from '@element-plus/icons-vue'
import Header from '@/components/Header/index.vue'
import type { User } from '@/types'

const store = useStore()

const activeTab = ref('edit')
const loading = ref(false)
const passwordLoading = ref(false)

const formRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()

const userInfo = computed<User>(() => store.getters['user/userInfo'])
const favorites = computed<number[]>(() => store.getters['playlist/favorites'])

const form = reactive({
  username: '',
  nickname: '',
  email: '',
  description: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

watch(userInfo, (val) => {
  form.username = val.username
  form.nickname = val.nickname
  form.email = val.email
  form.description = val.description
}, { immediate: true, deep: true })

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度为 2-20 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

const validateConfirmPassword = (rule: unknown, value: string, callback: (error?: Error) => void) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6-20 个字符', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6-20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const beforeAvatarUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件！')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('头像图片大小不能超过 2MB!')
    return false
  }
  return true
}

const handleAvatarChange = (file: UploadFile) => {
  if (file.raw) {
    const reader = new FileReader()
    reader.onload = (e) => {
      store.dispatch('user/updateProfile', { avatar: e.target?.result as string })
      ElMessage.success('头像更新成功')
    }
    reader.readAsDataURL(file.raw)
  }
}

const handleSave = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await store.dispatch('user/updateProfile', form)
        ElMessage.success('资料修改成功')
      } catch (error) {
        ElMessage.error('修改失败')
      } finally {
        loading.value = false
      }
    }
  })
}

const resetForm = () => {
  formRef.value?.resetFields()
}

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return
  
  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      passwordLoading.value = true
      try {
        ElMessage.success('密码修改成功，请重新登录')
        store.dispatch('user/logout')
      } catch (error) {
        ElMessage.error('密码修改失败')
      } finally {
        passwordLoading.value = false
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.profile-page {
  min-height: 100vh;
  padding-bottom: 100px;
}

.profile-container {
  max-width: 900px;
  margin: 40px auto;
  padding: 0 24px;
}

.profile-card {
  padding: 32px;
}

.profile-header {
  display: flex;
  gap: 40px;
  padding-bottom: 32px;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 32px;
  
  .avatar-section {
    position: relative;
    
    .user-avatar {
      border: 4px solid var(--primary-light);
      box-shadow: var(--shadow-md);
    }
    
    .avatar-uploader {
      cursor: pointer;
      
      .upload-overlay {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 40px;
        background: rgba(0, 0, 0, 0.5);
        border-bottom-left-radius: 60px;
        border-bottom-right-radius: 60px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: var(--transition);
        
        .el-icon {
          font-size: 18px;
          color: white;
        }
        
        span {
          font-size: 12px;
          color: white;
          margin-top: 2px;
        }
      }
      
      &:hover .upload-overlay {
        opacity: 1;
      }
    }
  }
  
  .info-section {
    flex: 1;
    
    .user-name {
      font-size: 28px;
      font-weight: 600;
      color: var(--text-color);
      margin: 0 0 8px 0;
    }
    
    .user-email {
      font-size: 14px;
      color: var(--text-light);
      margin: 0 0 12px 0;
    }
    
    .user-desc {
      font-size: 14px;
      color: var(--text-lighter);
      margin: 0 0 24px 0;
      line-height: 1.6;
    }
    
    .user-stats {
      display: flex;
      gap: 40px;
      
      .stat-item {
        text-align: center;
        
        .stat-value {
          display: block;
          font-size: 24px;
          font-weight: 600;
          background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .stat-label {
          font-size: 13px;
          color: var(--text-lighter);
        }
      }
    }
  }
}

.profile-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 24px;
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

.edit-form, .password-form {
  max-width: 500px;
  
  :deep(.el-form-item__label) {
    font-weight: 500;
  }
}
</style>
