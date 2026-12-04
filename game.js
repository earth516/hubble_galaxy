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
  if (g.credit) { $("credit").href = g.credit; $("credit").hidden = false; }
  updateStatus();
  if (!practice) setTimeout(() => question(id), 1200);
}

function timeLeft() {
  return s.since === null ? LIMIT : Math.max(0, LIMIT - (performance.now() - s.since));
}
function updateStatus() {
  $("status").textContent = practice
    ? `연습 ${s.correct}/${s.total} 정답`
    : `${s.number}/${QUESTIONS}번 · ⏱ ${(timeLeft() / 1000).toFixed(1)}초 · ${s.score}점`;
}
setInterval(() => {
  if (!s || practice || $("game").hidden) return;
  updateStatus();
  if (s.since !== null && timeLeft() <= 0) answer(run, null);
}, 100);

function finish() {
  run++;
  s.since = null;
  show("result");
  $("summary").textContent = `${level === "easy" ? "쉬움" : "어려움"} · ${s.score}점 (${s.total}문제 중 ${s.correct}개 정답)`;
  $("submitMsg").textContent = RANKING_URL ? "" : "아직 구글 시트가 연결되지 않아 이 기기에만 저장돼요.";
  $("submit").disabled = s.score === 0;
  try {
    const p = JSON.parse(localStorage.getItem("hubblePlayer") || "{}");
    ["school","klass","nick"].forEach(k => { if (p[k]) $(k).value = p[k]; });
  } catch (e) {}
}

function localRows() {
  try { return JSON.parse(localStorage.getItem("hubbleRank") || "[]"); } catch (e) { return []; }
}

$("form").onsubmit = async e => {
  e.preventDefault();
  const entry = {
    school:$("school").value.trim(), klass:$("klass").value.trim(), nick:$("nick").value.trim(),
    mode:level, score:s.score, correct:s.correct, total:s.total
  };
  if (!entry.school || !entry.klass || !entry.nick) { $("submitMsg").textContent = "빈칸을 채워 주세요."; return; }
  $("submit").disabled = true;
  $("submitMsg").textContent = "등록 중…";
  try {
    localStorage.setItem("hubblePlayer", JSON.stringify({school:entry.school, klass:entry.klass, nick:entry.nick}));
  } catch (err) {}
  try {
    if (RANKING_URL) {
      // text/plain으로 보내야 Apps Script에서 CORS 사전 요청이 생기지 않습니다.
      const res = await fetch(RANKING_URL, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify(entry)});
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
    } else {
      localStorage.setItem("hubbleRank", JSON.stringify([...localRows(), entry]));
    }
    $("submitMsg").textContent = "등록했어요!";
  } catch (err) {
    $("submitMsg").textContent = "등록에 실패했어요. 다시 눌러 주세요.";
    $("submit").disabled = false;
  }
};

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
      const data = await (await fetch(RANKING_URL + "?mode=" + mode)).json();
      if (!data.ok) throw new Error(data.error);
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
    if (id === rankRequest) $("rankMsg").textContent = "랭킹을 불러오지 못했어요.";
  }
}

$("level").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  level = b.dataset.v;
  [...$("level").children].forEach(x => x.classList.toggle("on", x === b));
};
$("rankLevel").onclick = e => { const b = e.target.closest("button"); if (b) showRank(b.dataset.v); };
$("startAttack").onclick = () => start(false);
$("startPractice").onclick = () => start(true);
$("next").onclick = () => question(run);
$("quit").onclick = () => { run++; s = null; show("home"); };
$("showRank").onclick = $("toRank").onclick = () => showRank(level);
document.querySelectorAll(".back").forEach(b => b.onclick = () => show("home"));
