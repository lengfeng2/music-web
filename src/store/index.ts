import { createStore } from 'vuex'
import user from './modules/user'
import player from './modules/player'
import playlist from './modules/playlist'

export default createStore({
  modules: {
    user,
    player,
    playlist
  }
})
