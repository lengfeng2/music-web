import { Module } from 'vuex'

interface Song {
  id: number
  title: string
  artist: string
  album: string
  cover: string
  duration: number
  url: string
}

interface PlayerState {
  currentSong: Song | null
  playlist: Song[]
  isPlaying: boolean
  volume: number
  currentTime: number
  duration: number
  playMode: 'sequence' | 'loop' | 'random'
}

const player: Module<PlayerState, unknown> = {
  namespaced: true,
  state: {
    currentSong: null,
    playlist: [],
    isPlaying: false,
    volume: 0.7,
    currentTime: 0,
    duration: 0,
    playMode: 'sequence'
  },
  mutations: {
    SET_CURRENT_SONG(state, song: Song) {
      state.currentSong = song
    },
    SET_PLAYLIST(state, playlist: Song[]) {
      state.playlist = playlist
    },
    SET_PLAYING(state, isPlaying: boolean) {
      state.isPlaying = isPlaying
    },
    SET_VOLUME(state, volume: number) {
      state.volume = Math.max(0, Math.min(1, volume))
    },
    SET_CURRENT_TIME(state, time: number) {
      state.currentTime = time
    },
    SET_DURATION(state, duration: number) {
      state.duration = duration
    },
    SET_PLAY_MODE(state, mode: PlayerState['playMode']) {
      state.playMode = mode
    },
    ADD_TO_PLAYLIST(state, song: Song) {
      const exists = state.playlist.find(s => s.id === song.id)
      if (!exists) {
        state.playlist.push(song)
      }
    },
    REMOVE_FROM_PLAYLIST(state, songId: number) {
      state.playlist = state.playlist.filter(s => s.id !== songId)
    },
    CLEAR_PLAYLIST(state) {
      state.playlist = []
      state.currentSong = null
      state.isPlaying = false
    }
  },
  actions: {
    playSong({ commit, state }, song: Song) {
      commit('SET_CURRENT_SONG', song)
      commit('ADD_TO_PLAYLIST', song)
      commit('SET_PLAYING', true)
      commit('SET_CURRENT_TIME', 0)
    },
    playPlaylist({ commit }, playlist: Song[]) {
      commit('SET_PLAYLIST', playlist)
      if (playlist.length > 0) {
        commit('SET_CURRENT_SONG', playlist[0])
        commit('SET_PLAYING', true)
        commit('SET_CURRENT_TIME', 0)
      }
    },
    togglePlay({ commit, state }) {
      commit('SET_PLAYING', !state.isPlaying)
    },
    setVolume({ commit }, volume: number) {
      commit('SET_VOLUME', volume)
    },
    setCurrentTime({ commit }, time: number) {
      commit('SET_CURRENT_TIME', time)
    },
    setDuration({ commit }, duration: number) {
      commit('SET_DURATION', duration)
    },
    nextSong({ commit, state, getters }) {
      const { currentSong, playlist, playMode } = state
      if (!currentSong || playlist.length === 0) return
      
      const currentIndex = playlist.findIndex(s => s.id === currentSong.id)
      let nextIndex: number
      
      switch (playMode) {
        case 'random':
          nextIndex = Math.floor(Math.random() * playlist.length)
          break
        case 'loop':
          nextIndex = currentIndex
          break
        default:
          nextIndex = (currentIndex + 1) % playlist.length
      }
      
      commit('SET_CURRENT_SONG', playlist[nextIndex])
      commit('SET_CURRENT_TIME', 0)
      commit('SET_PLAYING', true)
    },
    prevSong({ commit, state }) {
      const { currentSong, playlist } = state
      if (!currentSong || playlist.length === 0) return
      
      const currentIndex = playlist.findIndex(s => s.id === currentSong.id)
      const prevIndex = currentIndex === 0 ? playlist.length - 1 : currentIndex - 1
      
      commit('SET_CURRENT_SONG', playlist[prevIndex])
      commit('SET_CURRENT_TIME', 0)
      commit('SET_PLAYING', true)
    },
    togglePlayMode({ commit, state }) {
      const modes: PlayerState['playMode'][] = ['sequence', 'loop', 'random']
      const currentIndex = modes.indexOf(state.playMode)
      const nextMode = modes[(currentIndex + 1) % modes.length]
      commit('SET_PLAY_MODE', nextMode)
    },
    clearPlaylist({ commit }) {
      commit('CLEAR_PLAYLIST')
    }
  },
  getters: {
    currentSong: (state) => state.currentSong,
    playlist: (state) => state.playlist,
    isPlaying: (state) => state.isPlaying,
    volume: (state) => state.volume,
    currentTime: (state) => state.currentTime,
    duration: (state) => state.duration,
    playMode: (state) => state.playMode,
    currentIndex: (state) => {
      if (!state.currentSong) return -1
      return state.playlist.findIndex(s => s.id === state.currentSong!.id)
    }
  }
}

export default player
