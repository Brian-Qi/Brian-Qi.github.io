import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// 创建应用
const app = createApp(App)

app.use(router)

// 等首屏路由解析完再挂载：
// history 模式下地址栏天然保留深链接，不需要额外的「刷新恢复上次路由」逻辑
//（旧 router-persistence 在 404 兜底存在时恒不生效，已移除）
router.isReady().then(() => {
  app.mount('#app')
})
