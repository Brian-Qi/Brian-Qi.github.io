<template>
  <div class="p-page">
    <div class="p-wrap">
      <!-- 页头：与主站同一套排版语言 -->
      <header class="p-head">
        <h1 class="p-title">Briandolph Qi</h1>
        <p class="p-lead">
          独立开发者 · 彼岸时墟游戏工作室<br />
          做数字内容与交互体验——从策划、设计到开发上线，一个人走完全程。
        </p>
        <div class="p-meta">
          <span>杭州</span>
          <span class="p-sep">·</span>
          <span>{{ now.hour }}:{{ now.minute }} {{ now.weekday }}</span>
          <span class="p-sep">·</span>
          <span class="p-open">现接受定制开发合作</span>
        </div>
      </header>

      <div class="p-cols">
        <!-- 左：作品与能力 -->
        <div>
          <section class="p-sec">
            <h2 class="p-sec-title">精选作品</h2>
            <ul class="p-works">
              <li v-for="w in works" :key="w.name">
                <a class="p-work" :href="w.url" target="_blank" rel="noopener noreferrer">
                  <span class="p-work-name">{{ w.name }}</span>
                  <span class="p-work-desc">{{ w.desc }}</span>
                  <span class="p-work-tag">{{ w.tag }}</span>
                </a>
              </li>
            </ul>
          </section>

          <section class="p-sec">
            <p class="p-stack">{{ skills.join(' · ') }}</p>
          </section>

          <section class="p-sec">
            <h2 class="p-sec-title">在做什么</h2>
            <p class="p-text">
              把公司站与几个长期项目维护好；账号系统刚上线，正在接入短信与更多子域。
              顺手在写一些关于 WebGL 与大场景性能的笔记。
            </p>
          </section>
        </div>

        <!-- 右：联系与状态 -->
        <aside class="p-side">
          <section class="p-sec">
            <h2 class="p-sec-title">联系</h2>
            <ul class="p-links">
              <li><a href="https://github.com/Brian-Qi" target="_blank" rel="noopener noreferrer">GitHub</a></li>
              <li><a href="mailto:qisihao666@163.com">Email</a></li>
              <li><RouterLink to="/guestbook">留言墙</RouterLink></li>
              <li><RouterLink to="/who_i_am">关于我</RouterLink></li>
            </ul>
          </section>

          <section class="p-sec p-quote-box">
            <h2 class="p-sec-title">今日一句</h2>
            <p
              class="p-quote"
              role="button"
              tabindex="0"
              aria-label="换一句"
              data-testid="quote-refresh"
              @click="fetchHitokoto"
              @keydown.enter.prevent="fetchHitokoto"
              @keydown.space.prevent="fetchHitokoto"
            >{{ hitokoto.text }}</p>
          </section>

          <section class="p-sec">
            <h2 class="p-sec-title">别处</h2>
            <ul class="p-links p-links-sm">
              <li><RouterLink to="/moyu">摸鱼</RouterLink></li>
              <li><RouterLink to="/achievements">成就</RouterLink></li>
              <li><RouterLink to="/who_i_am/fortune">今日运势</RouterLink></li>
              <li><a href="https://www.briandolph.xyz/" target="_blank" rel="noopener noreferrer">公司站</a></li>
            </ul>
          </section>
        </aside>
      </div>

      <footer class="p-foot">
        <span>Copyright © {{ now.year }} Briandolph Qi</span>
        <span class="p-foot-right">
          <a href="https://beian.mps.gov.cn/#/query/webSearch?code=33010502013899" target="_blank" rel="noopener noreferrer"><img src="/beian.png" width="20" height="21" alt="" style="vertical-align:-4px;margin-right:4px">浙公网安备33010502013899号</a>          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">浙ICP备2026048634号-1</a>
        </span>
      </footer>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import hitokotoData from '@/data/hitokoto.json'

const WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

const works = [
  { name: '彼岸时墟', desc: '数字内容工作室官网，含交互特效与移动端适配', tag: '官网', url: 'https://www.briandolph.xyz/' },
  { name: '民俗档案馆', desc: '沉浸式数字展陈，ARG 叙事与档案检索', tag: 'ARG', url: 'https://works.briandolph.xyz/arg/arg_01/' },
  { name: '旅行猪猪', desc: '互动实验小站，水面模拟与语音留言', tag: '实验', url: 'https://trapiggy.briandolph.xyz/' },
  { name: '项目驾驶舱', desc: '自用的进度看板：计划 / 需求 / 缺陷 / 甘特', tag: '内部', url: 'https://pm.briandolph.xyz/' },
]

const skills = ['Vue 3', 'Node.js', 'WebGL / WebGPU', 'Canvas 动效', 'Nginx', 'SQLite / MySQL', '服务器运维']

export default {
  name: 'HomePage',
  setup() {
    const now = reactive({ year: '', weekday: '', hour: '', minute: '' })
    let timer = null

    function pad(n) {
      return String(n).padStart(2, '0')
    }
    function tick() {
      const d = new Date()
      now.year = d.getFullYear()
      now.weekday = WEEK[d.getDay()]
      now.hour = pad(d.getHours())
      now.minute = pad(d.getMinutes())
    }

    const hitokoto = ref({ text: '' })
    function fetchHitokoto() {
      const list = Array.isArray(hitokotoData) ? hitokotoData : hitokotoData?.data || []
      if (!list.length) {
        hitokoto.value = { text: '在 Ctrl+C 与 Ctrl+V 之间寻找代码的真谛。' }
        return
      }
      hitokoto.value = list[Math.floor(Math.random() * list.length)]
    }

    onMounted(() => {
      tick()
      timer = setInterval(tick, 1000 * 20)
      fetchHitokoto()
    })
    onUnmounted(() => {
      if (timer) clearInterval(timer)
    })

    return { now, hitokoto, fetchHitokoto, works, skills }
  },
}
</script>

<style scoped>
.p-page {
  min-height: 100%;
  padding: clamp(36px, 5.2vw, 84px) 0 clamp(40px, 5vw, 80px);
}
.p-wrap {
  width: min(1180px, 90vw);
  margin: 0 auto;
}

/* 页头：大标题 + lead + meta。
   原 eyebrow（「About」+ 26px 横线）已按 UX/DX/AX 审计规范删除，
   层级改由 h1 字号与上留白承担（.p-page 的 padding-top 已相应上调）。 */
.p-title {
  margin: 0 0 14px;
  font-family: var(--font-display, 'Space Grotesk', system-ui, sans-serif);
  font-size: clamp(38px, 5.4vw, 76px) !important;
  font-weight: 900;
  letter-spacing: -0.03em;
  line-height: 1.02;
}
.p-lead {
  margin: 0 0 18px;
  max-width: 46em;
  font-size: clamp(15px, 1.1vw, 17px);
  line-height: 1.75;
  color: var(--app-text-secondary);
}
.p-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: var(--app-text-muted);
  letter-spacing: 0.02em;
}
.p-sep { opacity: 0.45; }
.p-open { color: var(--app-accent); }

/* 两栏 */
.p-cols {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
  gap: clamp(28px, 4vw, 64px);
  margin-top: clamp(36px, 5vw, 72px);
  padding-top: clamp(28px, 3.4vw, 48px);
  border-top: 1px solid var(--app-border);
}
@media (max-width: 860px) {
  .p-cols { grid-template-columns: 1fr; gap: 36px; }
}

.p-sec + .p-sec { margin-top: clamp(24px, 3vw, 40px); }
.p-sec-title {
  margin: 0 0 14px;
  font-size: 12.5px !important;
  font-weight: 600 !important;
  letter-spacing: 0.16em !important;
  line-height: 1.6 !important;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

/* 作品列表：每行一条，左侧名字、右侧标签 */
.p-works { list-style: none; margin: 0; padding: 0; }
.p-work {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 4px 16px;
  padding: 14px 0;
  border-bottom: 1px solid var(--app-border);
  text-decoration: none;
  color: inherit;
  transition: border-color 0.2s ease;
}
.p-works li:first-child .p-work { border-top: 1px solid var(--app-border); }
.p-work:hover { border-color: var(--app-accent); text-decoration: none; }
.p-work-name {
  font-size: clamp(15px, 1vw, 17px);
  font-weight: 600;
  color: var(--app-text);
}
.p-work:hover .p-work-name { color: var(--app-accent); }
.p-work-desc {
  grid-column: 1;
  font-size: 13px;
  line-height: 1.6;
  color: var(--app-text-muted);
}
.p-stack {
  margin: 0;
  font-size: 13px;
  line-height: 1.9;
  color: var(--app-text-secondary);
  letter-spacing: 0.01em;
}
.p-work-tag {
  grid-row: 1 / span 2;
  grid-column: 2;
  align-self: center;
  padding: 3px 9px;
  border: 1px solid var(--app-border);
  border-radius: 4px;
  font-size: 11.5px;
  letter-spacing: 0.06em;
  color: var(--app-text-secondary);
  white-space: nowrap;
}

/* 技术栈 */

.p-text {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.8;
  color: var(--app-text-secondary);
}

/* 侧栏 */
.p-side { position: sticky; top: 80px; align-self: start; }
.p-links { list-style: none; margin: 0; padding: 0; }
.p-links li { border-bottom: 1px solid var(--app-border); }
.p-links li:first-child { border-top: 1px solid var(--app-border); }
.p-links a {
  display: block;
  padding: 11px 0;
  font-size: 14px;
  color: var(--app-text-secondary);
  text-decoration: none;
  transition: color 0.2s ease, padding-left 0.2s ease;
}
.p-links a:hover { color: var(--app-accent); padding-left: 4px; }
.p-links-sm a { font-size: 13px; padding: 9px 0; }

.p-quote-box { padding: 16px 18px; border: 1px solid var(--app-border); border-radius: 4px; }
.p-quote-box .p-sec-title { margin-bottom: 10px; }
.p-quote {
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--app-text);
  cursor: pointer;
  border-radius: 3px;
  transition: color 0.15s ease;
}
/* 「点一下换一句」提示文字已删除，可点性改由光标 + 悬停反馈承担 */
.p-quote:hover { color: var(--app-accent); }
.p-quote:focus-visible {
  outline: 2px solid var(--app-accent);
  outline-offset: 3px;
}

/* 页脚 */
.p-foot {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: clamp(40px, 5vw, 80px);
  padding-top: 20px;
  border-top: 1px solid var(--app-border);
  font-size: 12.5px;
  color: var(--app-text-muted);
}
.p-foot a { color: inherit; text-decoration: none; }
.p-foot a:hover { color: var(--app-accent); }
</style>
