import { describe, it, expect } from 'vitest'
import router from '../src/router/index.js'

// 说明：router.resolve() 不会真正执行跳转，命中重定向记录时 name 为 undefined，
// 因此重定向的断言直接读取 matched[0].redirect（静态为字符串，动态为函数）。
//
// 路由现状（2026-11-16 起）：
//   /        → ComingSoon（真正的首页 / 入口）
//   /index   → 个人主页（Home.vue 名片页）
//   其余个人站页面直接挂根路径（原 /self/* 已前移）
//   公司站 /index/* 与单人跑团已下线，仅保留老链接重定向

describe('路由 · 入口与个人主页', () => {
  it('根路径是作品集首页（2026-11-16 bbdcf77 起，ComingSoon 降级为彩蛋页）', () => {
    const r = router.resolve('/')
    expect(r.name).toBe('self-home')
    expect(r.meta.title).toBe('Briandolph Qi')
  })

  it('/coming-soon 仍可直达（成就 03 的触发页，不可删）', () => {
    const r = router.resolve('/coming-soon')
    expect(r.name).toBe('comingSoon')
    expect(r.meta.title).toContain('施工中')
  })

  it('/index 是重定向到根路径（历史链接兼容）', () => {
    expect(router.resolve('/index').matched[0].redirect).toBe('/')
  })

  it('公司站路由已下线，落到 404 而不是复活', () => {
    for (const p of ['/index/about', '/index/services', '/index/works', '/index/contact']) {
      expect(router.resolve(p).name).toBe('NotFound')
    }
  })
})

describe('路由 · 个人站页面', () => {
  it('具名路由齐全', () => {
    expect(router.resolve('/who_i_am').name).toBe('WhoIAm')
    expect(router.resolve('/guestbook').name).toBe('Guestbook')
    expect(router.resolve('/moyu').name).toBe('Moyu')
    expect(router.resolve('/achievements').name).toBe('AchievementsStats')
    expect(router.resolve('/who_i_am/fortune').name).toBe('DailyFortune')
  })

  it('成就解锁页齐全', () => {
    expect(router.resolve('/who_i_am/achieve_idle').name).toBe('AchievementIdle')
    expect(router.resolve('/who_i_am/achieve_idle/achieve_super_idle').name).toBe('Achievement02')
    expect(router.resolve('/achieve_slacking').name).toBe('Achievement03')
    expect(router.resolve('/who_i_am/fortune/achieve_lucky_strike').name).toBe('Achievement05')
    expect(router.resolve('/who_i_am/fortune/achieve_turn_the_tide').name).toBe('Achievement06')
    expect(router.resolve('/who_i_am/fortune/achieve_fate_blessed').name).toBe('HiddenAchievement01')
    expect(router.resolve('/who_i_am/achievement_curious').name).toBe('Achievement07')
    expect(router.resolve('/who_i_am/achievement_theme_flipper').name).toBe('Achievement08')
  })

  it('每个页面都有 meta.title', () => {
    const paths = ['/', '/coming-soon', '/who_i_am', '/moyu', '/guestbook', '/achievements', '/who_i_am/fortune']
    for (const p of paths) {
      expect(router.resolve(p).meta.title, `${p} 缺少 meta.title`).toBeTruthy()
    }
  })
})

describe('路由 · 老链接重定向', () => {
  it('/self 整体前移到根路径', () => {
    expect(router.resolve('/self').matched[0].redirect).toBe('/')

    // 动态重定向：剥掉 /self 前缀
    const fn = router.resolve('/self/who_i_am').matched[0].redirect
    expect(fn({ path: '/self/who_i_am' })).toBe('/who_i_am')
    expect(fn({ path: '/self/moyu' })).toBe('/moyu')
    expect(fn({ path: '/self' })).toBe('/')
  })

  it('单人跑团的位置现在是旅行猪猪，老深链接回跑团位', () => {
    // 原跑团入口 → 真页面（iframe 嵌旅行猪猪）
    expect(router.resolve('/moyu/run_game').name).toBe('TravelPiggy')
    expect(router.resolve('/moyu/run_game').meta.title).toContain('旅行猪猪')

    // 跑团剧本深链接（已下线）→ 回到跑团位
    expect(router.resolve('/moyu/run_game/the_lost_realm').matched[0].redirect).toBe('/moyu/run_game')
  })

  it('更早期的「秘密空间」路径回摸鱼区', () => {
    expect(router.resolve('/who_i_am/secret_quiz').matched[0].redirect).toBe('/moyu')
    expect(router.resolve('/who_i_am/secret_quiz/secret_room').matched[0].redirect).toBe('/moyu')
    expect(router.resolve('/who_i_am/secret_quiz/secret_room/run_game').matched[0].redirect).toBe('/moyu')
    expect(
      router.resolve('/who_i_am/secret_quiz/secret_room/run_game/the_lost_realm').matched[0].redirect
    ).toBe('/moyu')
  })
})

describe('路由 · 404 兜底', () => {
  it('未知路径命中 404（此前缺失会白屏）', () => {
    const r = router.resolve('/this-path-does-not-exist-123')
    expect(r.matched.length).toBe(1)
    expect(r.name).toBe('NotFound')
  })

  it('深层未知路径同样命中 404', () => {
    expect(router.resolve('/a/b/c/d').name).toBe('NotFound')
  })
})
