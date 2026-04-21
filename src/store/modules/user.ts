import { Module } from 'vuex'

interface UserState {
  isLoggedIn: boolean
  userInfo: {
    id: number | null
    username: string
    email: string
    avatar: string
    nickname: string
    description: string
  }
  token: string | null
}

const user: Module<UserState, unknown> = {
  namespaced: true,
  state: {
    isLoggedIn: localStorage.getItem('isLoggedIn') === 'true',
    userInfo: {
      id: null,
      username: '',
      email: '',
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20user%20avatar%20portrait%20style&image_size=square',
      nickname: '',
      description: ''
    },
    token: localStorage.getItem('token')
  },
  mutations: {
    SET_LOGIN_STATUS(state, status: boolean) {
      state.isLoggedIn = status
      localStorage.setItem('isLoggedIn', status.toString())
    },
    SET_USER_INFO(state, userInfo: UserState['userInfo']) {
      state.userInfo = { ...state.userInfo, ...userInfo }
    },
    SET_TOKEN(state, token: string) {
      state.token = token
      localStorage.setItem('token', token)
    },
    LOGOUT(state) {
      state.isLoggedIn = false
      state.token = null
      state.userInfo = {
        id: null,
        username: '',
        email: '',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20user%20avatar%20portrait%20style&image_size=square',
        nickname: '',
        description: ''
      }
      localStorage.removeItem('isLoggedIn')
      localStorage.removeItem('token')
    }
  },
  actions: {
    async login({ commit }, { username, password }: { username: string; password: string }) {
      return new Promise((resolve) => {
        setTimeout(() => {
          commit('SET_LOGIN_STATUS', true)
          commit('SET_TOKEN', 'mock-token-' + Date.now())
          commit('SET_USER_INFO', {
            id: 1,
            username,
            email: username + '@example.com',
            avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=portrait%20of%20young%20person%20friendly%20smile&image_size=square',
            nickname: username,
            description: '这个人很懒，什么都没留下~'
          })
          resolve(true)
        }, 500)
      })
    },
    async register({ _commit }, { username, email, password }: { username: string; email: string; password: string }) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ success: true, message: '注册成功' })
        }, 500)
      })
    },
    async updateProfile({ commit }, userInfo: Partial<UserState['userInfo']>) {
      return new Promise((resolve) => {
        setTimeout(() => {
          commit('SET_USER_INFO', userInfo)
          resolve({ success: true, message: '更新成功' })
        }, 500)
      })
    },
    logout({ commit }) {
      commit('LOGOUT')
    }
  },
  getters: {
    isLoggedIn: (state) => state.isLoggedIn,
    userInfo: (state) => state.userInfo
  }
}

export default user
