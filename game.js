const TYPES = {E:"타원은하", S:"정상나선은하", SB:"막대나선은하", Irr:"불규칙은하"};
const CHOICES = {
  easy: [["E","타원은하"],["S","정상나선은하"],["SB","막대나선은하"],["Irr","불규칙은하"]],
  hard: [["E","타원은하"],["Irr","불규칙은하"],["Sa","Sa"],["SBa","SBa"],["Sb","Sb"],["SBb","SBb"],["Sc","Sc"],["SBc","SBc"]]
};
const HINTS = {
  E:"나선팔 없이 매끈하고 중심에서 바깥으로 갈수록 어두워져요.",
  S:"막대 없이 중심부에서 나선팔이 뻗어 나와요.",
  SB:"중심을 가로지르는 막대 끝에서 나선팔이 시작돼요.",
  Irr:"대칭적인 구조나 뚜렷한 중심이 잘 보이지 않아요.",
  a:"a형: 팽대부가 크고 나선팔이 촘촘히 감겨 있어요.",
  b:"b형: 팽대부와 나선팔이 감긴 정도가 중간이에요.",
  c:"c형: 팽대부가 작고 나선팔이 느슨하게 풀려 있어요."
};
const QUESTIONS = 10;        // 한 판의 문제 수
const LIMIT = 10000;         // 문제당 제한 시간(ms)
const $ = id => document.getElementById(id);
let level = "easy", practice = false, run = 0, s = null;

function show(id) {
  ["home","game","result","rank"].forEach(x => $(x).hidden = x !== id);
}
const answerOf = g => level === "easy" ? g.type : (g.type === "E" || g.type === "Irr" ? g.type : g.sub);
const labelOf = v => CHOICES[level].find(c => c[0] === v)[1];
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

async function start(isPractice) {
  const id = ++run;
  practice = isPractice;
  s = {score:0, correct:0, total:0, since:null, number:1, queue:[], current:null, locked:true, fails:0};
  show("game");
  $("timer").hidden = $("mute").hidden = practice;
  $("timer").className = "";
  $("count").textContent = LIMIT / 1000;
  $("fill").style.width = "100%";
  $("choices").replaceChildren();
  $("feedback").textContent = "";
  $("next").hidden = true;
  $("credit").hidden = true;
  $("photo").removeAttribute("src");
  $("loading").hidden = false;
  $("loading").textContent = "사진 불러오는 중…";
  updateStatus();
  try { await loadImages(GALAXIES); }
  catch (e) {
    if (id === run) $("loading").textContent = "사진을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.";
    return;
  }
  if (id !== run) return;
  question(id);
}

function pool() {
  return GALAXIES.filter(g => g.img && answerOf(g));
}

function question(id) {
  if (id !== run) return;
  if (!practice && s.total >= QUESTIONS) return finish();
  if (!s.queue.length) {
    if (!practice && s.total) return finish();   // 사진이 모자라면 같은 문제를 반복하지 않고 종료
    s.queue = shuffle(pool().slice());
    if (s.queue.length > 1 && s.queue[s.queue.length - 1] === s.current) s.queue.reverse();
  }
  const g = s.current = s.queue.pop();
  if (!g) { $("loading").textContent = "출제할 사진이 없어요."; return; }
  s.locked = true;
  s.number = s.total + 1;
  lastBeep = 0;
  $("timer").className = "";
  $("count").textContent = LIMIT / 1000;
  $("fill").style.width = "100%";
  $("feedback").textContent = "";
  $("next").hidden = true;
  $("credit").hidden = true;
  $("choices").replaceChildren();
  updateStatus();
  $("loading").hidden = false;
  $("loading").textContent = "사진 불러오는 중…";
  const img = $("photo");
  img.style.visibility = "hidden";
  img.onload = () => {
    if (id !== run) return;
    s.fails = 0;
    img.style.visibility = "visible";
    $("loading").hidden = true;
    CHOICES[level].forEach(([v, text]) => {
      const b = document.createElement("button");
      b.textContent = text;
      b.dataset.v = v;
      b.onclick = () => answer(id, v);
      $("choices").append(b);
    });
    s.locked = false;
    s.since = performance.now();   // 사진이 보인 뒤부터 시간이 흐름
  };
  img.onerror = () => {
    if (id !== run) return;
    if (++s.fails >= 5) { $("loading").textContent = "사진을 계속 불러오지 못했어요. 잠시 후 다시 시도해 주세요."; return; }
    question(id);
  };
  img.src = g.img;
}

// 맞히면 50점 + 남은 시간 비율만큼 최대 50점 (1점 단위)
const pointsFor = ms => 50 + Math.round(50 * Math.max(0, LIMIT - ms) / LIMIT);

function answer(id, v) {
  if (id !== run || s.locked) return;
  const elapsed = performance.now() - s.since;
  s.since = null;                   // 해설을 보는 동안은 시간이 멈춤
  const timedOut = !practice && elapsed >= LIMIT;
  if (timedOut) v = null;
  s.locked = true;
  const g = s.current, right = answerOf(g), ok = v === right;
  s.total++;
  const points = ok && !practice ? pointsFor(elapsed) : 0;
  if (ok) s.correct++;
  s.score += points;
  [...$("choices").children].forEach(b => {
    b.disabled = true;
    if (b.dataset.v === right) b.classList.add("correct");
    else if (b.dataset.v === v) b.classList.add("wrong");
  });
  let text = (ok ? "⭕ 정답! " + (practice ? "" : `+${points}점 `) : timedOut ? "⏰ 시간 초과. " : "❌ 아쉬워요. ") + g.name + " — " + labelOf(right);
  if (practice) {
    text += ". " + HINTS[g.type] + (level === "hard" && g.sub ? " " + HINTS[g.sub.slice(-1)] : "") + (g.note ? " " + g.note : "");
    $("next").hidden = false;
  }
  $("feedback").textContent = text;
  if (ok) {
    const r = $("choices").querySelector(".correct").getBoundingClientRect();
    burst(r.x + r.width / 2, r.y + r.height / 2, "#3ddc84", 40);
  }
  if (g.credit) { $("credit").href = g.credit; $("credit").hidden = false; }
  updateStatus();
  if (!practice) $("timer").className = "";
  if (!practice) setTimeout(() => question(id), 1200);
}

function timeLeft() {
  return s.since === null ? LIMIT : Math.max(0, LIMIT - (performance.now() - s.since));
}
function updateStatus() {
  $("status").textContent = practice
    ? `연습 ${s.correct}/${s.total} 정답`
    : `${s.number}/${QUESTIONS}번 · ${s.score}점`;
}
setInterval(() => {
  if (!s || practice || $("game").hidden) return;
  updateStatus();
  if (s.since !== null) drawTimer();      // 정답 확인 중에는 남은 시간을 그대로 보여 줌
  if (s.since !== null && timeLeft() <= 0) answer(run, null);
}, 100);

function finish() {
  run++;
  s.since = null;
  show("result");
  $("summary").textContent = `${level === "easy" ? "쉬움" : "어려움"} · ${s.score}점 (${s.total}문제 중 ${s.correct}개 정답)`;
  $("retry").hidden = true;
  if (s.score > 0) submitScore();
  else $("submitMsg").textContent = "0점은 랭킹에 등록되지 않아요. 다시 도전해 보세요!";
}

function localRows() {
  try { return JSON.parse(localStorage.getItem("hubbleRank") || "[]"); } catch (e) { return []; }
}

// 첫 화면에서 입력한 정보
let player = {};
const FIELDS = ["school","klass","nick"];
try {
  const saved = JSON.parse(localStorage.getItem("hubblePlayer") || "{}");
  FIELDS.forEach(k => { if (saved[k]) $(k).value = saved[k]; });
} catch (e) {}

// 이름은 3글자까지 (한글 조합 중에 넘치는 글자도 잘라 냄)
function trimName() { $("nick").value = Array.from($("nick").value).slice(0, 3).join(""); }
$("nick").addEventListener("blur", trimName);
$("nick").addEventListener("compositionend", trimName);

// 실패 원인을 알려 주는 요청 함수
async function callRanking(url, options) {
  let res, data;
  try { res = await fetch(url, options); }
  catch (e) { throw new Error("접속 실패: 배포의 액세스 권한이 '모든 사용자'인지, config.js 주소가 맞는지 확인"); }
  try { data = await res.json(); }
  catch (e) { throw new Error(`시트 응답이 아님(${res.status}): 주소가 /exec로 끝나는지, 배포 권한을 확인`); }
  if (!data.ok) throw new Error(data.error === "invalid" ? "시트가 점수를 거절함: Code.gs를 새 버전으로 다시 배포" : "시트 저장 오류: Apps Script를 시트의 '확장 프로그램'에서 만들었는지 확인");
  return data;
}

function startChallenge() {
  FIELDS.forEach(k => $(k).value = $(k).value.trim());
  trimName();
  if (!$("player").reportValidity()) return;
  player = {school:$("school").value, klass:$("klass").value, nick:$("nick").value};
  try { localStorage.setItem("hubblePlayer", JSON.stringify(player)); } catch (e) {}
  start(false);
}

async function submitScore() {
  const id = run;
  const entry = {...player, mode:level, score:s.score, correct:s.correct, total:s.total};
  $("retry").hidden = true;
  $("submitMsg").textContent = "랭킹 등록 중…";
  try {
    if (RANKING_URL) {
      // text/plain으로 보내야 Apps Script에서 CORS 사전 요청이 생기지 않습니다.
      await callRanking(RANKING_URL, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify(entry)});
    } else {
      localStorage.setItem("hubbleRank", JSON.stringify([...localRows(), entry]));
    }
    if (id === run) $("submitMsg").textContent = `${entry.nick}님의 점수를 ${RANKING_URL ? "랭킹에" : "이 기기에"} 등록했어요!`;
  } catch (err) {
    if (id !== run) return;
    $("submitMsg").textContent = "등록에 실패했어요. " + err.message;
    $("retry").hidden = false;
  }
}

// 카운트다운 효과음
let audio = null, muted = false, lastBeep = 0;
function beep(freq) {
  if (muted || !audio) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = freq;
  g.gain.value = 0.08;
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + 0.12);
}
function drawTimer() {
  const left = timeLeft(), sec = Math.ceil(left / 1000);
  $("count").textContent = sec;
  $("fill").style.width = (left / LIMIT * 100) + "%";
  const running = s.since !== null;
  $("timer").classList.toggle("danger", running && sec <= 3);
  $("timer").classList.toggle("warn", running && sec > 3 && sec <= 5);
  if (running && sec <= 3 && sec > 0 && sec !== lastBeep) { lastBeep = sec; beep(sec === 1 ? 1200 : 880); }
}

let rankRequest = 0;
async function showRank(mode) {
  const id = ++rankRequest;
  show("rank");
  [...$("rankLevel").children].forEach(b => b.classList.toggle("on", b.dataset.v === mode));
  $("rows").replaceChildren();
  $("rankMsg").textContent = "불러오는 중…";
  try {
    let rows;
    if (RANKING_URL) {
      const data = await callRanking(RANKING_URL + "?mode=" + mode);
      rows = data.rows;
    } else {
      rows = localRows().filter(r => r.mode === mode).sort((a, b) => b.score - a.score).slice(0, 20);
    }
    if (id !== rankRequest) return;
    $("rankMsg").textContent = !rows.length ? "아직 기록이 없어요." : RANKING_URL ? "" : "이 기기에 저장된 기록이에요.";
    rows.forEach((r, i) => {
      const tr = document.createElement("tr");
      [i + 1, `${r.school} ${r.klass}`, r.nick, r.score].forEach(v => {
        const td = document.createElement("td");
        td.textContent = v;
        tr.append(td);
      });
      $("rows").append(tr);
    });
  } catch (e) {
    if (id === rankRequest) $("rankMsg").textContent = "랭킹을 불러오지 못했어요. " + e.message;
  }
}

$("level").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  level = b.dataset.v;
  [...$("level").children].forEach(x => x.classList.toggle("on", x === b));
};
$("rankLevel").onclick = e => { const b = e.target.closest("button"); if (b) showRank(b.dataset.v); };
$("startAttack").onclick = () => {
  const C = window.AudioContext || window.webkitAudioContext;
  if (C) { audio = audio || new C(); audio.resume(); }
  startChallenge();
};
$("again").onclick = () => start(false);
$("retry").onclick = submitScore;
$("mute").onclick = () => { muted = !muted; $("mute").textContent = muted ? "🔇" : "🔊"; };
$("startPractice").onclick = () => start(true);
$("next").onclick = () => question(run);
$("quit").onclick = () => { run++; s = null; show("home"); };
$("showRank").onclick = $("toRank").onclick = () => showRank(level);
document.querySelectorAll(".back").forEach(b => b.onclick = () => show("home"));
