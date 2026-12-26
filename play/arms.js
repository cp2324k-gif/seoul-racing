// 전자파, 방패, 못판, 연막: 전하 하나를 나눠 쓴다. 드리프트와 스치기로 채우고, 때릴지 막을지 고른다
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const EMP = 60, GUARD = 35, RANGE = 45, AIM = 1.35, DODGE = 2.6, FIRST = 1, COP_HEAT = 3; // 값, 닿는 거리(m), 조준 시간, 비켜야 하는 폭, 쏘기 시작하는 라이벌, 경찰이 쏘는 수배
export const SPIKE = 45, SMOKE = 40, WIDE = 2.1, SEE = 26, FOG = 45, FOE_SPIKE = 2, FOE_SMOKE = 3, COP_SPIKE = 4; // 값, 못판 반폭(m), 이보다 멀면 보고 피한다, 연막이 가리는 거리, 라이벌과 경찰이 쓰기 시작하는 단계
export class Arms {
  constructor(n) { this.n = n; this.start() }
  start() { Object.assign(this, { charge: 35, up: 0, upAt: 9, aim: null, wait: 9, copWait: 7, beam: null, shock: 0, ring: 0, was: false, strips: [], puffs: [], fogT: 0, foeFog: 0, walled: false }); this.n.x.me.stun = this.n.x.me.flat = 0 }
  lv(k) { return this.n.x.g.car(this.n.x.me.kind, k) }
  get range() { return RANGE + 8 * this.lv("emp") }
  live() { const n = this.n; return n.on && !n.show && (n.state === 2 || !!n.cop && n.state === 0) } // 지금 쓸 수 있는 때
  gain(p) { if (this.n.on) this.charge = Math.min(100, this.charge + p) }
  target() { // 앞선 라이벌이 먼저, 바짝 붙은 경찰이 있으면 경찰, 그다음 뒤의 라이벌
    const n = this.n, R = this.range, f = n.state === 2 && !(this.foeFog > 0) && !(n.foe.stun > 0) && Math.abs(n.gap) < R ? n.foe : null, c = n.cop && !(n.cop.stun > 0) && Math.abs(n.copGap) < R ? n.cop : null; if (c && (Math.abs(n.copGap) < 15 || !f || n.gap > 0)) return c; return f
  }
  poor(c) { if (this.charge >= c) return false; this.n.x.G.beep(200, .12, .1); this.n.x.say("전하가 모자란다", "드리프트하거나 스쳐 지나가면 찬다", 1.1); return true }
  tails() { const n = this.n, r = []; if (n.cop) r.push([n.cop, n.copGap]); if (n.state === 2) r.push([n.foe, n.gap]); return r.filter(q => q[1] > 0) } // 내 뒤를 쫓는 차
  prey() { const me = this.n.x.me, q = this.tails().find(([c, g]) => g > 5 && g < SEE && Math.abs(c.d - me.d) < WIDE - .3 && !(c.flat > 0)); return q ? q[0] : null } // 지금 떨어뜨리면 밟을 차
  lay(s, d, by, t) { this.strips.push({ s, d, by, t, age: 0, shy: false }); const p = this.n.x.T().place(s, d); Object.assign(this.strips[this.strips.length - 1], { x: p[0], y: p[1], w: p[2] }) }
  spike() {
    const n = this.n, { G, me, say } = n.x; if (!this.live() || me.stun > 0 || this.poor(SPIKE)) return false; const q = this.tails().filter(([, g]) => g < 90); if (!q.length) { G.beep(200, .12, .1); say("뒤에 아무도 없다", "앞에서 달릴 때 떨어뜨려라", 1.1); return false }
    this.charge -= SPIKE; this.lay(me.s - 1, me.d, me, 6); this.strips[this.strips.length - 1].shy = q.every(([, g]) => g > SEE); G.spike(); n.x.kick(.08); return true
  }
  smoke() {
    const { G, me, say } = this.n.x; if (!this.live() || me.stun > 0 || this.fogT > 0 || this.poor(SMOKE)) return false; this.charge -= SMOKE; this.fogT = 3 + .5 * this.lv("smoke"); G.smoke(); say("연막!", this.tails().some(([, g]) => g < FOG) ? "뒤차가 앞을 못 본다" : "", 1); return true
  }
  steer(c, to, L, R) { // 뒤차의 운전대: 멀리서 본 못판은 피하고, 연막 속에서는 헤맨다
    for (const p of this.strips) { const g = (p.s - c.s) * 3; if (p.by === this.n.x.me && p.shy && g > -2 && g < 80 && Math.abs(to - p.d) < WIDE + 1.1) to = p.d + (p.d + WIDE + 1.2 < L && (c.d > p.d || p.d - WIDE - 1.2 < R) ? 1 : -1) * (WIDE + 3) } return c.blind > 0 ? to + 1.5 * Math.sin(this.n.clock * 3.1) : to
  }
  burst(c, t) { c.flat = t; this.n.x.G.burst() }
  cross(c, p) { // 바퀴가 못판을 지나는 순간
    const n = this.n, { me, say, G } = n.x, on = Math.abs(c.d - p.d) < WIDE; if (c === me) {
      if (p.by === me) return ""; if (!on) { if (Math.abs(me.d - p.d) < WIDE + 3) { say("피했다!", "", 1.1); G.beep(900, .16, .1); this.gain(15) } return "dodge" } p.t = Math.min(p.t, .4); if (this.block()) { say("막았다!", "", 1.1); n.x.kick(.2); return "block" }
      this.burst(me, 1.5); me.turbo = 0; if (n.state === 2 && !p.by.cop) { n.hp -= 8; n.hurtT = 1.5 } say("바퀴가 터졌다!", "", 1.3); n.x.kick(.7); navigator.vibrate && navigator.vibrate([90, 40, 60]); this.gain(15); return "hit" }
    if (p.by !== me) return ""; if (!on) { if (p.shy) say("상대가 피했다", `${SEE}m 안에 붙었을 때 떨어뜨려라`, 1.4); return "miss" } p.t = Math.min(p.t, .4); this.burst(c, (2.1 + .4 * this.lv("spike")) * (c.cop ? .7 : 1)); this.drop(c); if (c === n.foe && n.state === 2) { n.foeHp -= 9; n.shot = .5; n.hits++ } say("못판 명중!", c.cop ? "순찰차 바퀴가 터졌다" : "지금 달아나라", 1.3); n.x.kick(.2); n.x.slow(.4, .22); return "spiked"
  }
  puff(c, dt) { // 달린 길을 따라 고르게 뿜는다
    c.puff = (c.puff || 0) + dt * Math.max(26, c.v * .8); while (c.puff > 1) { c.puff--; const f = Math.cos(c.yaw), g = Math.sin(c.yaw), u = -2.3 - Math.random() * c.v * dt, foe = c !== this.n.x.me, w = (Math.random() * 2 - 1) * (foe ? 2.6 : 1), k = foe ? .55 : .12; if (this.puffs.length > 190) this.puffs.shift(); this.puffs.push({ x: c.x + f * u - g * w, h: .5, y: c.y + g * u + f * w, a: f * c.v * k + Math.random() * 2 - 1, b: .5 + Math.random() * .9, c: g * c.v * k + Math.random() * 2 - 1, t: 0, k: Math.random(), z: (3.6 + Math.random() * 2.4) * (foe ? 1.5 : 1) }) }
  }
  air(dt) { // 못판, 연기, 터진 바퀴
    const n = this.n, me = n.x.me; for (const p of this.puffs) { p.t += dt; const q = Math.exp(-1.3 * dt); p.x += p.a * dt; p.y += p.c * dt; p.h += p.b * dt; p.a *= q; p.c *= q } this.puffs = this.puffs.filter(p => p.t < 3.4); const cars = [me, n.foe, n.cop].filter(Boolean);
    for (const p of this.strips) { p.t -= dt; p.age += dt; for (const c of cars) if (c.ps !== undefined && c.ps + .45 < p.s && c.s + .45 >= p.s && p.t > .4 && (p.by === me) !== (c === me)) this.cross(c, p) } this.strips = this.strips.filter(p => p.t > 0); for (const c of cars) { c.ps = c.s; if (c.flat > 0) { c.flat -= dt; const lo = c === me ? 22 : 17; if (c.v > lo) c.v = Math.max(lo, c.v - (c === me ? 15 : 17) * dt) } if (c.blind > 0) c.blind -= dt }
    if (this.fogT > 0) { this.fogT -= dt; this.puff(me, dt); for (const [c, g] of this.tails()) if (g < FOG) { c.blind = .7; if (this.aim && this.aim.c === c) { this.aim = null; n.x.note("연막에 조준이 빗나갔다!"); this.gain(8) } } } if (this.foeFog > 0) { this.foeFog -= dt; this.puff(n.foe, dt) }
  }
  danger() { const me = this.n.x.me; return this.strips.find(p => p.by !== me && p.s > me.s && (p.s - me.s) * 3 < 150 && Math.abs(p.d - me.d) < WIDE + .3) || null } // 이대로 가면 밟는 못판
  fire() {
    const n = this.n, { G, say, me } = n.x; if (!this.live() || me.stun > 0) return false; if (this.poor(EMP)) return false; const t = this.target(); if (!t) { G.beep(200, .12, .1); if (this.foeFog > 0) say("연막에 가렸다", "", 1.1); else say("닿지 않는다", `${this.range}m 안으로 붙어라`, 1.1); return false }
    this.charge -= EMP; this.zap(me, t, 1.8 + .3 * this.lv("emp")); if (t === n.foe) { n.foeHp -= 7; n.shot = .5; n.hits++ } say("전자파 명중!", t.cop ? "순찰차가 멈칫한다" : "지금 앞질러라", 1.2); n.x.kick(.3); n.x.slow(.4, .22); return true
  }
  zap(a, b, t) { b.stun = b.cop ? t * .5 : t; // 경찰차는 금방 다시 켜진다
    this.beam = { a, b, t: .38 }; this.n.x.G.zap(1); if (this.aim && this.aim.c === b) { this.aim = null; this.n.x.note("상대의 전자파를 끊었다!"); this.gain(10) } }
  guard() {
    const { G } = this.n.x; if (!this.live() || this.up > 0) return false; if (this.poor(GUARD)) return false; this.charge -= GUARD; this.up = 2 + .35 * this.lv("shield"); this.upAt = 0; G.guard(); return true
  }
  block() { if (this.up <= 0) return false; this.up = 0; this.ring = .45; this.n.x.G.guard(1); return true } // 한 번 막고 사라진다
  hit(c) { // 상대가 쏜 전자파가 닿는 순간
    const n = this.n, { me, say, G } = n.x, lane = this.aim.d, kind = this.aim.k; this.aim = null; if (kind === "spike") { this.lay(c.s - 1, lane, c, 4); G.spike(); return "spike" } if (Math.abs(me.d - lane) > DODGE) { say("피했다!", "", 1.1); G.beep(900, .16, .1); this.gain(15); n.x.kick(.1); this.beam = { a: c, b: null, s: me.s, d: lane, t: .3 }; return "dodge" } if (Math.abs(me.s - c.s) * 3 > RANGE + 25) return "far"; const sharp = this.upAt < .55; if (this.block()) { this.beam = { a: c, b: me, t: .3 }; if (sharp) { this.zap(me, c, 1.3 + .25 * this.lv("shield")); if (c === n.foe) { n.foeHp -= 7; n.shot = .5 } this.gain(30); say("되받아쳤다!", "", 1.4); n.x.slow(.35, .3) } else say("막았다!", "", 1.1); n.x.kick(.2); return "block" }
    this.zap(c, me, 1.5); this.shock = 1; me.turbo = 0; if (n.state === 2 && !c.cop) { n.hp -= 8; n.hurtT = 1.5 } say("엔진이 꺼졌다!", "", 1.3); n.x.kick(.6); navigator.vibrate && navigator.vibrate([40, 30, 80]); this.gain(15); return "hit"
  }
  drop(c) { if (this.aim && (!c || this.aim.c === c)) this.aim = null } // 상대가 사라지면 조준도 사라진다
  tick(dt) {
    const n = this.n, { me, G, R } = n.x; for (const c of [n.foe, n.cop, me]) if (c && c.stun > 0) { c.stun -= dt; c.v = Math.max(c === me ? 9 : 8, c.v - (c === me ? 6 : 9) * dt) } this.up = Math.max(0, this.up - dt); this.upAt += dt; this.shock = Math.max(0, this.shock - dt * .7); this.ring = Math.max(0, this.ring - dt); if (this.beam && (this.beam.t -= dt) <= 0) this.beam = null; this.air(dt); if (n.state === 2) this.gain((n.draft ? 5 : 1.6) * dt); if (!this.live()) { this.drop(); return }
    const ready = this.charge >= EMP; if (ready && !this.was) { G.beep(1180, .12, .06); if (!n.x.g.get("tipEmp")) { n.x.g.put("tipEmp", 1); n.x.note("전하가 찼다. 상대가 가까울 때 전자파를 눌러라") } } this.was = ready;
    if (this.aim) { const a = this.aim; if (a.c.stun > 0) { this.aim = null; return } const was = a.t; a.t -= dt; if (Math.ceil(was / .27) !== Math.ceil(a.t / .27)) G.beep(520 + 420 * (1 - a.t / AIM), .07, .13); if (a.t <= 0) this.hit(a.c); return }
    if (!n.x.g.get("tipSpike") && this.charge >= SPIKE && this.prey()) { n.x.g.put("tipSpike", 1); n.x.note("뒤에 바짝 붙었다. 못판을 떨어뜨려라") } if (!n.x.g.get("tipSmoke") && this.charge >= SMOKE && n.cop && n.copGap > 0 && n.copGap < 25) { n.x.g.put("tipSmoke", 1); n.x.note("경찰이 붙었다. 연막을 뿌리고 달아나라") }
    const trick = () => { // 앞선 라이벌은 못판이나 연막으로 뒤를 막는다
      const c = n.foe, g = -n.gap; if (g < 7 || g > 42 || c.stun > 0 || c.flat > 0 || me.stun > 0) return false; if (n.rung >= FOE_SMOKE && R() < .5) { this.foeFog = 2.4; G.smoke(); n.x.note("상대가 연막을 뿌렸다!"); return true } if (n.rung >= FOE_SPIKE && Math.abs(c.d - me.d) < 3.2 && R() < .7) { this.aim = { c, d: c.d, t: AIM, k: "spike" }; return true } return false };
    const wall = () => { const s = me.s + Math.max(95, me.v * 2.3) / 3, h = n.x.T().at(n.x.T().half, s) - 1.6; if (n.heat < COP_SPIKE || me.v < 20 || n.copGap > 110 || this.walled || R() < .35) { this.walled = false; return false } this.lay(s, clamp(me.d, -h, h), n.cop, 7); this.walled = true; G.beep(300, .3, .16); return true }; // 수배가 높으면 앞길에 못판이 깔린다
    const shoot = (c, gap) => { if (c.stun > 0 || c.flat > 0 || c.blind > 0 || me.stun > 0 || Math.abs(gap) > RANGE - 5) return false; this.aim = { c, d: me.d, t: AIM }; return true };
    if (n.state === 2 && n.rung >= FIRST && (this.wait -= dt) <= 0) this.wait = trick() || shoot(n.foe, n.gap) ? 17 - 1.2 * Math.min(5, n.rung) + 5 * R() : 1; else if (n.cop && n.heat >= COP_HEAT && (this.copWait -= dt) <= 0) this.copWait = wall() || shoot(n.cop, n.copGap) ? 15 + 5 * R() : 1; if (this.aim && !n.x.g.get("tipGuard")) { n.x.g.put("tipGuard", 1); n.x.note("붉은 줄에서 벗어나거나 방패로 막아라") }
  }
  // 빛으로 그린다: 조준 줄, 번개, 감전, 방패
  draw(L, T, time, inside) {
    const me = this.n.x.me, a = this.aim, r = Math.random; if (a) { const k = 1 - a.t / AIM, s0 = Math.min(a.c.s, me.s), s1 = Math.max(a.c.s, me.s) + 14; for (let s = s0; s < s1; s += .8) { const p = T.place(s, a.d); L.push(p[0], .1, p[1], 255, a.k ? 130 : 40, a.k ? 15 : 50, .9 + 2.2 * k * (Math.floor(time * 14) % 2 ? 1 : .45)) } for (let j = 0; j < 8; j++) { const q = j / 8 * 6.283 + time * 6, z = 1.1 - .8 * k; L.push(a.c.x + Math.cos(q) * z, 1.7, a.c.y + Math.sin(q) * z, 255, 50, 60, 1.2 + 2 * k) } }
    const b = this.beam; if (b) { const p = b.b ? [b.b.x, b.b.y] : T.place(b.s, b.d), k = b.t / .38, n = 34; for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(t * 3.14) * .9; L.push(b.a.x + (p[0] - b.a.x) * t + (r() - .5) * w, .85 + (r() - .5) * w * .8, b.a.y + (p[1] - b.a.y) * t + (r() - .5) * w, 120, 190, 255, (1.4 + 2.6 * r()) * k) } for (let i = 0; i < 26; i++) { const q = i / 26 * 6.283, z = (1 - k) * 7 + .8; L.push(p[0] + Math.cos(q) * z, .5, p[1] + Math.sin(q) * z, 90, 150, 255, 2.4 * k) } }
    for (const c of [this.n.foe, this.n.cop, me]) if (c && c.stun > 0 && !(c === me && inside)) for (let i = 0; i < 9; i++) { const u = (r() - .5) * 4.4, w = (r() - .5) * 2, f = Math.cos(c.yaw), g = Math.sin(c.yaw); L.push(c.x + f * u - g * w, .3 + r() * 1.1, c.y + g * u + f * w, 130, 190, 255, .6 + 2.4 * r()) }
    if ((this.up > 0 || this.ring > 0) && !inside) { const burst = this.ring > 0, z = burst ? 1 + (1 - this.ring / .45) * 1.6 : Math.min(1, this.upAt * 7), fade = burst ? this.ring / .45 : this.up < .5 && Math.floor(time * 12) % 2 ? .3 : 1, f = Math.cos(me.yaw), g = Math.sin(me.yaw); for (let h = 0; h < 4; h++) { const y = [.15, .75, 1.3, 1.68][h], k = [1, .97, .74, .4][h], m = [30, 28, 20, 10][h]; for (let i = 0; i < m; i++) { const q = i / m * 6.283 + time * (h % 2 ? 1.2 : -1.2), u = Math.cos(q) * 3 * k * z, w = Math.sin(q) * 1.65 * k * z; L.push(me.x + f * u - g * w, y * (burst ? z : 1), me.y + g * u + f * w, 70, 255, 215, (.55 + .35 * Math.sin(q * 3 + time * 9)) * fade * (burst ? 2.2 : 1)) } } }
    for (const p of this.strips) { const f = Math.cos(p.w), g = Math.sin(p.w), foe = p.by !== me, k = foe ? 1.2 + .9 * Math.sin(time * 16) : .8; for (const q of [-WIDE, WIDE]) L.push(p.x - g * q, .22, p.y + f * q, 255, foe ? 40 : 170, 20, k * 1.6); if (foe) for (let i = -4; i <= 4; i++) L.push(p.x - g * i * .47, .14, p.y + f * i * .47, 255, 60, 30, k * .6) }
    for (const c of [this.n.foe, this.n.cop, me]) if (c && c.flat > 0 && !(c === me && inside)) for (let i = 0; i < 12; i++) { const f = Math.cos(c.yaw), g = Math.sin(c.yaw), u = (i % 2 ? 1.35 : -1.35) - r() * 2.2, w = i % 4 < 2 ? .85 : -.85; L.push(c.x + f * u - g * w, .06 + r() * r() * .8, c.y + g * u + f * w, 255, 130 + 90 * r(), 40, .3 + 1.1 * r()) }
  }
  // 못판의 모양: 줄무늬 판 위에 쇠못 두 줄. 점 하나는 자리 셋, 색 셋
  iron() {
    const o = []; for (const p of this.strips) { const f = Math.cos(p.w), g = Math.sin(p.w), z = Math.min(1, p.age * 6), at = (u, h, w, c) => o.push(p.x + f * u - g * w, h, p.y + g * u + f * w, ...c), W = WIDE * z, n = 14; for (let i = 0; i < n; i++) { const a = -W + 2 * W * i / n, b = a + 2 * W / n, c = i % 2 ? [.03, .03, .035] : p.by === this.n.x.me ? [.75, .48, .02] : [.7, .06, .03]; for (const [u, w] of [[-.3, a], [.3, a], [.3, b], [-.3, a], [.3, b], [-.3, b]]) at(u, .05, w, c); for (const [u, h, w] of [[-.3, 0, a], [-.3, .05, a], [-.3, .05, b], [-.3, 0, a], [-.3, .05, b], [-.3, 0, b]]) at(u, h, w, c.map(v => v * .6)) }
      for (let j = 0; j < 2; j++) for (let i = 0; i < 13; i++) { const w = (-WIDE + .2 + (i + j * .5) * .3) * z, u = j ? .13 : -.13, e = .055; for (const [a, b, k] of [[[-e, -e], [-e, e], .95], [[-e, e], [e, 0], .5], [[e, 0], [-e, -e], .7]]) { const c = [.62 * k, .66 * k, .72 * k]; at(u + a[0], .05, w + a[1], c); at(u + b[0], .05, w + b[1], c); at(u, .26, w, [k, k, k]) } } } return new Float32Array(o)
  }
  // 연기 덩어리: 자리 셋, 지름, 짙기, 씨앗
  cloud() { const o = []; for (const p of this.puffs) { const q = p.t / 3.4; o.push(p.x, p.h + .1, p.y, 1.1 + p.z * Math.sqrt(q) * 1.6, Math.min(1, p.t * 9) * (1 - q) ** 1.1 * .92, p.k) } return new Float32Array(o) }
}
