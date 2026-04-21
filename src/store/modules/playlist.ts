import { Module } from 'vuex'

interface Playlist {
  id: number
  name: string
  cover: string
  description: string
  playCount: number
  songCount: number
  creator: {
    id: number
    name: string
    avatar: string
  }
}

interface Song {
  id: number
  title: string
  artist: string
  album: string
  cover: string
  duration: number
  url: string
}

interface PlaylistState {
  playlists: Playlist[]
  currentPlaylist: {
    info: Playlist | null
    songs: Song[]
  }
  favorites: number[]
  comments: Record<number, Array<{
    id: number
    userId: number
    username: string
    avatar: string
    content: string
    createTime: string
    likes: number
  }>>
  ratings: Record<number, {
    rating: number
    total: number
    count: number
  }>
}

const playlist: Module<PlaylistState, unknown> = {
  namespaced: true,
  state: {
    playlists: [],
    currentPlaylist: {
      info: null,
      songs: []
    },
    favorites: JSON.parse(localStorage.getItem('favorites') || '[]'),
    comments: {},
    ratings: {}
  },
  mutations: {
    SET_PLAYLISTS(state, playlists: Playlist[]) {
      state.playlists = playlists
    },
    SET_CURRENT_PLAYLIST(state, { info, songs }: { info: Playlist; songs: Song[] }) {
      state.currentPlaylist = { info, songs }
    },
    ADD_FAVORITE(state, songId: number) {
      if (!state.favorites.includes(songId)) {
        state.favorites.push(songId)
        localStorage.setItem('favorites', JSON.stringify(state.favorites))
      }
    },
    REMOVE_FAVORITE(state, songId: number) {
      state.favorites = state.favorites.filter(id => id !== songId)
      localStorage.setItem('favorites', JSON.stringify(state.favorites))
    },
    ADD_COMMENT(state, { id, comment }: { id: number; comment: PlaylistState['comments'][number][0] }) {
      if (!state.comments[id]) {
        state.comments[id] = []
      }
      state.comments[id].unshift(comment)
    },
    SET_RATING(state, { id, rating }: { id: number; rating: number }) {
      if (!state.ratings[id]) {
        state.ratings[id] = { rating: 0, total: 0, count: 0 }
      }
      state.ratings[id].total += rating
      state.ratings[id].count += 1
      state.ratings[id].rating = state.ratings[id].total / state.ratings[id].count
    }
  },
  actions: {
    async fetchPlaylists({ commit }, _params: { page: number; pageSize: number }) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const playlists: Playlist[] = [
            { id: 1, name: '华语经典老歌', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20classic%20music%20album%20cover%20warm%20tones&image_size=square', description: '回忆那些年的经典老歌', playCount: 125800, songCount: 50, creator: { id: 1, name: '音乐达人', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20music%20lover%20friendly&image_size=square' } },
            { id: 2, name: '治愈系轻音乐', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=peaceful%20piano%20music%20album%20cover%20soft%20colors&image_size=square', description: '让心灵得到片刻宁静', playCount: 89600, songCount: 35, creator: { id: 2, name: '安静时光', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20peaceful%20person&image_size=square' } },
            { id: 3, name: '运动健身必备', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fitness%20gym%20workout%20music%20energetic%20album%20cover&image_size=square', description: '充满活力的运动音乐', playCount: 156200, songCount: 40, creator: { id: 3, name: '健身教练', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20fitness%20trainer&image_size=square' } },
            { id: 4, name: '浪漫情歌精选', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=romantic%20love%20songs%20album%20cover%20pink%20rose&image_size=square', description: '献给最爱的人', playCount: 208900, songCount: 45, creator: { id: 4, name: '浪漫诗人', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20romantic%20poet&image_size=square' } },
            { id: 5, name: '学习工作专注', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=study%20work%20concentration%20music%20album%20cover%20calm&image_size=square', description: '提高专注力的背景音乐', playCount: 98700, songCount: 30, creator: { id: 5, name: '效率达人', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20productive%20person&image_size=square' } },
            { id: 6, name: '睡前助眠音乐', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sleep%20relaxation%20music%20album%20cover%20night%20moon&image_size=square', description: '帮你安然入睡', playCount: 76500, songCount: 25, creator: { id: 6, name: '睡眠专家', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20sleep%20expert&image_size=square' } }
          ]
          commit('SET_PLAYLISTS', playlists)
          resolve({ playlists, total: 20 })
        }, 300)
      })
    },
    async fetchPlaylistDetail({ commit }, id: number) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const songs: Song[] = [
            { id: 1, title: '夜曲', artist: '周杰伦', album: '十一月的肖邦', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20pop%20music%20album%20cover%20jay%20chou%20style&image_size=square', duration: 240, url: '' },
            { id: 2, title: '稻香', artist: '周杰伦', album: '魔杰座', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=peaceful%20countryside%20music%20album%20cover&image_size=square', duration: 223, url: '' },
            { id: 3, title: '七里香', artist: '周杰伦', album: '七里香', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=summer%20romance%20music%20album%20cover&image_size=square', duration: 258, url: '' },
            { id: 4, title: '青花瓷', artist: '周杰伦', album: '我很忙', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20traditional%20porcelain%20music%20album%20cover%20elegant&image_size=square', duration: 239, url: '' },
            { id: 5, title: '告白气球', artist: '周杰伦', album: '周杰伦的床边故事', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=romantic%20balloon%20love%20song%20album%20cover%20pink&image_size=square', duration: 215, url: '' },
            { id: 6, title: '晴天', artist: '周杰伦', album: '叶惠美', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sunny%20day%20youth%20music%20album%20cover%20bright&image_size=square', duration: 267, url: '' },
            { id: 7, title: '简单爱', artist: '周杰伦', album: '范特西', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=simple%20love%20first%20crush%20music%20album%20cover&image_size=square', duration: 235, url: '' },
            { id: 8, title: '听妈妈的话', artist: '周杰伦', album: '依然范特西', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=warm%20family%20love%20music%20album%20cover&image_size=square', duration: 242, url: '' }
          ]
          
          const info: Playlist = {
            id,
            name: '华语经典老歌',
            cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20classic%20music%20album%20cover%20warm%20tones&image_size=square',
            description: '回忆那些年的经典老歌',
            playCount: 125800,
            songCount: songs.length,
            creator: { id: 1, name: '音乐达人', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20music%20lover%20friendly&image_size=square' }
          }
          
          commit('SET_CURRENT_PLAYLIST', { info, songs })
          resolve({ info, songs })
        }, 300)
      })
    },
    async search({ _commit }, keyword: string) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const songs: Song[] = [
            { id: 1, title: '夜曲', artist: '周杰伦', album: '十一月的肖邦', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20pop%20music%20album%20cover%20jay%20chou%20style&image_size=square', duration: 240, url: '' },
            { id: 2, title: '稻香', artist: '周杰伦', album: '魔杰座', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=peaceful%20countryside%20music%20album%20cover&image_size=square', duration: 223, url: '' },
            { id: 9, title: '以父之名', artist: '周杰伦', album: '叶惠美', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cinematic%20music%20album%20cover%20dramatic&image_size=square', duration: 327, url: '' },
            { id: 10, title: '双截棍', artist: '周杰伦', album: '范特西', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=martial%20arts%20rock%20music%20album%20cover&image_size=square', duration: 200, url: '' }
          ]
          
          const playlists: Playlist[] = [
            { id: 1, name: '周杰伦精选', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=jay%20chou%20greatest%20hits%20album%20cover&image_size=square', description: '周杰伦经典歌曲合集', playCount: 500000, songCount: 100, creator: { id: 1, name: '杰迷', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20jay%20chou%20fan&image_size=square' } }
          ]
          
          resolve({ songs, playlists })
        }, 300)
      })
    },
    toggleFavorite({ commit, state }, songId: number) {
      if (state.favorites.includes(songId)) {
        commit('REMOVE_FAVORITE', songId)
      } else {
        commit('ADD_FAVORITE', songId)
      }
    },
    async addComment({ commit }, { id, comment }: { id: number; comment: PlaylistState['comments'][number][0] }) {
      return new Promise((resolve) => {
        setTimeout(() => {
          commit('ADD_COMMENT', { id, comment })
          resolve({ success: true })
        }, 200)
      })
    },
    async submitRating({ commit }, { id, rating }: { id: number; rating: number }) {
      return new Promise((resolve) => {
        setTimeout(() => {
          commit('SET_RATING', { id, rating })
          resolve({ success: true })
        }, 200)
      })
    }
  },
  getters: {
    playlists: (state) => state.playlists,
    currentPlaylist: (state) => state.currentPlaylist,
    favorites: (state) => state.favorites,
    isFavorite: (state) => (songId: number) => state.favorites.includes(songId),
    getComments: (state) => (id: number) => state.comments[id] || [],
    getRating: (state) => (id: number) => state.ratings[id] || { rating: 0, total: 0, count: 0 }
  }
}

export default playlist
