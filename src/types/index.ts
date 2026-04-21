export interface User {
  id: number
  username: string
  email: string
  avatar: string
  nickname: string
  description: string
}

export interface Song {
  id: number
  title: string
  artist: string
  album: string
  cover: string
  duration: number
  url: string
}

export interface Playlist {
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

export interface Comment {
  id: number
  userId: number
  username: string
  avatar: string
  content: string
  createTime: string
  likes: number
}

export interface Rating {
  rating: number
  total: number
  count: number
}

export interface PlayerState {
  currentSong: Song | null
  playlist: Song[]
  isPlaying: boolean
  volume: number
  currentTime: number
  duration: number
  playMode: 'sequence' | 'loop' | 'random'
}

export interface UserState {
  isLoggedIn: boolean
  userInfo: User
  token: string | null
}

export interface PlaylistState {
  playlists: Playlist[]
  currentPlaylist: {
    info: Playlist | null
    songs: Song[]
  }
  favorites: number[]
  comments: Record<number, Comment[]>
  ratings: Record<number, Rating>
}

export interface RootState {
  user: UserState
  player: PlayerState
  playlist: PlaylistState
}
