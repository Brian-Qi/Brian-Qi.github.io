<template>
  <div class="guestbook">
    <!-- ====== 管理员控制台 ====== -->
    <AdminPanel v-if="isAdmin" @leave="onAdminLeave" @logout="onAdminLogout" />

    <!-- ====== 普通用户视图 ====== -->
    <template v-else>
      <h1
        :class="{ pressing: isPressing }"
        @mousedown="startPress"
        @mouseup="cancelPress"
        @mouseleave="cancelPress"
        @touchstart="startPress"
        @touchmove="cancelPress"
        @touchend="cancelPress"
        @touchcancel="cancelPress"
      >
        📝 摸鱼留言墙
      </h1>

      <!-- 留言列表 -->
      <div class="messages-container">
        <div v-if="messages.length === 0 && !loadingList" class="no-messages">
          <p>✨ 还没有留言，来当第一个吧！</p>
        </div>
        <div v-for="msg in messages" :key="msg.id" class="message-card">
          <div class="message-header">
            <span
              class="message-author"
              :class="{
                'admin-super': msg.author && msg.author.startsWith('系统 '),
                'admin-low': msg.author && msg.author.startsWith('管理员 ')
              }"
              >{{ msg.author || '匿名摸鱼人' }}</span
            >
            <div class="message-actions">
              <button
                class="like-btn"
                :class="{ liked: likedIds.includes(msg.id) }"
                :disabled="likedIds.includes(msg.id)"
                @click="likeMessage(msg)"
                :title="likedIds.includes(msg.id) ? '已经赞过啦' : '点个赞'"
              >
                {{ likedIds.includes(msg.id) ? '❤' : '🤍' }} {{ msg.likes || 0 }}
              </button>
              <span class="message-date">{{ msg.date }}</span>
            </div>
          </div>
          <div class="message-content">{{ msg.content }}</div>
        </div>
        <div v-if="loadingList" class="loading-more">加载中...</div>
        <div v-if="hasMore && !loadingList" class="load-more">
          <button @click="loadMore" class="load-more-btn">加载更多留言</button>
        </div>
      </div>

      <!-- 普通用户留言输入区域 -->
      <div class="message-input-section">
        <div class="message-warning">⚠️ 请友善发言，请勿刷屏、广告或违规内容。每条留言都会公开显示。</div>
        <div class="signature-toggle">
          <label class="toggle-switch">
            <input type="checkbox" v-model="showSignature" />
            <span class="toggle-slider"></span>
          </label>
          <span class="toggle-label">开启署名</span>
        </div>
        <div v-if="showSignature" class="signature-input">
          <label class="sr-only" for="gb-signature">署名</label>
          <span id="gb-signature-hint" class="sr-only">留空则显示为匿名</span>
          <input
            id="gb-signature"
            v-model="signature"
            type="text"
            placeholder="署名"
            maxlength="20"
            aria-describedby="gb-signature-hint"
          />
        </div>
        <div class="message-input-row">
          <label class="sr-only" for="gb-message">留言内容</label>
          <input
            id="gb-message"
            v-model="newMessage"
            type="text"
            placeholder="说点什么"
            maxlength="200"
            @keyup.enter="submitNewMessage"
            :disabled="loading"
          />
          <button @click="submitNewMessage" :disabled="loading || !newMessage.trim()">
            {{ loading ? '发布中...' : '发布' }}
          </button>
        </div>
        <div class="char-count" :class="{ warn: newMessage.length > 180 }">{{ newMessage.length }}/200</div>
      </div>

      <!-- 返回按钮 -->
      <div class="button-container">
        <router-link to="/moyu" class="return-button">
          <span class="button-icon">🔙</span>
          返回摸鱼区
        </router-link>
      </div>

      <!-- ====== 管理员登录弹窗 ====== -->
      <transition name="login-fade">
        <div v-if="showLogin" class="login-overlay" @click.self="closeLogin">
          <div class="login-card">
            <div class="login-logo" aria-hidden="true">🔐</div>
            <h2>控制台</h2>
            <input
              type="text"
              v-model="loginForm.username"
              placeholder="账号"
              maxlength="32"
              @keyup.enter="$refs.pwInput && $refs.pwInput.focus()"
            />
            <input
              type="password"
              v-model="loginForm.password"
              placeholder="密码"
              ref="pwInput"
              @keyup.enter="doLogin"
            />
            <button class="login-btn" @click="doLogin" :disabled="loggingIn">
              {{ loggingIn ? '验证中...' : '进入' }}
            </button>
            <p v-if="loginError" class="login-form-error">❌ {{ loginError }}</p>
            <button class="login-cancel" @click="closeLogin">取消</button>
          </div>
        </div>
      </transition>
    </template>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'
import AdminPanel from './AdminPanel.vue'
import {
  getMessages,
  addMessage,
  likeMessage as apiLikeMessage,
  hasLiked,
  adminLogin,
  adminLogout,
  getAdminToken,
  adminMe
} from '../utils/messages'

const PAGE_SIZE = 10
const LONG_PRESS_MS = 3000

export default {
  name: 'Guestbook',
  components: { AdminPanel },
  setup() {
    // ---- 留言墙状态 ----
    const messages = ref([])
    const newMessage = ref('')
    const showSignature = ref(false)
    const signature = ref('')
    const loading = ref(false)
    const loadingList = ref(false)
    const hasMore = ref(false)
    const page = ref(1)
    const likedIds = ref([])

    // ---- 管理员状态 ----
    const isAdmin = ref(false)
    const isPressing = ref(false)
    const showLogin = ref(false)
    const loggingIn = ref(false)
    const loginForm = ref({ username: '', password: '' })
    const loginError = ref('')
    const pwInput = ref(null)
    let pressTimer = null

    // ---- 留言墙方法 ----
    const loadMessages = async () => {
      loadingList.value = true
      try {
        const data = await getMessages({ page: 1, pageSize: PAGE_SIZE })
        messages.value = (data && data.list) || []
        hasMore.value = !!(data && data.hasMore)
        page.value = 1
        likedIds.value = messages.value.filter((m) => hasLiked(m.id)).map((m) => m.id)
      } catch (error) {
        messages.value = []
        hasMore.value = false
      } finally {
        loadingList.value = false
      }
    }

    const loadMore = async () => {
      if (loadingList.value) return
      loadingList.value = true
      try {
        const data = await getMessages({ page: page.value + 1, pageSize: PAGE_SIZE })
        const list = (data && data.list) || []
        messages.value.push(...list)
        hasMore.value = !!(data && data.hasMore)
        page.value += 1
        likedIds.value = messages.value.filter((m) => hasLiked(m.id)).map((m) => m.id)
      } catch (error) {
        /* 加载失败保持现状 */
      } finally {
        loadingList.value = false
      }
    }

    const submitNewMessage = async () => {
      if (!newMessage.value.trim()) return
      if (loading.value) return
      loading.value = true
      try {
        const newMsg = await addMessage(newMessage.value, signature.value.trim())
        if (newMsg && newMsg.id) {
          messages.value.unshift(newMsg)
          likedIds.value = messages.value.filter((m) => hasLiked(m.id)).map((m) => m.id)
        }
        newMessage.value = ''
        signature.value = ''
        showSignature.value = false
      } catch (error) {
        alert('留言失败：' + (error.message || '请稍后重试'))
      } finally {
        loading.value = false
      }
    }

    const likeMessage = async (msg) => {
      if (likedIds.value.includes(msg.id)) return
      try {
        const data = await apiLikeMessage(msg.id)
        msg.likes = data.likes
        likedIds.value.push(msg.id)
      } catch (error) {
        /* 点赞失败静默 */
      }
    }

    // ---- 管理员：长按触发 ----
    const startPress = () => {
      isPressing.value = true
      pressTimer = setTimeout(() => {
        isPressing.value = false
        pressTimer = null
        // 已有 token：直接进控制台
        if (getAdminToken()) {
          isAdmin.value = true
        } else {
          showLogin.value = true
        }
      }, LONG_PRESS_MS)
    }

    const cancelPress = () => {
      isPressing.value = false
      if (pressTimer) {
        clearTimeout(pressTimer)
        pressTimer = null
      }
    }

    // ---- 管理员：登录弹窗 ----
    const closeLogin = () => {
      showLogin.value = false
      loginForm.value = { username: '', password: '' }
      loginError.value = ''
    }

    const doLogin = async () => {
      if (!loginForm.value.username || !loginForm.value.password) {
        loginError.value = '请输入账号和密码'
        return
      }
      loggingIn.value = true
      loginError.value = ''
      try {
        await adminLogin(loginForm.value.username, loginForm.value.password)
        loginForm.value = { username: '', password: '' }
        showLogin.value = false
        isAdmin.value = true
      } catch (e) {
        loginError.value = e.message || '账号或密码不对哦'
      } finally {
        loggingIn.value = false
      }
    }

    // ---- 管理员：子组件事件 ----
    const onAdminLeave = () => {
      // 返回留言墙，保留 token（下次长按可直接进入）
      isAdmin.value = false
    }

    const onAdminLogout = () => {
      adminLogout()
      isAdmin.value = false
    }

    // ---- 生命周期 ----
    onMounted(() => {
      loadMessages()
      // 有 token 则尝试恢复会话
      if (getAdminToken()) {
        adminMe()
          .then(() => {
            isAdmin.value = true
          })
          .catch(() => {
            adminLogout()
          })
      }
    })

    onUnmounted(() => {
      if (pressTimer) clearTimeout(pressTimer)
    })

    return {
      messages,
      newMessage,
      showSignature,
      signature,
      loading,
      loadingList,
      hasMore,
      likedIds,
      loadMore,
      likeMessage,
      submitNewMessage,
      isAdmin,
      isPressing,
      showLogin,
      loggingIn,
      loginForm,
      loginError,
      pwInput,
      startPress,
      cancelPress,
      closeLogin,
      doLogin,
      onAdminLeave,
      onAdminLogout
    }
  }
}
</script>

<style scoped src="../styles/guestbook.css"></style>
