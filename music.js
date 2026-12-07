// 직접 만든 우주 분위기 배경음 (음원 파일 없이 브라우저가 연주합니다)
(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const CHORDS = [[48,55,64,71], [52,59,62,67], [53,57,64,69], [45,55,60,71]];  // MIDI 음 번호
  const TWINKLE = [76,79,83,84,88];
  const STEP = 8;                       // 화음 하나의 길이(초)
  const VOLUME = 0.5;                   // 전체 음량 (0~1)
  let ctx, master, input, timer, next = 0, index = 0, on = false;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  function tone(midi, start, length, peak, attack) {
    // 배음을 겹쳐 부드러운 오르간 느낌을 냅니다.
    [[1,1], [2,.35], [3,.12]].forEach(([mult, level]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = hz(midi) * mult;
      o.detune.value = Math.random() * 8 - 4;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(peak * level, start + attack);
      g.gain.linearRampToValueAtTime(0, start + length);
      o.connect(g).connect(input);
      o.start(start);
      o.stop(start + length);
    });
  }
  function schedule() {
    while (next < ctx.currentTime + 2) {
      CHORDS[index++ % CHORDS.length].forEach(n => tone(n, next, STEP + 3, .06, 3));
      for (let i = 0; i < 2; i++) {
        tone(TWINKLE[Math.floor(Math.random() * TWINKLE.length)], next + 1 + Math.random() * 6, 2.5, .025, .05);
      }
      next += STEP;
    }
  }
  function setup() {
    ctx = new AC();
    input = ctx.createGain();
    master = ctx.createGain();
    master.gain.value = 0;
    const delay = ctx.createDelay(1), echo = ctx.createGain();   // 우주 공간 같은 메아리
    delay.delayTime.value = .45;
    echo.gain.value = .4;
    input.connect(master);
    input.connect(delay);
    delay.connect(echo).connect(delay);
    echo.connect(master);
    master.connect(ctx.destination);
  }

  const box = document.createElement("div"), button = document.createElement("button");
  box.id = "music";
  button.type = "button";
  button.textContent = "♪ 배경음 켜기";
  button.onclick = () => {
    if (!ctx) setup();
    on = !on;
    button.textContent = on ? "♪ 배경음 끄기" : "♪ 배경음 켜기";
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(on ? VOLUME : 0, t + .8);
    if (on) {
      ctx.resume();
      next = Math.max(next, t);
      schedule();
      timer = setInterval(schedule, 500);
    } else {
      clearInterval(timer);
      setTimeout(() => { if (!on) ctx.suspend(); }, 900);
    }
    window.musicState = () => ({on, state:ctx.state, ctx, master});
  };
  box.append(button);
  document.body.append(box);
})();
