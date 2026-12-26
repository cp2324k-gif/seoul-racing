// 심야 대결: 밤거리에서 라이벌에게 전조등을 번쩍여 붙는다. 뒤처지면 기력이 줄고 0이 되면 진다. 이긴 돈은 가방에 들어가고 차고에 가야 내 돈이 된다
// PC 게임(duel_text, chase_text, thrill_text)의 규칙과 숫자를 쓴다. 상태: 0 찾기, 1 대결 직전, 2 대결, 3 결과
import { PLACES, STAKE, FEE } from "./garage.js?v=1227";
import { Arms } from "./arms.js?v=1227";
export const FOES = [["새벽배송", 1, .77, .90, 200], ["은빛여우", 0, .85, 1.05, 300], ["유리구두", 2, .89, 1.15, 400], ["테헤란 유령", 3, .935, 1.27, 550], ["마지막 신호", 4, .965, 1.36, 800]];
const LINES = [["배송 끝났는데, 한 바퀴 뛸래?", "먼저 갑니다. 수고하세요!", "어, 벌써 왔어?", "오늘 물량이 이 정도야.", "졌네. 다음 배송지나 가야겠다."], ["이 시간에 나온 걸 보니 심심했구나.", "꼬리만 보고 따라와.", "제법인데?", "여우를 쫓는 건 백 년은 일러.", "꼬리를 밟힐 줄이야."], ["열두 시 넘었어. 돌아갈 생각 없지?", "깨지기 싫으면 비켜.", "흠집 내지 마!", "신발값은 네가 내는 거야.", "유리가 먼저 깨졌네."], ["테헤란로는 밤에 내 거다.", "안 보이지? 그래서 유령이야.", "내가 보인다고?", "헛것을 쫓았구나.", "처음이야. 나를 잡은 사람은."], ["초록불은 한 번뿐이다.", "이미 늦었어.", "그래, 이래야 재미있지.", "신호는 끝났다.", "이제 이 거리는 네 거다."]];
const COLORS = [[.05, .55, .38], [.16, .03, .42], [.62, .02, .16], [.28, .62, .02], [.012, .012, .016]], GLOW = [[.1, 1, .7], [.55, .15, 1], [1, .08, .35], [.5, 1, .1], [1, .03, .05]];
const HEAT_PAY = 15, HEAT_MAX = 5, NEAR = 13, AWAY = 150, FAR = 320, AWAY_T = 4, SLOW = 14, GATE_R = 18, GATE_V = 17, GATE_COP = 60, LAST = 25, START = 2.05, ORBIT = 4.8, GOLD = 80;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, KMAX = 99;
export class Night {
  constructor(x) { this.x = x; this.on = false; this.arms = new Arms(this) } // x: S, me, G(소리), g(차고), T(), cars(), map(), say, spawn, kick, slow, R()
  get r() { return this.rung % 5 }
  start() { const g = this.x.g; Object.assign(this, { on: true, state: 0, t: 0, hp: 100, foeHp: 100, heat: 0, streak: 0, cop: null, copT: 0, nab: 0, away: 0, clock: 0, flash: 0, talk: "", talkT: 0, hurtT: 0, foeHurtT: 0, passT: 0, slamT: 0, last: false, staked: false, towed: false, show: false, gold: null, goldW: 15, startAt: 0, was: 0, warnT: 0, rung: g.d.rung, gap: -55, hits: 0, wins: 0, shot: 0 }); this.arms.start(); this.next(55) }
  stop() { if (!this.on) return 0; const d = this.x.g.d, bag = d.bag, half = Math.floor(bag / 2); if (this.staked && (this.state === 1 || this.state === 2)) this.x.g.mark(this.x.me.kind, "lock", 1); d.money += half; d.bag = 0; this.x.g.save(); this.on = false; this.arms.start(); this.x.G.siren(0); this.x.G.music(""); return half }
  themed(k) { return this.x.g.theme === k }
  speak(w, t) { this.name = FOES[this.r][0]; this.talk = LINES[this.r][w]; this.talkT = t }
  quest(k, n = 1) { const s = this.x.g.quest(k, n); if (s) this.x.note(s) }
  next(ahead) {
    const { S, me, T, spawn } = this.x, k = this.r, f = FOES[k]; this.state = 0; this.t = 0; this.met = false; this.arms.drop(this.foe); this.arms.wait = 8; const s = me.s + ahead / 3, c = spawn(f[1], s, T().at(T().off, s)); Object.assign(c, { v: 15, lane: 0, foe: 1, paint: COLORS[k], glow: GLOW[k], name: f[0], skill: Math.min(1.02, f[2] + (this.themed(4) ? .03 : 0) + .02 * Math.floor(this.rung / 5)), pow: f[3] + .06 * Math.floor(this.rung / 5) }); c.plan = () => this.foeV(c); this.foe = c; S.foes = this.cop ? [c, this.cop] : [c]; this.x.G.music("calm")
  }
  mark() { return this.x.S.sky === 2 ? .9 : 1 }
  foeV(c) { // 라이벌이 낼 빠르기
    if (c.stun > 0 || c.flat > 0) return c.v;
    const { me, T } = this.x, g = this.gap, top = T().at(T().speed, c.s + c.v * .12) * this.mark(); if (this.state === 0) return Math.min(top, clamp(22 + .14 * g, 4, 19)); if (this.state === 1) return Math.min(top, clamp(me.v + (g > -12 ? 3 : -3), 9, 33)); if (this.state === 3) return Math.min(top, this.won ? 9 : 30);
    const n = Math.min(4, this.rung), ease = clamp(1 + .0015 * g, .78 + .02 * n, 1.05), far = 25 + 14 * n, cap = g < -far ? Math.max(13, me.v + 1.5 - .14 * (-g - far)) : 999; return Math.min(top * c.skill * ease * K_FOE, cap) * (c.blind > 0 ? .84 : 1)
  }
  copV(c) { if (c.stun > 0 || c.flat > 0) return c.v; if (c.blind > 0) return Math.min(c.v, this.x.me.v * .8); const { me, T } = this.x, g = this.copGap, top = T().at(T().speed, c.s + c.v * .12) * this.mark(); return Math.min(top * (.90 + .04 * this.heat) * K_COP + (g > 45 ? 1.5 + .5 * this.heat : 0), Math.max(0, me.v + clamp(.3 * (g - 7.5), -6, 14))) }
  reward() { const g = this.x.g, b = FOES[this.r][4] + 200 * Math.floor(this.rung / 5), s = b + Math.floor(b * Math.min(this.streak, 5) / 10) + Math.floor(b * HEAT_PAY * this.heat / 100); return Math.floor(s * (100 + 10 * g.taken(this.x.map()) + (this.themed(0) ? 50 : 0) + (this.themed(4) ? 100 : 0) + (this.staked ? 200 : 0)) / 100) }
  near() { return this.gap > -80 && this.gap < 40 }
  canStake() { const g = this.x.g; return g.d.fame >= STAKE && [0, 1, 2, 3, 4].filter(c => !g.locked(c)).length > 1 }
  challenge(stake) { // 전조등 번쩍
    if (this.show && this.t > .6) { this.show = false; return } if (this.state !== 0 || this.t < 1) return; const { G, say } = this.x; this.flash = .7; G.beep(1500, .08, .08); setTimeout(() => G.beep(1500, .08, .08), 160); if (!this.near()) { say("너무 멀다", "80m 안으로 붙어라", 1.8); return } if (stake && !this.canStake()) { say(this.x.g.d.fame < STAKE ? `명성 ${STAKE}부터 차를 걸 수 있다` : "마지막 남은 차는 걸 수 없다", "", 2); return }
    this.staked = !!stake; if (stake) { this.name = FOES[this.r][0]; this.talk = "차를 걸겠다고? 후회하지 마라."; this.talkT = 4 } this.state = 1; this.t = 0; this.startAt = 0
  }
  strike(points) { if (this.state !== 2) return; this.foeHp -= clamp(points * .012, 1, 9) * (this.last ? 1.5 : 1) * (this.themed(6) ? 1.5 : 1); this.hits++; this.shot = .35; this.x.G.beep(330, .14, .12) }
  hurt() { if (this.state !== 2 || this.hurtT > 0) return; if (this.arms.block()) { this.hurtT = .6; return } this.hp -= 6; this.hurtT = 1.5 }
  slam() { // 옆이나 뒤에서 들이받으면 내 잘못이 아니라 기술이다
    if (this.state !== 2 || this.gap > 3.5) return false; if (this.slamT > 0) return true; this.slamT = 1.6; this.strike(760); this.x.kick(.5); this.x.say("들이받기!", "", 1); this.quest(6); return true }
  // ---------- 한 걸음 ----------
  tick(dt, press) {
    const { S, me, G, say } = this.x; this.t += dt; this.clock += dt; for (const k of ["hurtT", "foeHurtT", "talkT", "passT", "slamT", "warnT", "shot"]) this[k] -= dt; this.flash = Math.max(0, this.flash - dt); const f = this.foe; this.gap = (me.s - f.s) * 3; const g = this.gap;
    if (this.state === 0) { if (this.t > .6 && !this.met) { this.met = true; this.speak(0, 5) } if (g > 150 || g < -400) this.next(55); if (this.auto && this.t > 2 && this.near()) this.challenge(false) }
    else if (this.state === 1) {
      if (this.t < .15) this.startAt = 0; if (press && !this.was && !this.startAt) this.startAt = Math.max(.01, this.t); this.was = press; if (this.t > 2.4) {
        Object.assign(this, { state: 2, t: 0, front: g > 0, passT: 0, hp: 100, foeHp: 100, low: 100, last: false, hits: 0, passes: 0 }); G.beep(1040, .4, .2); G.music("fight"); this.x.kick(.3); if (this.startAt >= START) { me.turbo = 1.1; me.fuel = Math.min(1, me.fuel + .1); say("딱 맞춘 출발!", "", 1.2) } else say("대결!", this.rung < 2 ? "앞서면 상대 기력이, 뒤처지면 내 기력이 준다" : "", this.rung < 2 ? 3 : 1.2) }
    } else if (this.state === 2) this.battle(dt); else { if (this.show && this.t > ORBIT + .4) this.show = false; if (this.t > 6) { if (this.towed) this.x.leave(); else this.next(55) } }
    if (this.on) { this.chase(dt); this.gate(); this.golden(dt); this.arms.tick(dt) }
  }
  battle(dt) {
    const { me, G, say } = this.x, g = this.gap, d = dt * Math.min(4, .8 + .035 * Math.abs(g)); if (this.t > 3 && Math.abs(g) > 4) { if (g > 0) this.foeHp -= d; else this.hp -= d } this.low = Math.min(this.low, this.hp);
    if (g > 3 && !this.front) { this.front = true; if (this.passT <= 0) { this.passT = 6; this.passes++; this.foeHp -= 5; this.shot = .35; this.x.kick(.2); this.speak(2, 3); say("앞질렀다!", "", 1.2); G.beep(660, .2, .12) } } else if (g < -3 && this.front) { this.front = false; if (this.passT <= 0) { this.passT = 6; this.speak(1, 3) } }
    this.draft = g < -6 && g > -45 && Math.abs(me.d - this.foe.d) < 1.9 && me.v > 22; if (this.draft) me.fuel = Math.min(1, me.fuel + .13 * dt);
    if (!this.last && (this.hp < LAST || this.foeHp < LAST)) { this.last = true; this.x.kick(.25); G.tempo = 1.09; this.x.slow(.35, .3); say("막판 승부!", "기술 타격이 1.5배", 1.4) } if (this.hp < 30 && (this.beat = (this.beat || 0) - dt) < 0) { this.beat = .75; G.pop(.4, 90, .18) }
    if (this.foeHp <= 0) this.end(true); else if (this.hp <= 0) this.end(false)
  }
  end(win) {
    const { g, G, me, slow, note, map } = this.x, d = g.d, r = this.reward(), k = this.r; this.state = 3; this.t = 0; this.won = win; this.draft = false; G.tempo = 1; this.speak(win ? 4 : 3, 5.5); this.trophy = ""; this.x.kick(.4); g.fought(me.kind, win, k); this.sum = 0; this.title = "졌다";
    if (win) { let bonus = 0; this.title = this.low < 35 ? "역전승!" : "승리!"; if (this.hp >= 80) { this.title = "완승!"; bonus = Math.floor(r * 3 / 10) } this.show = true; this.sum = r + bonus; d.bag += this.sum; d.fame += 10 * (k + 1); this.wins++; this.streak++; this.heat = Math.min(HEAT_MAX, this.heat + 1); if (!this.cop) this.copT = 16 + 10 * this.x.R() - 2 * this.heat; G.fanfare() }
    else { this.sum = Math.min(d.money + d.bag, Math.floor(r / 4)); d.bag -= this.sum; if (d.bag < 0) { d.money += d.bag; d.bag = 0 } this.streak = 0; G.beep(180, .6, .2) }
    const m = map(), z = this.zone(), own = g.zone(m, z), zn = PLACES[m].zone[z][1]; if (win) { this.quest(0); if (!own) { g.put("zone." + m + z, 1); this.quest(7); this.trophy = zn + "를 빼앗았다!  상금 +10%"; if (g.taken(m) === 5) { d.money += 1000; this.trophy = "다섯 구역 모두 내 것!  +1000만원" } } if (this.staked) { const t = g.trophy(me.kind); this.trophy = t ? `전리품  ${t}  상점에서 단다` : "차 걸고 승리!  상금 3배" } } else { if (own) { g.put("zone." + m + z, 0); this.trophy = zn + "를 빼앗겼다" } if (this.staked) { g.mark(me.kind, "lock", 1); this.towed = true; this.trophy = `차를 압류당했다.  메뉴에서 ${FEE}만원에 찾아온다` } }
    this.staked = false; if (win) this.rung++; d.rung = this.rung; g.save(); slow(.3, .45); G.music("calm")
  }
  zone() { const { me, T, map } = this.x, i = ((me.s % T().n) + T().n) % T().n; let k = 0; PLACES[map()].zone.forEach((z, j) => { if (i >= z[0]) k = j }); return k % 5 }
  // ---------- 경찰 ----------
  chase(dt) {
    const { S, me, G, g, T, spawn, say } = this.x, d = g.d; if (!this.cop) { if (this.heat > 0 && !this.noCop && (this.state === 0 || this.state === 2) && (this.copT -= dt * (this.themed(2) ? 2 : 1)) <= 0) { const s = me.s - 55 / 3, c = spawn(1, s, T().at(T().off, s)); Object.assign(c, { v: Math.min(45, me.v), lane: 0, cop: 1, chase: 1, paint: [.72, .73, .75], pow: 1.2 + .1 * this.heat, skill: 1, name: "순찰차" }); c.plan = () => this.copV(c); this.cop = c; S.foes = [this.foe, c]; this.nab = this.away = 0; this.copGap = 55; this.name = "순찰차"; this.talk = this.heat > 2 ? "거기 서! 더는 봐주지 않는다!" : "앞차, 오른쪽으로 세우세요!"; this.talkT = 4 } return }
    const c = this.cop, q = this.copGap = (me.s - c.s) * 3, dist = Math.hypot(me.x - c.x, me.y - c.y); G.siren(clamp(1.15 - dist / 170, .05, 1)); if (this.show) return; if (dist < NEAR && !(c.blind > 0)) this.nab += dt * (me.v < SLOW ? 30 : 7 + this.heat) * K_NAB; else this.nab = Math.max(0, this.nab - 12 * dt); this.away = Math.abs(q) > AWAY ? this.away + dt : 0;
    if (this.nab >= 100) { this.sum = d.bag; d.bag = 0; this.heat = 0; this.streak = 0; this.staked = false; this.sendOff(); G.beep(160, .7, .22); say("검거!", this.sum ? `가방 ${this.sum}만원을 빼앗겼다` : "다음에는 더 멀리 달아나라", 4); this.x.kick(.6); if (this.state === 1 || this.state === 2) { this.draft = false; this.next(55) } g.save() }
    else if (this.away > AWAY_T || Math.abs(q) > FAR) { this.sum = Math.floor(d.bag * (this.themed(2) ? 3 : 1) / 10); d.bag += this.sum; this.copT = 45 - 4 * this.heat; this.sendOff(); G.fanfare(); say("따돌렸다!", this.sum ? `가방 +${this.sum}만원` : "", 3); this.quest(3); g.save() }
  }
  sendOff() { this.arms.drop(this.cop); this.cop = null; this.nab = 0; this.x.S.foes = [this.foe]; this.x.G.siren(0) }
  gate() { // 차고: 천천히 들어가면 가방의 돈이 내 돈이 된다
    const { me, T, map, g, say, G } = this.x, n = T().n, at = ((me.s % n) + n) % n; let best = 1e9; for (const k of PLACES[map()].gate) { let q = (k - at) * 3; if (q < -20) q += n * 3; if (q < best) { best = q; this.gateS = me.s + q / 3 } } this.gateGap = best; const d = g.d; if (Math.abs(best) > GATE_R || (!d.bag && !this.heat) || this.show || this.state === 1 || this.state === 2) return;
    if (this.cop && this.copGap < GATE_COP) { say("경찰이 보고 있다!", "먼저 따돌려라", .6); return } if (me.v > GATE_V) { say("너무 빠르다", "브레이크로 시속 60km 아래로", .6); return }
    const sum = this.sum = d.bag; d.money += sum; d.bag = 0; this.heat = 0; this.quest(5, sum); if (this.cop) this.sendOff(); G.fanfare(); say(`차고 도착!  +${sum}만원`, `내 돈 ${d.money}만원. 수배가 풀렸다`, 4); this.x.kick(.15); g.save()
  }
  golden(dt) { // 황금 택시: 스쳐 지나가면 가방에 돈이 들어온다
    const { S, me, say, G, g } = this.x; if (this.show) return; if (!this.gold) { if ((this.goldW -= dt * (this.themed(5) ? 2.5 : 1)) > 0) return; const c = S.traffic.find(c => !c.mesh && (c.s - me.s) * 3 > 60 && (c.s - me.s) * 3 < 450); if (!c) { this.goldW = 2; return } this.gold = c; c.paint = [1, .55, .05]; c.gold = 1; this.goldL = 40; say("황금 택시가 나타났다!", "스쳐 지나가라", 2.2); G.beep(1320, .3, .1); return }
    const c = this.gold, q = (c.s - me.s) * 3; this.goldL -= dt; let end = this.goldL <= 0 || q < -30 || c.gone; if (Math.abs(q) < 5 && Math.abs(c.d - me.d) < 3.4 && me.v > 19) { const sum = GOLD * (this.themed(5) ? 2 : 1); g.d.bag += sum; me.fuel = Math.min(1, me.fuel + .35); say("황금 택시!", `가방 +${sum}만원`, 2.2); G.fanfare(); this.quest(8); g.save(); end = true } if (end) { c.gold = 0; this.gold = null; this.goldW = 25 + 20 * this.x.R() }
  }
}
// 휴대폰판은 굽은 길의 속도를 도와주므로 상대도 그만큼 빠르게 맞춘다(시험으로 정한 값)
export let K_FOE = 1.12, K_COP = .83, K_NAB = 1; export const tuneNight = (a, b, c = 1) => { K_FOE = a; K_COP = b; K_NAB = c };
