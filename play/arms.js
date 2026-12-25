// 전자파와 방패: 전하 하나를 나눠 쓴다. 드리프트와 스치기로 채우고, 때릴지 막을지 고른다
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const EMP = 60, GUARD = 35, RANGE = 45, AIM = 1.35, DODGE = 2.6, FIRST = 1, COP_HEAT = 3; // 값, 닿는 거리(m), 조준 시간, 비켜야 하는 폭, 쏘기 시작하는 라이벌, 경찰이 쏘는 수배
export class Arms {
  constructor(n) { this.n = n; this.start() }
  start() { Object.assign(this, { charge: 35, up: 0, upAt: 9, aim: null, wait: 9, copWait: 7, beam: null, shock: 0, ring: 0, was: false }); this.n.x.me.stun = 0 }
  lv(k) { return this.n.x.g.car(this.n.x.me.kind, k) }
  get range() { return RANGE + 8 * this.lv("emp") }
  live() { const n = this.n; return n.on && !n.show && (n.state === 2 || !!n.cop && n.state === 0) } // 지금 쓸 수 있는 때
  gain(p) { if (this.n.on) this.charge = Math.min(100, this.charge + p) }
  target() { // 앞선 라이벌이 먼저, 바짝 붙은 경찰이 있으면 경찰, 그다음 뒤의 라이벌
    const n = this.n, R = this.range, f = n.state === 2 && !(n.foe.stun > 0) && Math.abs(n.gap) < R ? n.foe : null, c = n.cop && !(n.cop.stun > 0) && Math.abs(n.copGap) < R ? n.cop : null; if (c && (Math.abs(n.copGap) < 15 || !f || n.gap > 0)) return c; return f
  }
  fire() {
    const n = this.n, { G, say, me } = n.x; if (!this.live() || me.stun > 0) return false; if (this.charge < EMP) { G.beep(200, .12, .1); say("전하가 모자란다", "드리프트하거나 스쳐 지나가면 찬다", 1.1); return false } const t = this.target(); if (!t) { G.beep(200, .12, .1); say("닿지 않는다", `${this.range}m 안으로 붙어라`, 1.1); return false }
    this.charge -= EMP; this.zap(me, t, 1.8 + .3 * this.lv("emp")); if (t === n.foe) { n.foeHp -= 7; n.shot = .5; n.hits++ } say("전자파 명중!", t.cop ? "순찰차가 멈칫한다" : "지금 앞질러라", 1.2); n.x.kick(.3); n.x.slow(.4, .22); return true
  }
  zap(a, b, t) { b.stun = b.cop ? t * .5 : t; // 경찰차는 금방 다시 켜진다
    this.beam = { a, b, t: .38 }; this.n.x.G.zap(1); if (this.aim && this.aim.c === b) { this.aim = null; this.n.x.note("상대의 전자파를 끊었다!"); this.gain(10) } }
  guard() {
    const { G, say } = this.n.x; if (!this.live() || this.up > 0) return false; if (this.charge < GUARD) { G.beep(200, .12, .1); say("전하가 모자란다", "드리프트하거나 스쳐 지나가면 찬다", 1.1); return false } this.charge -= GUARD; this.up = 2 + .35 * this.lv("shield"); this.upAt = 0; G.guard(); return true
  }
  block() { if (this.up <= 0) return false; this.up = 0; this.ring = .45; this.n.x.G.guard(1); return true } // 한 번 막고 사라진다
  hit(c) { // 상대가 쏜 전자파가 닿는 순간
    const n = this.n, { me, say, G } = n.x, lane = this.aim.d; this.aim = null; if (Math.abs(me.d - lane) > DODGE) { say("피했다!", "", 1.1); G.beep(900, .16, .1); this.gain(15); n.x.kick(.1); this.beam = { a: c, b: null, s: me.s, d: lane, t: .3 }; return "dodge" } if (Math.abs(me.s - c.s) * 3 > RANGE + 25) return "far"; const sharp = this.upAt < .55; if (this.block()) { this.beam = { a: c, b: me, t: .3 }; if (sharp) { this.zap(me, c, 1.3 + .25 * this.lv("shield")); if (c === n.foe) { n.foeHp -= 7; n.shot = .5 } this.gain(30); say("되받아쳤다!", "", 1.4); n.x.slow(.35, .3) } else say("막았다!", "", 1.1); n.x.kick(.2); return "block" }
    this.zap(c, me, 1.5); this.shock = 1; me.turbo = 0; if (n.state === 2 && !c.cop) { n.hp -= 8; n.hurtT = 1.5 } say("엔진이 꺼졌다!", "", 1.3); n.x.kick(.6); navigator.vibrate && navigator.vibrate([40, 30, 80]); this.gain(15); return "hit"
  }
  drop(c) { if (this.aim && (!c || this.aim.c === c)) this.aim = null } // 상대가 사라지면 조준도 사라진다
  tick(dt) {
    const n = this.n, { me, G, R } = n.x; for (const c of [n.foe, n.cop, me]) if (c && c.stun > 0) { c.stun -= dt; c.v = Math.max(c === me ? 9 : 8, c.v - (c === me ? 6 : 9) * dt) } this.up = Math.max(0, this.up - dt); this.upAt += dt; this.shock = Math.max(0, this.shock - dt * .7); this.ring = Math.max(0, this.ring - dt); if (this.beam && (this.beam.t -= dt) <= 0) this.beam = null; if (n.state === 2) this.gain((n.draft ? 5 : 1.6) * dt); if (!this.live()) { this.drop(); return }
    const ready = this.charge >= EMP; if (ready && !this.was) { G.beep(1180, .12, .06); if (!n.x.g.get("tipEmp")) { n.x.g.put("tipEmp", 1); n.x.note("전하가 찼다. 상대가 가까울 때 전자파를 눌러라") } } this.was = ready;
    if (this.aim) { const a = this.aim; if (a.c.stun > 0) { this.aim = null; return } const was = a.t; a.t -= dt; if (Math.ceil(was / .27) !== Math.ceil(a.t / .27)) G.beep(520 + 420 * (1 - a.t / AIM), .07, .13); if (a.t <= 0) this.hit(a.c); return }
    const shoot = (c, gap) => { if (c.stun > 0 || me.stun > 0 || Math.abs(gap) > RANGE - 5) return false; this.aim = { c, d: me.d, t: AIM }; return true };
    if (n.state === 2 && n.rung >= FIRST && (this.wait -= dt) <= 0) this.wait = shoot(n.foe, n.gap) ? 17 - 1.2 * Math.min(5, n.rung) + 5 * R() : 1; else if (n.cop && n.heat >= COP_HEAT && (this.copWait -= dt) <= 0) this.copWait = shoot(n.cop, n.copGap) ? 14 + 5 * R() : 1; if (this.aim && !n.x.g.get("tipGuard")) { n.x.g.put("tipGuard", 1); n.x.note("붉은 줄에서 벗어나거나 방패로 막아라") }
  }
  // 빛으로 그린다: 조준 줄, 번개, 감전, 방패
  draw(L, T, time, inside) {
    const me = this.n.x.me, a = this.aim, r = Math.random; if (a) { const k = 1 - a.t / AIM, s0 = Math.min(a.c.s, me.s), s1 = Math.max(a.c.s, me.s) + 14; for (let s = s0; s < s1; s += .8) { const p = T.place(s, a.d); L.push(p[0], .1, p[1], 255, 40, 50, .9 + 2.2 * k * (Math.floor(time * 14) % 2 ? 1 : .45)) } for (let j = 0; j < 8; j++) { const q = j / 8 * 6.283 + time * 6, z = 1.1 - .8 * k; L.push(a.c.x + Math.cos(q) * z, 1.7, a.c.y + Math.sin(q) * z, 255, 50, 60, 1.2 + 2 * k) } }
    const b = this.beam; if (b) { const p = b.b ? [b.b.x, b.b.y] : T.place(b.s, b.d), k = b.t / .38, n = 34; for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(t * 3.14) * .9; L.push(b.a.x + (p[0] - b.a.x) * t + (r() - .5) * w, .85 + (r() - .5) * w * .8, b.a.y + (p[1] - b.a.y) * t + (r() - .5) * w, 120, 190, 255, (1.4 + 2.6 * r()) * k) } for (let i = 0; i < 26; i++) { const q = i / 26 * 6.283, z = (1 - k) * 7 + .8; L.push(p[0] + Math.cos(q) * z, .5, p[1] + Math.sin(q) * z, 90, 150, 255, 2.4 * k) } }
    for (const c of [this.n.foe, this.n.cop, me]) if (c && c.stun > 0 && !(c === me && inside)) for (let i = 0; i < 9; i++) { const u = (r() - .5) * 4.4, w = (r() - .5) * 2, f = Math.cos(c.yaw), g = Math.sin(c.yaw); L.push(c.x + f * u - g * w, .3 + r() * 1.1, c.y + g * u + f * w, 130, 190, 255, .6 + 2.4 * r()) }
    if ((this.up > 0 || this.ring > 0) && !inside) { const burst = this.ring > 0, z = burst ? 1 + (1 - this.ring / .45) * 1.6 : Math.min(1, this.upAt * 7), fade = burst ? this.ring / .45 : this.up < .5 && Math.floor(time * 12) % 2 ? .3 : 1, f = Math.cos(me.yaw), g = Math.sin(me.yaw); for (let h = 0; h < 4; h++) { const y = [.15, .75, 1.3, 1.68][h], k = [1, .97, .74, .4][h], m = [30, 28, 20, 10][h]; for (let i = 0; i < m; i++) { const q = i / m * 6.283 + time * (h % 2 ? 1.2 : -1.2), u = Math.cos(q) * 3 * k * z, w = Math.sin(q) * 1.65 * k * z; L.push(me.x + f * u - g * w, y * (burst ? z : 1), me.y + g * u + f * w, 70, 255, 215, (.55 + .35 * Math.sin(q * 3 + time * 9)) * fade * (burst ? 2.2 : 1)) } } }
  }
}
