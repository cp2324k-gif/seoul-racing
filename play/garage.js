// 돈, 상점, 내 차, 날마다 바뀌는 밤: PC 게임(shop_text, mycar_text, thrill_text)의 규칙과 숫자를 그대로 쓴다. 이 휴대폰에 저장된다
export const IDS = ["ioniq5n", "g70", "p911", "hanbam", "beomnae"];
export const KEYS = ["engine", "tire", "nitro", "paint", "rim", "glow"], NAMES = ["엔진", "타이어", "부스트", "차체 색", "휠 색", "바닥 불빛"];
export const HINTS = ["한 단계마다 힘 +8%", "한 단계마다 접지력 +5%. 굽은 길과 빗길에서 덜 미끄러진다", "한 단계마다 부스트 힘 +12%, 더 오래 쓴다", "눌러서 입혀 보고 산다", "눌러서 입혀 보고 산다", "눌러서 켜 보고 산다"];
export const COST = [[0, 200, 400, 600, 800, 1000], [0, 300, 700, 1500], [0, 300, 700, 1500], [0, 150, 150, 250, 300, 400, 600, 1000], [0, 200, 250, 300, 400, 600, 9999, 9999], [0, 200, 200, 300, 300, 500, 9999, 9999]], WON = 9999;
const PAINTS = [["순정", null, .45], ["눈 흰색", [.80, .80, .78], .45], ["먹 검정", [.006, .006, .008], .3], ["한강 청록", [0, .22, .24], .4], ["단청 빨강", [.50, .012, .008], .4], ["새벽 보라", [.13, .02, .36], .4], ["무광 회색", [.075, .08, .088], .9], ["황금", [.72, .36, .045], .3]];
const RIMS = [["순정", null], ["검정", [.012, .012, .014]], ["흰색", [.85, .85, .85]], ["청동", [.30, .13, .045]], ["금색", [.80, .46, .08]], ["빨강", [.55, .012, .01]], ["오로라", [.02, .62, .42]], ["자정 보라", [.24, .03, .62]]];
const GLOWS = [["없음", null], ["민트", [.1, 1, .7]], ["파랑", [.05, .25, 1]], ["보라", [.55, .15, 1]], ["분홍", [1, .1, .5]], ["금빛", [1, .55, .08]], ["신호등 빨강", [1, .02, .02]], ["유령 하양", [.8, .9, 1]]];
export const OPTS = [null, null, null, PAINTS, RIMS, GLOWS];
export const HANGUL = "가나다라마거너더러머버서어저고노도로모보소오조구누두루무부수우주", NICKS = ["없음", "밤손님", "흑표", "번개", "달빛", "강남제비", "호랑이", "그림자", "유성", "막차", "불나방", "새벽별"];
const BONDS = [[0, "처음 만난 차"], [10, "길들이는 차"], [40, "손에 익은 차"], [120, "한 몸 같은 차"], [300, "떼어 놓을 수 없는 차"]], PLATE0 = [[101, 7, 5520], [228, 18, 7000], [365, 25, 9110], [447, 12, 1200], [515, 3, 7777]];
export const RIVALS = ["새벽배송", "은빛여우", "유리구두", "테헤란 유령", "마지막 신호"], FAMES = [60, 150, 320, 600, 1000], FEE = 500, STAKE = 30;
export const THEMES = [["큰손의 밤", "대결 상금이 절반 더 많다"], ["짙은 안개", "앞이 흐리다. 스치기 부스트가 두 배"], ["특별 단속", "경찰이 두 배 빨리 온다. 따돌리면 가방 +30%"], ["부스트의 밤", "부스트가 훨씬 빨리 찬다"], ["독 오른 라이벌", "상대가 더 빠르다. 상금은 두 배"], ["황금 택시의 밤", "황금 택시가 자주 나오고 두 배를 준다"], ["드리프트의 밤", "터보가 길고 기술 타격이 1.5배"]];
const QUESTS = [["대결 3번 이기기", 3, 300], ["드리프트 터보 12번", 12, 200], ["아슬아슬 스치기 25번", 25, 200], ["경찰 2번 따돌리기", 2, 300], ["시속 230km 넘기기", 1, 150], ["차고에 800만원 넣기", 800, 250], ["라이벌 들이받기 5번", 5, 200], ["구역 2곳 빼앗기", 2, 300], ["황금 택시 3번 잡기", 3, 250]];
export const PLACES = { // 차고 셋과 라이벌이 차지한 구역 다섯(여섯째는 출발한 길로 돌아온 것)
  gangnam: { gate: [1124, 3300, 5610], zone: [[0, "영동대로"], [392, "도산대로"], [1946, "올림픽대로"], [4589, "송파대로"], [5269, "백제고분로"], [6451, "영동대로"]] }, bucheon: { gate: [868, 3091, 5027], zone: [[0, "길주로"], [341, "송내대로"], [985, "부일로"], [2192, "소사로"], [4222, "봉오대로"], [5928, "길주로"]] },
  dosim: { gate: [815, 2548, 4037], zone: [[0, "세종대로"], [582, "한강대로"], [1374, "이태원로"], [2621, "장충단로"], [3576, "율곡로"], [4695, "세종대로"]] }, songdo: { gate: [897, 2128, 3858], zone: [[0, "인천타워대로 북쪽"], [1131, "송도국제대로"], [2028, "아암대로"], [3484, "국제항만대로"], [3813, "인천타워대로 남쪽"]] } };
export const GEAR = { emp: ["전자파", "한 단계마다 8m 더 멀리 닿고 0.3초 더 길게 끈다", "대결과 추격에서 가까운 상대의 엔진을 끈다"], shield: ["방패", "한 단계마다 더 오래 버티고 되받아치는 힘이 세진다", "상대의 전자파와 못판을 막는다. 딱 맞추면 되받아친다"], spike: ["못판", "한 단계마다 0.4초 더 오래 멈칫하게 한다", "바짝 뒤쫓는 차 앞에 떨어뜨려 바퀴를 터뜨린다"], smoke: ["연막", "한 단계마다 0.5초 더 오래 뿜는다", "뒤차가 앞을 못 봐 느려지고 조준도 못 한다"] }, GEAR_COST = [0, 300, 700, 1200];
const TRAPS = [207, 230, 250, 270, 288], TROPHIES = [[4, 6], [5, 6], [4, 7], [5, 7]];
export class Garage {
  constructor(read, keep, today) {
    this.keep = keep; const d = this.d = Object.assign({ money: 0, fame: 0, rung: 0, bag: 0, p: {} }, read("save", {})); this.half = 0; this.dawned = "";
    if (d.bag > 0) { this.half = Math.floor(d.bag / 2); d.money += this.half; d.bag = 0; this.save() } this.dawn(today)
  }
  save() { this.keep("save", this.d) }
  get(k) { return this.d.p[k] || 0 } put(k, v) { this.d.p[k] = v }
  car(c, k) { return this.get(IDS[c] + "." + k) } mark(c, k, v) { this.put(IDS[c] + "." + k, v) }
  // ---------- 상점 ----------
  fit(c) { return KEYS.map(k => this.car(c, k)) }
  owned(c, i, o) { return !o || (this.car(c, KEYS[i] + "Own") >> o & 1) === 1 }
  tune(c) { const f = this.fit(c); return { power: 1 + .08 * f[0], grip: 1 + .05 * f[1], nitro: f[2] } }
  look(c, wish) { const f = wish || this.fit(c); return { paint: PAINTS[f[3]][1], rough: PAINTS[f[3]][2], rim: RIMS[f[4]][1], glow: GLOWS[f[5]][1] } }
  tag(c, i, o) { // 값과 처지: 0 살 수 있음, 1 가지고 있음, 2 달고 있음
    if (i < 3) { const l = this.car(c, KEYS[i]); return l >= COST[i].length - 1 ? [0, 2] : [COST[i][l + 1], 0] } return [COST[i][o], this.car(c, KEYS[i]) === o ? 2 : this.owned(c, i, o) ? 1 : 0]
  }
  buy(c, i, o) {
    const [p, st] = this.tag(c, i, o), d = this.d; if (st === 2) return [0, i < 3 ? "끝까지 올렸다" : "이미 달고 있다"]; if (st === 0 && p === WON) return [0, "심야 대결에서 차를 걸고 이기면 얻는다"]; if (st === 0 && d.money < p) return [0, "돈이 모자란다. " + (p - d.money) + "만원 더"];
    if (st === 0) { d.money -= p; if (i > 2) this.mark(c, KEYS[i] + "Own", this.car(c, KEYS[i] + "Own") | 1 << o) } this.mark(c, KEYS[i], i < 3 ? this.car(c, KEYS[i]) + 1 : o); this.save(); return [1, i < 3 ? `${NAMES[i]} ${this.car(c, KEYS[i])}단계!` : OPTS[i][o][0] + " 장착!"]
  }
  arm(c, k) { const l = this.car(c, k), p = GEAR_COST[l + 1]; if (!p) return [0, "끝까지 올렸다"]; if (this.d.money < p) return [0, "돈이 모자란다. " + (p - this.d.money) + "만원 더"]; this.d.money -= p; this.mark(c, k, l + 1); this.save(); return [1, `${GEAR[k][0]} ${l + 1}단계!`] }
  worth(c) { let s = 0; for (const k in GEAR) for (let j = 1; j <= this.car(c, k); j++) s += GEAR_COST[j]; for (let i = 0; i < 3; i++) for (let j = 1; j <= this.car(c, KEYS[i]); j++) s += COST[i][j]; for (let i = 3; i < 6; i++) for (let j = 1; j < 8; j++) if (this.owned(c, i, j) && COST[i][j] < WON) s += COST[i][j]; return s }
  trophy(c) { for (const [i, o] of TROPHIES) if (!this.owned(c, i, o)) { this.mark(c, KEYS[i] + "Own", this.car(c, KEYS[i] + "Own") | 1 << o); return NAMES[i] + " " + OPTS[i][o][0] } return "" }
  locked(c) { return this.car(c, "lock") === 1 }
  redeem(c) { if (this.d.money < FEE) return [0, "돈이 모자란다. 다른 차로 벌어 와라"]; this.d.money -= FEE; this.mark(c, "lock", 0); this.save(); return [1, "차를 찾아왔다!"] }
  // ---------- 내 차 ----------
  digits(c) { const v = this.d.p[IDS[c] + ".plate"]; const [a, l, b] = Array.isArray(v) ? v : PLATE0[c]; return [a / 100 | 0, (a / 10 | 0) % 10, a % 10, l, b / 1000 | 0, (b / 100 | 0) % 10, (b / 10 | 0) % 10, b % 10] }
  setDigits(c, q) { this.mark(c, "plate", [q[0] * 100 + q[1] * 10 + q[2], q[3], q[4] * 1000 + q[5] * 100 + q[6] * 10 + q[7]]); this.save() }
  plate(c) { const q = this.digits(c); return `${q[0]}${q[1]}${q[2]}${HANGUL[q[3]]} ${q[4]}${q[5]}${q[6]}${q[7]}` }
  nick(c) { const n = this.car(c, "nick"); return n ? NICKS[n] : "" }
  bond(c) { const p = Math.floor(this.car(c, "m") / 1000) + this.car(c, "win") * 5; return BONDS.filter(b => p >= b[0]).pop()[1] }
  fought(c, win, foe) { if (!win) { this.mark(c, "lose", this.car(c, "lose") + 1); return } this.mark(c, "win", this.car(c, "win") + 1); this.mark(c, "beat", this.car(c, "beat") | 1 << foe) }
  beaten(c) { return RIVALS.filter((_, i) => this.car(c, "beat") >> i & 1) }
  drove(c, m, top) { this.mark(c, "m", Math.round(this.car(c, "m") + m)); if (top > this.car(c, "top")) this.mark(c, "top", Math.floor(top)); this.save() }
  // ---------- 날마다 다른 밤, 오늘의 도전 ----------
  dawn(day) {
    this.day = day; this.theme = (day + Math.floor(day / 7)) % 7; const a = day % 9; this.quests = [a, (a + 1 + Math.floor(day / 9) % 3) % 9, (a + 4 + day % 5) % 9]; const was = this.get("day"); if (was === day) return; this.put("day", day); for (let k = 0; k < 3; k++) this.put("q" + k, 0);
    if (was) for (const m of Object.keys(PLACES)) for (let j = 0; j < 5; j++) { const z = (day + j) % 5; if (this.zone(m, z)) { this.put("zone." + m + z, 0); this.dawned = `밤사이 ${RIVALS[z]} 쪽이 ${PLACES[m].zone[z][1]}를 되찾았다`; break } } this.save()
  }
  quest(kind, n) { let out = ""; this.quests.forEach((q, k) => { const was = this.get("q" + k), [name, goal, pay] = QUESTS[q]; if (q !== kind || was >= goal) return; this.put("q" + k, was + n); if (was + n >= goal) { this.d.money += pay; out = `도전 성공!  ${name}   +${pay}만원` } this.save() }); return out }
  questList() { return this.quests.map((q, k) => { const [name, goal, pay] = QUESTS[q], h = Math.min(goal, this.get("q" + k)); return { name, goal, pay, have: h, done: h >= goal } }) }
  zone(m, z) { return this.get("zone." + m + z) === 1 } taken(m) { let n = 0; for (let z = 0; z < 5; z++) n += this.zone(m, z); return n }
  rival(k) { return FAMES[k] + this.day * (7 + 3 * k) % 40 } ladder() { const f = this.d.fame; return [1 + RIVALS.filter((_, k) => this.rival(k) > f).length, RIVALS.findIndex((_, k) => this.rival(k) > f)] }
  trap(m, z, kmh) { const k = "trap." + m + z, old = this.get(k); if (kmh <= old || kmh < 60) return ""; const pos = v => 1 + TRAPS.filter(t => t > v).length; this.put(k, kmh); let s = `${PLACES[m].zone[z][1]} 최고 시속 ${kmh}   과속 ${pos(kmh)}위`; if (pos(kmh) === 1 && pos(old) > 1) { this.d.money += 200; s += "   +200만원" } this.save(); return s }
}
export const today = () => { const d = new Date(); return 366 * d.getFullYear() + Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5) };
// 번호판 그림
export function plateArt(text) { const c = document.createElement("canvas"); c.width = 512; c.height = 108; const g = c.getContext("2d"); g.fillStyle = "#e9e9e4"; g.fillRect(0, 0, 512, 108); g.fillStyle = "#123c9c"; g.fillRect(0, 0, 46, 108); g.fillStyle = "#fff"; g.font = "700 15px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("KOR", 23, 82); g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.beginPath(); g.arc(23, 42, 11, 0, 7); g.stroke(); g.fillStyle = "#15161a"; g.font = "800 80px 'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif"; g.fillText(text, 280, 58, 440); g.strokeStyle = "#22242a"; g.lineWidth = 5; g.strokeRect(3, 3, 506, 102); return c }
