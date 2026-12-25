// 화면 방향과 손가락 조작
const $ = s => document.querySelector(s), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mod = a => (a % 360 + 360) % 360, small = Math.min(screen.width, screen.height) < 600 || /[?&]phone/.test(location.search);
let side = 90; const spin = () => { const a = mod((screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0); if (!small) return a; const wide = innerWidth > innerHeight; return (a % 180 === 90) === wide ? a : wide ? side : 0 }; // 각도를 잘못 알려 주는 앱도 있어 화면 모양을 먼저 믿는다
export const FACES = ["자동", "가로", "가로 반대로", "세로"];
export class Turn { // 휴대폰이 화면을 돌려 주지 않아도 게임이 스스로 돈다
  constructor(on, mode) { this.on = on; this.mode = mode; this.W = innerWidth; this.H = innerHeight; this.deg = 0; this.up = null; this.want = null; this.next = null; this.at = 0; this.lock = () => false; this.key = ""; this.fit(); for (const n of ["resize", "orientationchange"]) addEventListener(n, () => this.fit()) }
  // 기울기 센서: 땅의 반대쪽이 휴대폰의 어느 쪽인지
  feel(beta, gamma) { const b = beta * Math.PI / 180, c = gamma * Math.PI / 180; this.up = [-Math.cos(b) * Math.sin(c), Math.sin(b)]; const [x, y] = this.up; if (Math.hypot(x, y) < .4 || this.lock()) { this.next = null; return } const a = mod(Math.atan2(x, y) * 180 / Math.PI), q = mod(Math.round(a / 90) * 90); if (q === 180 || Math.abs(mod(a - q + 180) - 180) > 32) { this.next = null; return } if (q % 180 === 90 && this.want === null) side = q; if (this.want === null) { this.want = q; this.fit(); return } if (q === this.want) { this.next = null; return } const t = performance.now(); if (this.next !== q) { this.next = q; this.at = t } else if (t - this.at > 450) { this.want = q; this.next = null; if (q % 180 === 90) side = q; this.fit() } }
  // 화면에서 오른쪽이 얼마나 내려갔는지(도). 앞뒤로 눕힌 정도에는 흔들리지 않는다
  roll() { if (!this.up) return 0; const a = (spin() + this.deg) * Math.PI / 180; return Math.asin(clamp(-(this.up[0] * Math.cos(a) - this.up[1] * Math.sin(a)), -1, 1)) * 180 / Math.PI }
  fit() {
    const w = innerWidth, h = innerHeight, a = spin(), tall = h > w; let A = a; if (this.on) { if (this.mode === 3) A = tall ? a : 0; else if (this.mode === 2) A = tall ? 270 : a; else if (this.mode === 1 || this.want === null) A = tall ? 90 : a; else A = this.want }
    const d = this.deg = mod(A - a), side = d % 180 === 90, W = this.W = side ? h : w, H = this.H = side ? w : h, key = [W, H, d].join(); if (key === this.key) return; this.key = key; const r = document.documentElement, b = document.body.style; r.style.setProperty("--vw", W / 100 + "px"); r.style.setProperty("--vh", H / 100 + "px"); for (const k of [90, 180, 270]) r.classList.toggle("t" + k, d === k); r.classList.toggle("port", H >= W); r.classList.toggle("small", W > H && W <= 760); r.classList.toggle("low", H <= 350);
    if (d) { b.position = "fixed"; b.left = b.top = "50%"; b.width = W + "px"; b.height = H + "px"; b.transform = `translate(-50%,-50%) rotate(${d}deg)` } else b.position = b.left = b.top = b.width = b.height = b.transform = ""; const now = d + (H >= W ? "t" : "w"); if (now !== this.was) { this.was = now; this.moved && this.moved() }
  }
  point(e) { const x = e.clientX - innerWidth / 2, y = e.clientY - innerHeight / 2, a = this.deg * Math.PI / 180, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); return [x * c + y * s + this.W / 2, -x * s + y * c + this.H / 2] }
}
export class Pads { // 누르는 단추들. 손가락마다 따로 기억해서 서로 방해하지 않는다
  constructor(inp, turn) {
    this.inp = inp; this.turn = turn; this.wheel = false; this.down = new Map(); this.held = []; const z = $("#st"); z.addEventListener("pointerdown", e => { e.preventDefault(); const [x] = turn.point(e); this.down.delete(e.pointerId); this.down.set(e.pointerId, { x, o: x }); try { z.setPointerCapture(e.pointerId) } catch (q) { } this.go() });
    addEventListener("pointermove", e => { const p = this.down.get(e.pointerId); if (p) { p.x = turn.point(e)[0]; this.go() } }); const off = e => { if (this.down.delete(e.pointerId)) this.go(); for (const h of this.held) if (h.ids.delete(e.pointerId)) h.set() }; for (const n of ["pointerup", "pointercancel"]) addEventListener(n, off, true);
    for (const e of [z, ...document.querySelectorAll(".pad")]) e.addEventListener("touchstart", q => q.cancelable && q.preventDefault(), { passive: false }); addEventListener("blur", () => this.clear()); turn.moved = () => this.clear()
  }
  hold(id, k) { const e = $(id), h = { ids: new Set(), set: () => { const v = h.ids.size ? 1 : 0; this.inp[k] = v; e.classList.toggle("down", !!v) } }; this.held.push(h); e.addEventListener("pointerdown", q => { q.preventDefault(); h.ids.add(q.pointerId); try { e.setPointerCapture(q.pointerId) } catch (x) { } h.set() }) }
  go() { // 마지막에 닿은 손가락을 따른다
    const p = [...this.down.values()].pop(), w = $("#wh"), k = $("#wh i"), [L, R] = w.querySelectorAll("span"); let v = 0; if (p) { if (this.wheel) { const far = 62; p.o = clamp(p.o, p.x - far - 14, p.x + far + 14); const q = p.x - p.o; v = clamp(Math.sign(q) * Math.max(0, Math.abs(q) - 4) / far, -1, 1) } else v = p.x < w.offsetLeft + w.offsetWidth / 2 ? -.85 : .85 } this.inp.touch = v; L.classList.toggle("down", !this.wheel && v < 0); R.classList.toggle("down", !this.wheel && v > 0); w.style.transform = p && this.wheel ? `translateX(${clamp(p.o - w.offsetLeft - w.offsetWidth / 2, -20, 220)}px)` : ""; k.style.transform = this.wheel && v ? `translateX(${v * 62}px)` : ""
  }
  clear() { this.down.clear(); for (const h of this.held) { h.ids.clear(); h.set() } for (const k of ["l", "r"]) this.inp[k] = 0; this.go() }
}
