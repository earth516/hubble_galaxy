const SHEET = "ranking";
const HEADER = ["시각", "학교", "반", "닉네임", "난이도", "점수", "정답", "문제"];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(HEADER); }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// 수식으로 해석되지 않도록 앞의 = + - @ 를 제거
function clean_(v, max) {
  return String(v || "").trim().replace(/^[=+\-@\s]+/, "").slice(0, max);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const school = clean_(d.school, 20), klass = clean_(d.klass, 10), nick = clean_(d.nick, 12);
    const score = Number(d.score), correct = Number(d.correct), total = Number(d.total);
    const valid = school && klass && nick && (d.mode === "easy" || d.mode === "hard") &&
      [score, correct, total].every(Number.isInteger) &&
      total >= 1 && total <= 200 && correct >= 0 && correct <= total &&
      score >= 0 && score <= correct * 250;
    if (!valid) return json_({ok:false, error:"invalid"});
    lock.waitLock(10000);
    // "2-3" 같은 반 이름이 날짜로 바뀌지 않도록 텍스트로 저장
    const sh = sheet_();
    const row = sh.getLastRow() + 1;
    sh.getRange(row, 2, 1, 3).setNumberFormat("@");
    sh.getRange(row, 1, 1, HEADER.length).setValues([[new Date(), school, klass, nick, d.mode, score, correct, total]]);
    return json_({ok:true});
  } catch (err) {
    return json_({ok:false, error:"server"});
  } finally {
    lock.releaseLock();
  }
}

// 같은 학교·반·닉네임은 최고 점수 하나만 보여 줍니다.
function doGet(e) {
  const mode = e.parameter.mode === "hard" ? "hard" : "easy";
  const best = {};
  sheet_().getDataRange().getValues().slice(1).forEach(r => {
    if (r[4] !== mode) return;
    const key = JSON.stringify([r[1], r[2], r[3]].map(String));
    if (!best[key] || r[5] > best[key].score) {
      best[key] = {school:String(r[1]), klass:String(r[2]), nick:String(r[3]), score:Number(r[5])};
    }
  });
  const rows = Object.keys(best).map(k => best[k]).sort((a, b) => b.score - a.score).slice(0, 20);
  return json_({ok:true, rows:rows});
}
