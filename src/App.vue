<template>
  <div class="app-container">
    <router-view />
    <MusicPlayer v-if="currentSong" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useStore } from 'vuex'
import MusicPlayer from './components/MusicPlayer/index.vue'

const store = useStore()
const currentSong = computed(() => store.state.player.currentSong)
</script>

<style lang="scss" scoped>
.app-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding-bottom: 80px;
}
</style>
