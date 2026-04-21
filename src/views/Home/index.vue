<template>
  <div class="home-page">
    <Header />
    
    <div class="home-container">
      <section class="banner-section">
        <div class="banner-content">
          <h1 class="banner-title">发现好音乐</h1>
          <p class="banner-desc">探索无数精彩歌单，发现属于你的音乐世界</p>
          <el-button type="primary" size="large" class="banner-btn" @click="goExplore">
            开始探索
          </el-button>
        </div>
        <div class="banner-image">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20notes%20floating%20colorful%20abstract%20art%20soft%20pastel%20colors&image_size=landscape_16_9" alt="音乐" />
        </div>
      </section>
      
      <section class="recommend-section">
        <div class="section-header">
          <h2 class="section-title">热门歌单</h2>
          <a href="#" class="section-more">查看更多 ></a>
        </div>
        
        <div class="playlist-grid" v-loading="loading">
          <PlaylistCard 
            v-for="playlist in playlists" 
            :key="playlist.id" 
            :playlist="playlist"
          />
        </div>
        
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="total"
            :page-sizes="[6, 12, 24]"
            layout="total, sizes, prev, pager, next"
            @current-change="handlePageChange"
            @size-change="handleSizeChange"
          />
        </div>
      </section>
      
      <section class="charts-section">
        <div class="section-header">
          <h2 class="section-title">数据统计</h2>
        </div>
        <div class="charts-container">
          <div class="chart-card">
            <h3>播放趋势</h3>
            <div ref="lineChartRef" class="chart"></div>
          </div>
          <div class="chart-card">
            <h3>音乐风格分布</h3>
            <div ref="pieChartRef" class="chart"></div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import Header from '@/components/Header/index.vue'
import PlaylistCard from '@/components/PlaylistCard/index.vue'
import type { Playlist } from '@/types'

const router = useRouter()
const store = useStore()

const loading = ref(false)
const playlists = ref<Playlist[]>([])
const currentPage = ref(1)
const pageSize = ref(6)
const total = ref(0)

const lineChartRef = ref<HTMLDivElement>()
const pieChartRef = ref<HTMLDivElement>()
let lineChart: ECharts | null = null
let pieChart: ECharts | null = null

const goExplore = () => {
  router.push('/search')
}

const fetchPlaylists = async () => {
  loading.value = true
  try {
    const result = await store.dispatch('playlist/fetchPlaylists', {
      page: currentPage.value,
      pageSize: pageSize.value
    }) as { playlists: Playlist[]; total: number }
    playlists.value = result.playlists
    total.value = result.total
  } finally {
    loading.value = false
  }
}

const handlePageChange = () => {
  fetchPlaylists()
}

const handleSizeChange = () => {
  currentPage.value = 1
  fetchPlaylists()
}

const initLineChart = () => {
  if (!lineChartRef.value) return
  
  lineChart = echarts.init(lineChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: 'var(--border-color)',
      textStyle: {
        color: 'var(--text-color)'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      axisLine: {
        lineStyle: {
          color: 'var(--border-color)'
        }
      },
      axisLabel: {
        color: 'var(--text-light)'
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        show: false
      },
      splitLine: {
        lineStyle: {
          color: 'var(--border-color)',
          type: 'dashed'
        }
      },
      axisLabel: {
        color: 'var(--text-light)'
      }
    },
    series: [
      {
        name: '播放次数',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        itemStyle: {
          color: 'var(--primary-color)'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(102, 179, 255, 0.3)' },
              { offset: 1, color: 'rgba(102, 179, 255, 0.05)' }
            ]
          }
        },
        data: [120, 132, 101, 134, 90, 230, 210]
      }
    ]
  }
  
  lineChart.setOption(option)
}

const initPieChart = () => {
  if (!pieChartRef.value) return
  
  pieChart = echarts.init(pieChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: 'var(--border-color)',
      textStyle: {
        color: 'var(--text-color)'
      }
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      itemGap: 16,
      textStyle: {
        color: 'var(--text-light)',
        fontSize: 13
      }
    },
    series: [
      {
        name: '音乐风格',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold',
            color: 'var(--text-color)'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 1048, name: '流行', itemStyle: { color: '#66b3ff' } },
          { value: 735, name: '摇滚', itemStyle: { color: '#ff99cc' } },
          { value: 580, name: '民谣', itemStyle: { color: '#99ffcc' } },
          { value: 484, name: '电子', itemStyle: { color: '#ffcc99' } },
          { value: 300, name: '古典', itemStyle: { color: '#cc99ff' } }
        ]
      }
    ]
  }
  
  pieChart.setOption(option)
}

const handleResize = () => {
  lineChart?.resize()
  pieChart?.resize()
}

onMounted(() => {
  fetchPlaylists()
  
  nextTick(() => {
    initLineChart()
    initPieChart()
    window.addEventListener('resize', handleResize)
  })
})
</script>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh;
}

.home-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
}

.banner-section {
  display: flex;
  align-items: center;
  gap: 40px;
  padding: 40px;
  background: linear-gradient(135deg, rgba(102, 179, 255, 0.1) 0%, rgba(255, 153, 204, 0.1) 100%);
  border-radius: var(--radius-lg);
  margin-bottom: 40px;
  
  .banner-content {
    flex: 1;
    
    .banner-title {
      font-size: 42px;
      font-weight: 600;
      background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin: 0 0 16px 0;
    }
    
    .banner-desc {
      font-size: 16px;
      color: var(--text-light);
      margin: 0 0 32px 0;
      line-height: 1.6;
    }
    
    .banner-btn {
      padding: 14px 40px;
      font-size: 16px;
      background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
      border: none;
      border-radius: var(--radius-full);
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-lg);
      }
    }
  }
  
  .banner-image {
    width: 400px;
    height: 300px;
    border-radius: var(--radius-lg);
    overflow: hidden;
    box-shadow: var(--shadow-lg);
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}

.recommend-section, .charts-section {
  margin-bottom: 48px;
  
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    
    .section-title {
      font-size: 24px;
      font-weight: 600;
      color: var(--text-color);
      margin: 0;
      position: relative;
      
      &::before {
        content: '';
        position: absolute;
        left: 0;
        bottom: -8px;
        width: 40px;
        height: 4px;
        background: linear-gradient(90deg, var(--primary-color) 0%, var(--secondary-color) 100%);
        border-radius: var(--radius-full);
      }
    }
    
    .section-more {
      font-size: 14px;
      color: var(--text-light);
      
      &:hover {
        color: var(--primary-color);
      }
    }
  }
  
  .playlist-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 24px;
  }
  
  .pagination-wrapper {
    margin-top: 32px;
  }
}

.charts-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  
  .chart-card {
    background: var(--bg-white);
    border-radius: var(--radius-lg);
    padding: 24px;
    box-shadow: var(--shadow-md);
    
    h3 {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-color);
      margin: 0 0 20px 0;
    }
    
    .chart {
      width: 100%;
      height: 300px;
    }
  }
}

@media (max-width: 768px) {
  .banner-section {
    flex-direction: column;
    text-align: center;
    padding: 24px;
    
    .banner-content {
      .banner-title {
        font-size: 32px;
      }
    }
    
    .banner-image {
      width: 100%;
      order: -1;
    }
  }
  
  .charts-container {
    grid-template-columns: 1fr;
  }
}
</style>
