<template>
  <div class="tp-stage">
    <iframe
      ref="frame"
      class="tp-frame"
      :src="PIGGY_URL"
      title="旅行猪猪 · 一池猪咪"
      allow="autoplay; fullscreen; clipboard-write"
      referrerpolicy="no-referrer-when-downgrade"
      @load="onLoad"
    ></iframe>

    <!-- 左上：回摸鱼区（iframe 内部没有返回入口，浮在壳上） -->
    <RouterLink to="/moyu" class="tp-pill tp-back">
      <span class="tp-arrow">←</span>
      摸鱼区
    </RouterLink>

    <!-- 右下：新窗口兜底（CSP 拦掉 iframe 时也能进去） -->
    <a :href="PIGGY_URL" target="_blank" rel="noopener" class="tp-pill tp-open"> ↗ 新窗口 </a>

    <!-- 迟迟没加载出来时的轻提示（不遮挡已加载内容） -->
    <transition name="tp-fade">
      <div v-if="slow" class="tp-slow">
        <span>猪圈还没开门…</span>
        <a :href="PIGGY_URL" target="_blank" rel="noopener">直接去 trapiggy ↗</a>
      </div>
    </transition>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'

// 旅行猪猪（一池猪咪）是独立项目，独立构建、独立部署在子域。
// 这里只做「装在原来单人跑团的位置」的壳：一个全屏 iframe + 两个出口。
const PIGGY_URL = 'https://trapiggy.lycorisnull.com/'

export default {
  name: 'TravelPiggy',
  setup() {
    const frame = ref(null)
    const slow = ref(false)
    let slowTimer = null
    let loaded = false

    function onLoad() {
      loaded = true
      slow.value = false
      clearTimeout(slowTimer)
    }

    onMounted(() => {
      // 固定定位的舞台不占文档高度，锁掉滚动条避免 60px 空白抖动
      document.body.style.overflow = 'hidden'

      // 跨域 iframe 读不到内容，只能靠 load 事件 + 超时兜底提示
      slowTimer = setTimeout(() => {
        if (!loaded) slow.value = true
      }, 10000)
    })

    onUnmounted(() => {
      clearTimeout(slowTimer)
      document.body.style.overflow = ''
    })

    return { frame, slow, onLoad, PIGGY_URL }
  }
}
</script>

<style scoped>
.tp-stage {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  /* 显式视口高度：不依赖父级百分比（祖先带 transform 时 fixed 会改基准） */
  height: 100vh;
  height: 100dvh;
  z-index: 150; /* 低于全局导航栏（200），导航栏仍可点 */
  background: #2a7a78;
  overflow: hidden;
}

.tp-frame {
  display: block;
  width: 100%;
  margin-top: 60px;
  height: calc(100vh - 60px);
  height: calc(100dvh - 60px);
  border: 0;
}

.tp-pill {
  position: absolute;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.4rem 0.9rem;
  font-size: 0.78rem;
  letter-spacing: 0.06em;
  color: #fdfbef;
  text-decoration: none;
  border-radius: 999px;
  background: rgba(18, 62, 58, 0.42);
  border: 1px solid rgba(255, 253, 240, 0.22);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition:
    background 0.24s ease,
    border-color 0.24s ease,
    transform 0.24s ease;
}
.tp-pill:hover {
  background: rgba(18, 62, 58, 0.66);
  border-color: rgba(255, 253, 240, 0.45);
  transform: translateY(-1px);
}

.tp-back {
  top: calc(60px + 0.9rem);
  left: 0.9rem;
}
.tp-arrow {
  font-size: 0.9rem;
  line-height: 1;
}

.tp-open {
  bottom: 0.9rem;
  right: 0.9rem;
  font-size: 0.72rem;
  opacity: 0.72;
}
.tp-open:hover {
  opacity: 1;
}

.tp-slow {
  position: absolute;
  left: 50%;
  bottom: 1rem;
  transform: translateX(-50%);
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.45rem 1rem;
  border-radius: 999px;
  white-space: nowrap;
  color: #fdfbef;
  font-size: 0.74rem;
  letter-spacing: 0.04em;
  background: rgba(18, 62, 58, 0.62);
  border: 1px solid rgba(255, 253, 240, 0.22);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.tp-slow a {
  color: #c8f0e4;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.tp-fade-enter-active,
.tp-fade-leave-active {
  transition: opacity 0.35s ease;
}
.tp-fade-enter-from,
.tp-fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .tp-frame {
    margin-top: 52px;
    height: calc(100vh - 52px);
    height: calc(100dvh - 52px);
  }
  .tp-back {
    top: calc(52px + 0.7rem);
    left: 0.7rem;
  }
  .tp-pill {
    padding: 0.32rem 0.75rem;
    font-size: 0.72rem;
  }
  .tp-slow {
    bottom: 0.7rem;
    font-size: 0.7rem;
    padding: 0.4rem 0.85rem;
  }
}
</style>
