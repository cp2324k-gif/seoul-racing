// 같이 달리기: PC 게임(SrNet)과 같은 서버, 같은 글. 자는 서버는 깨어날 때까지 다시 부른다
export class Net {
  constructor(url) { this.url = url; this.off() }
  off() { this.on = false; this.key = ""; this.me = -1; this.state = -1; this.people = []; this.pos = new Map(); this.host = -1; this.go = 0; this.weather = 0; this.shift = null; this.best = 9; this.note = ""; this.round = -1; clearTimeout(this.t1); clearInterval(this.t2); clearInterval(this.t3); if (this.ws) { const w = this.ws; this.ws = null; w.onclose = w.onmessage = w.onerror = null; try { w.close() } catch (e) { } } }
  join(kind, weather) { this.off(); this.on = true; this.kind = kind; this.ask = weather; this.since = performance.now(); this.note = "서버를 부르는 중"; this.dial() }
  local() { return performance.now() / 1000 }
  now() { return this.local() + (this.shift || 0) }
  dial() {
    if (!this.on) return; const w = this.ws = new WebSocket(this.url); let live = false; const dead = setTimeout(() => { if (!live) try { w.close() } catch (e) { } }, 9000);
    w.onopen = () => { live = true; clearTimeout(dead); this.best = 9; w.send(`H,${this.key},${this.kind},${this.ask}`); let n = 0; const ping = () => { if (w.readyState === 1) w.send("P," + this.local().toFixed(4)) }; ping(); clearInterval(this.t2); this.t2 = setInterval(() => { ping(); if (++n === 8) { clearInterval(this.t2); this.t2 = setInterval(ping, 2000) } }, 200) };
    w.onmessage = e => { this.last = performance.now(); this.read(String(e.data)) };
    w.onclose = () => { clearTimeout(dead); clearInterval(this.t2); if (!this.on || this.ws !== w) return; const s = (performance.now() - (live ? this.last || this.since : this.since)) / 1000; if (live) this.since = performance.now(); if (!live && s > 120) { this.note = "서버에 닿지 못했습니다. 잠시 뒤 다시 해 주세요"; this.on = false; this.state = -2; return } this.note = this.state >= 0 ? "연결이 끊겨 다시 잇는 중" : "잠든 서버를 깨우는 중입니다 (1분쯤 걸릴 수 있습니다)"; this.t1 = setTimeout(() => this.dial(), 2000) };
  }
  read(m) {
    const k = m[0]; if (k === "W") { const a = m.split(","); this.me = +a[1]; this.key = a[2]; this.note = "" } else if (k === "Q") { const a = m.split(","), T = this.local(), rtt = T - +a[1]; if (rtt < this.best) { this.best = rtt; this.shift = +a[2] + rtt / 2 - T } }
    else if (k === "R") { const [h, ...p] = m.split("|"), a = h.split(","); this.round = +a[1]; this.state = +a[2]; this.host = +a[3]; this.go = +a[4]; this.weather = +a[5]; this.people = p.filter(Boolean).map(q => { const b = q.split(","); return { id: +b[0], slot: +b[1], kind: +b[2], racing: +b[3], done: +b[4] } }); for (const id of this.pos.keys()) if (!this.people.some(q => q.id === id)) this.pos.delete(id) }
    else if (k === "S") for (const q of m.slice(2).split("|")) { const b = q.split(",").map(Number); if (b.length < 9 || b[0] === this.me) continue; this.pos.set(b[0], { t: b[1], x: b[2] / 100, y: b[3] / 100, yaw: b[5] * Math.PI / 180, vx: b[6] / 100, vy: b[7] / 100 }) }
  }
  send(s) { if (this.ws && this.ws.readyState === 1) this.ws.send(s) }
  move(x, y, yaw, vx, vy) { this.send(`S,${this.now().toFixed(3)},${(x * 100).toFixed(0)},${(y * 100).toFixed(0)},20,${(yaw * 180 / Math.PI).toFixed(1)},${(vx * 100).toFixed(0)},${(vy * 100).toFixed(0)},0`) }
  mine() { return this.people.find(p => p.id === this.me) }
}
