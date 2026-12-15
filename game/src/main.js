// Twin Harbors — spot the difference. Two near-identical painted panels;
// click (or keyboard-mark) a difference on either panel to ring it on both.
(function () {
  const { panel, scenes } = window.TWIN;
  const canvas = document.getElementById('board');
  const ctx = canvas.getContext('2d');
  const OX = [18, 558], OY = 64; // panel origins on the canvas
  const q = new URLSearchParams(location.search);
  let sceneIdx = 0, found = new Set(), mistakes = 0, hints = 0, seconds = 0;
  let cursor = { x: 260, y: 215, side: 0 }, message = '', hintId = null, won = false;
  let timer = null;

  const $ = (id) => document.getElementById(id);
  function scene() { return scenes[sceneIdx]; }
  function remaining() { return scene().diffs.length - found.size; }

  // ---------- painting helpers ----------
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
  function tri(c, a, b, d, e, f, g, fill) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineTo(f, g); c.closePath(); c.fillStyle = fill; c.fill(); }
  function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
  function line(c, x1, y1, x2, y2, w, col) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
  function text(c, s, x, y, size, col, align) { c.font = `700 ${size}px Georgia, serif`; c.fillStyle = col; c.textAlign = align || 'center'; c.fillText(s, x, y); }
  function cloud(c, x, y, s, col) { c.fillStyle = col; [[0,0,26],[24,4,20],[-24,5,19],[6,-9,20]].forEach(([dx,dy,r]) => { c.beginPath(); c.arc(x+dx*s, y+dy*s, r*s, 0, 7); c.fill(); }); }
  function gull(c, x, y, s, col) { c.beginPath(); c.arc(x-9*s, y, 9*s, Math.PI*1.15, Math.PI*1.95); c.arc(x+9*s, y, 9*s, Math.PI*1.05, Math.PI*1.85); c.lineWidth = 2.4*s; c.strokeStyle = col; c.stroke(); }
  function stars(c, seed, n, col) { let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    c.fillStyle = col; for (let i = 0; i < n; i++) { const x = rnd()*500+10, y = rnd()*180+8; c.globalAlpha = .35 + rnd()*.65; c.fillRect(x, y, 2.2, 2.2); } c.globalAlpha = 1; }

  // ---------- scene painters (v = variant/right panel) ----------
  function paintHarbor(c, v) {
    const sky = c.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, '#2e4a7a'); sky.addColorStop(.55, '#e8906f'); sky.addColorStop(1, '#f7c873');
    rect(c, 0, 0, panel.w, 300, sky);
    circ(c, 428, 74, 30, v ? '#ff5d47' : '#ffd94d'); circ(c, 428, 74, 40, 'rgba(255,210,90,.25)');
    if (!v) cloud(c, 128, 62, 1, 'rgba(255,235,220,.9)'); else cloud(c, 128, 62, .45, 'rgba(255,235,220,.55)');
    cloud(c, 300, 48, .8, 'rgba(255,225,205,.75)');
    cloud(c, 60, 110, .7, 'rgba(255,220,200,.7)');
    gull(c, 210, 84, 1, '#24344d'); gull(c, 286, 66, .8, '#24344d'); if (!v) gull(c, 250, 96, .9, '#24344d');
    // distant hills + cottages
    tri(c, 0, 300, 150, 190, 320, 300, '#5b6e8c'); tri(c, 220, 300, 400, 205, 520, 300, '#4a5f7e');
    [[140,238],[196,252],[96,258]].forEach(([x,y],i) => { rect(c, x, y, 44, 34, ['#f2e3c8','#e8d3ae','#f6ead2'][i]); tri(c, x-4, y, x+22, y-18, x+48, y, '#a34a3a'); });
    rect(c, 160, 216, 16, 16, v ? '#ffe27a' : '#7a6a55'); // cottage window (diff at 168,224)
    if (!v) { c.fillStyle = 'rgba(255,255,255,.75)'; [0,1,2].forEach(i => circ(c, 200+i*7, 176-i*9, 6+i*2.5, 'rgba(255,255,255,.7)')); }
    rect(c, 198, 196, 9, 26, '#8a5a44'); // chimney, smoke diff near 206,168
    // lighthouse
    rect(c, 448, 196, 40, 104, '#f4f0e6'); rect(c, 448, 222, 40, 18, '#c94f42'); rect(c, 448, 258, 40, 18, '#c94f42');
    tri(c, 442, 196, 468, 168, 494, 196, '#33455e'); rect(c, 458, 178, 20, 18, v ? '#5a6a7d' : '#ffe27a');
    if (!v) tri(c, 458, 187, 360, 150, 360, 224, 'rgba(255,226,122,.28)');
    // flag pole
    line(c, 92, 128, 92, 210, 4, '#5a4632'); tri(c, 92, 132, 92, 156, 126, 144, v ? '#3f9e6e' : '#d94f4f');
    // sea
    const sea = c.createLinearGradient(0, 300, 0, 430); sea.addColorStop(0, '#f0a868'); sea.addColorStop(.25, '#3f7d9c'); sea.addColorStop(1, '#26506e');
    rect(c, 0, 300, panel.w, 130, sea);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
    for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(20 + (i*57)%470, 322 + i*12); c.lineTo(58 + (i*57)%470, 322 + i*12); c.stroke(); }
    // big boat with sail
    tri(c, 300, 196, 300, 300, 356, 300, '#fdf6e3'); if (!v) { c.save(); c.beginPath(); c.moveTo(300,196); c.lineTo(300,300); c.lineTo(356,300); c.closePath(); c.clip(); rect(c, 292, 238, 70, 16, '#d94f4f'); c.restore(); }
    tri(c, 292, 214, 292, 300, 252, 300, '#f3e2bc'); line(c, 296, 190, 296, 306, 5, '#5a4632');
    tri(c, 240, 306, 368, 306, 344, 332, '#8a4a34'); rect(c, 240, 300, 128, 9, '#a35a3e');
    // small boat
    tri(c, 420, 330, 420, 372, 452, 372, '#fdf6e3'); tri(c, 398, 376, 462, 376, 448, 394, '#6e7f5e'); line(c, 418, 326, 418, 378, 4, '#5a4632');
    // pier + crates + sign
    rect(c, 0, 318, 210, 12, '#7a5a3e'); [24, 96, 176].forEach(x => rect(c, x, 330, 10, 62, '#64482f'));
    rect(c, 372, 282, 40, 34, '#b07a45'); line(c, 372, 282, 412, 316, 3, '#8a5a30'); line(c, 412, 282, 372, 316, 3, '#8a5a30');
    if (!v) rect(c, 382, 252, 30, 30, '#c08a50');
    rect(c, 34, 272, 52, 34, '#f2e3c8'); line(c, 60, 306, 60, 322, 5, '#5a4632'); text(c, v ? 'TEA' : 'FISH', 60, 295, 15, '#7a3a2e');
    // buoy + jumping fish
    circ(c, 120, 356, 15, v ? '#3f9e6e' : '#e05252'); rect(c, 105, 350, 30, 7, '#fdf6e3'); line(c, 120, 341, 120, 330, 3, '#33455e'); circ(c, 120, 328, 4, '#ffd94d');
    if (!v) { c.beginPath(); c.arc(236, 392, 20, Math.PI*1.1, Math.PI*1.9); c.lineWidth = 7; c.strokeStyle = '#bfe3ea'; c.stroke(); tri(c, 254, 380, 268, 372, 266, 390, '#8fc7d4'); circ(c, 222, 378, 3, '#24344d'); }
  }

  function paintMarket(c, v) {
    const sky = c.createLinearGradient(0, 0, 0, 430); sky.addColorStop(0, '#1d2a52'); sky.addColorStop(.6, '#3a3a6e'); sky.addColorStop(1, '#6e4a63');
    rect(c, 0, 0, panel.w, 430, sky); stars(c, 12345, 70, '#ffe9b8');
    circ(c, 70, 64, 24, '#f7ead0'); if (v) circ(c, 84, 56, 21, '#26325c');
    // buildings
    [[0,150,110,280,'#4a3a5e'],[110,120,120,310,'#5a4468'],[300,140,110,290,'#4a3a5e'],[410,110,110,320,'#5e4a6e']].forEach(([x,y,w,h,col]) => rect(c, x, y, w, h, col));
    for (let i = 0; i < 26; i++) { const x = 14 + (i*83)%480, y = 140 + (i*47)%150; rect(c, x, y, 13, 17, i%3 ? '#ffd98a' : '#8a7a9e'); }
    rect(c, 348, 188, 16, 18, v ? '#2e2a4e' : '#ffd98a'); if (v) line(c, 356, 188, 356, 206, 2, '#ffd98a'); // window2 356,196
    // clock tower
    rect(c, 408, 84, 40, 70, '#6e5578'); tri(c, 402, 84, 428, 52, 454, 84, '#33455e');
    circ(c, 428, 120, 19, '#f7ead0'); line(c, 428, 120, 428, 108, 3, '#33455e'); line(c, 428, 120, v ? 418 : 438, v ? 130 : 126, 3, '#33455e');
    // banner + lantern strings
    line(c, 250, 44, 410, 44, 2, '#cbb8d9'); rect(c, 296, 44, 68, 34, '#a34a6e');
    text(c, v ? '★ ★' : '★ ★ ★', 330, 68, 17, '#ffd94d');
    [[150,80],[196,92],[242,80]].forEach(([x,y],i) => { line(c, x, 58, x, y-14, 2, '#cbb8d9');
      const dark = v && i === 1; circ(c, x, y, 13, dark ? '#5a5570' : ['#ff9e57','#ffd94d','#ff7a7a'][i]); if (!dark) circ(c, x, y, 20, 'rgba(255,190,90,.22)'); });
    // awning stall
    for (let i = 0; i < 6; i++) rect(c, 44 + i*26, 158, 26, 30, i%2 ? (v ? '#3f7d9c' : '#d94f6e') : '#f2e3c8');
    rect(c, 52, 188, 140, 10, '#7a5a3e'); rect(c, 60, 198, 10, 130, '#64482f'); rect(c, 176, 198, 10, 130, '#64482f');
    rect(c, 44, 306, 160, 14, '#8a5a3e');
    // apples
    const apples = v ? 5 : 9; for (let i = 0; i < apples; i++) circ(c, 66 + (i%5)*15, 300 - Math.floor(i/5)*13, 8, i%2 ? '#e05252' : '#c93a3a');
    circ(c, 96, 282, 8, '#e05252');
    // flower bucket
    tri(c, 196, 316, 236, 316, 228, 352, '#7a8a9e'); [[204,300],[216,292],[228,300]].forEach(([x,y],i) => { line(c, x, y+8, x, 318, 2, '#3f7d4e'); circ(c, x, y, 8, v ? '#b48ae0' : ['#ff7a9e','#ffd94d','#ff9e57'][i]); });
    // sign
    rect(c, 226, 182, 60, 32, '#f2e3c8'); text(c, v ? 'SOUP' : 'PIES', 256, 204, 15, '#7a3a2e');
    // jars stall
    rect(c, 372, 300, 120, 12, '#8a5a3e'); [388, 420, 452].forEach((x,i) => { rr(c, x-13, 258, 26, 42, 7); c.fillStyle = (v && i === 1) ? '#3f9e6e' : ['#e0a458','#c96e4a','#b48ae0'][i]; c.fill(); rect(c, x-9, 250, 18, 9, '#7a5a3e'); });
    // cat
    const catCol = v ? '#e8e2d4' : '#3a3a44';
    c.beginPath(); c.ellipse(300, 362, 30, 17, 0, 0, 7); c.fillStyle = catCol; c.fill();
    circ(c, 272, 348, 14, catCol); tri(c, 262, 340, 264, 326, 272, 338, catCol); tri(c, 276, 338, 284, 326, 286, 342, catCol);
    circ(c, 268, 348, 2.4, v ? '#3a3a44' : '#ffd94d'); circ(c, 277, 348, 2.4, v ? '#3a3a44' : '#ffd94d');
    c.beginPath(); c.arc(332, 348, 16, -0.4, 1.6); c.lineWidth = 6; c.strokeStyle = catCol; c.stroke();
    // bicycle
    circ(c, 424, 378, 17, 'rgba(0,0,0,0)'); c.beginPath(); c.arc(424, 378, 17, 0, 7); c.lineWidth = 3.5; c.strokeStyle = '#cbb8d9'; c.stroke();
    c.beginPath(); c.arc(478, 378, 17, 0, 7); c.stroke();
    line(c, 424, 378, 448, 350, 3.5, '#e05252'); line(c, 448, 350, 478, 378, 3.5, '#e05252'); line(c, 448, 350, 452, 378, 3.5, '#e05252');
    line(c, 444, 344, 456, 344, 4, '#f2e3c8'); if (!v) circ(c, 452, 356, 5, '#ffd94d');
    rect(c, 0, 396, 520, 34, '#3a2e4e');
    for (let i = 0; i < 8; i++) rect(c, 16 + i*64, 408, 38, 5, 'rgba(255,220,180,.18)');
  }

  function paintGarden(c, v) {
    const sky = c.createLinearGradient(0, 0, 0, 430); sky.addColorStop(0, '#141e42'); sky.addColorStop(.65, '#2e3a68'); sky.addColorStop(1, '#3f5a5e');
    rect(c, 0, 0, panel.w, 430, sky); stars(c, 777, 110, '#dfe9ff');
    if (!v) { circ(c, 120, 70, 5, '#fff3c8'); circ(c, 120, 70, 13, 'rgba(255,243,200,.3)'); }
    circ(c, 452, 66, 17, '#e0a458'); if (!v) { c.beginPath(); c.ellipse(452, 66, 30, 9, -0.35, 0, 7); c.lineWidth = 4; c.strokeStyle = '#f2d8a8'; c.stroke(); }
    circ(c, 60, 52, 15, '#f7ead0'); circ(c, 68, 47, 13, '#1a2650');
    // observatory
    rect(c, 322, 196, 116, 120, '#5a6284'); rect(c, 362, 252, 34, 64, '#3a4262'); circ(c, 388, 286, 3, '#ffd94d');
    c.beginPath(); c.arc(380, 198, 62, Math.PI, 0); c.fillStyle = '#8a94b8'; c.fill();
    if (!v) { c.save(); c.beginPath(); c.arc(380, 198, 62, Math.PI, 0); c.closePath(); c.clip(); rect(c, 398, 120, 20, 80, '#232c4e'); c.restore(); }
    circ(c, 380, 132, 6, '#ffd94d');
    [[336,222],[414,222]].forEach(([x,y]) => rect(c, x, y, 15, 19, '#ffd98a'));
    // telescope
    c.save(); c.translate(300, 236); c.rotate(v ? -0.15 : -0.62);
    rr(c, -8, -52, 17, 74, 7); c.fillStyle = '#c9a458'; c.fill(); rect(c, -11, -58, 23, 12, '#8a6a34'); c.restore();
    line(c, 300, 248, 278, 300, 5, '#6e5578'); line(c, 300, 248, 324, 300, 5, '#6e5578'); line(c, 300, 248, 300, 302, 5, '#6e5578');
    // tree + owl
    rect(c, 76, 220, 14, 96, '#4a3626'); circ(c, 84, 188, 44, '#2e5a44'); circ(c, 52, 214, 30, '#35684e'); circ(c, 116, 212, 30, '#2e5a44');
    if (!v) { c.beginPath(); c.ellipse(84, 200, 13, 17, 0, 0, 7); c.fillStyle = '#a87a4e'; c.fill();
      circ(c, 79, 194, 4.5, '#fff'); circ(c, 89, 194, 4.5, '#fff'); circ(c, 79, 194, 2, '#24344d'); circ(c, 89, 194, 2, '#24344d');
      tri(c, 81, 200, 87, 200, 84, 205, '#e0a458'); }
    // fireflies
    const ff = v ? [[176,128],[224,168],[196,116]] : [[188,142],[214,158],[206,132]];
    ff.forEach(([x,y]) => { circ(c, x, y, 3.2, '#ffe98a'); circ(c, x, y, 8, 'rgba(255,233,138,.25)'); });
    // ground, path, stones
    rect(c, 0, 316, 520, 114, '#274a3a');
    tri(c, 216, 430, 300, 430, 272, 316, 244, 316, '#8a94a8');
    [[252,402],[262,372],[256,344]].forEach(([x,y],i) => { c.beginPath(); c.ellipse(x, y, 22, 9, 0, 0, 7); c.fillStyle = '#a8b2c4'; c.fill();
      if (v && i === 0) line(c, x-14, y-4, x+12, y+5, 2.5, '#4a5468'); });
    // roses
    circ(c, 140, 352, 34, '#2e5a44');
    [[118,338],[142,328],[164,342],[128,360],[154,362]].forEach(([x,y]) => circ(c, x, y, 9, v ? '#f2e3f0' : '#e0527a'));
    // fountain
    c.beginPath(); c.ellipse(260, 372, 44, 13, 0, 0, 7); c.fillStyle = '#7a8aa8'; c.fill();
    c.beginPath(); c.ellipse(260, 368, 38, 10, 0, 0, 7); c.fillStyle = '#5e9ec4'; c.fill();
    rect(c, 254, 330, 12, 36, '#7a8aa8'); circ(c, 260, 326, 9, '#93a4c0');
    if (!v) { c.strokeStyle = 'rgba(190,230,250,.85)'; c.lineWidth = 3;
      [-1, 0, 1].forEach(k => { c.beginPath(); c.moveTo(260, 322); c.quadraticCurveTo(260 + k*26, 306, 260 + k*36, 362); c.stroke(); }); }
    // topiary + bench + gate
    rect(c, 442, 340, 12, 40, '#4a3626'); circ(c, 448, 318, 30, '#35684e'); if (!v) circ(c, 448, 282, 19, '#2e5a44');
    rect(c, 322, 362, 70, 8, '#8a5a3e'); rect(c, 322, 344, 70, 7, '#8a5a3e'); rect(c, 328, 370, 8, 22, '#64482f'); rect(c, 378, 370, 8, 22, '#64482f');
    if (v) { rect(c, 344, 350, 24, 12, '#a34a6e'); rect(c, 347, 352, 18, 8, '#f2e3c8'); }
    rect(c, 18, 300, 8, 72, '#5a6284'); rect(c, 78, 300, 8, 72, '#5a6284');
    c.save(); c.translate(26, 372); c.rotate(v ? -0.5 : 0); rect(c, 0, -62, 50, 6, '#7a84a8'); rect(c, 0, -34, 50, 6, '#7a84a8');
    [6, 20, 34].forEach(x => rect(c, x, -62, 5, 62, '#7a84a8')); c.restore();
  }

  const painters = { harbor: paintHarbor, market: paintMarket, garden: paintGarden };

  // ---------- rendering ----------
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#1c2745'); bg.addColorStop(1, '#141c33'); rect(ctx, 0, 0, canvas.width, canvas.height, bg);
    text(ctx, 'TWIN HARBORS', canvas.width / 2, 34, 27, '#f7ead0');
    text(ctx, `${scene().name} — ${scene().blurb}`, canvas.width / 2, 54, 14, '#b8c4de');
    OX.forEach((ox, side) => {
      ctx.save(); rr(ctx, ox - 4, OY - 4, panel.w + 8, panel.h + 8, 12); ctx.fillStyle = '#f2e3c8'; ctx.fill();
      ctx.beginPath(); ctx.roundRect(ox, OY, panel.w, panel.h, 9); ctx.clip();
      ctx.translate(ox, OY); painters[scene().id](ctx, side === 1); ctx.restore();
      // found rings on both panels
      scene().diffs.forEach(d => { if (!found.has(d.id)) return;
        ctx.beginPath(); ctx.arc(ox + d.x, OY + d.y, d.r, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
        ctx.beginPath(); ctx.arc(ox + d.x, OY + d.y, d.r + 4, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,120,90,.9)'; ctx.stroke(); });
      if (hintId) { const d = scene().diffs.find(x => x.id === hintId);
        ctx.beginPath(); ctx.arc(ox + d.x, OY + d.y, d.r + 12, 0, 7); ctx.lineWidth = 3; ctx.setLineDash([7, 7]); ctx.strokeStyle = '#7ae0c4'; ctx.stroke(); ctx.setLineDash([]); }
    });
    // keyboard cursor
    ctx.beginPath(); ctx.arc(OX[cursor.side] + cursor.x, OY + cursor.y, 15, 0, 7);
    ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke();
    line(ctx, OX[cursor.side] + cursor.x - 20, OY + cursor.y, OX[cursor.side] + cursor.x + 20, OY + cursor.y, 1.6, 'rgba(255,255,255,.5)');
    // footer counter — always visible, found markers + several unfound
    const label = won ? `Scene complete! ${scene().diffs.length} of ${scene().diffs.length} found`
      : `${found.size} found · ${remaining()} still hiding`;
    rr(ctx, canvas.width / 2 - 190, OY + panel.h + 16, 380, 34, 17); ctx.fillStyle = won ? '#3f9e6e' : '#2a3a5e'; ctx.fill();
    text(ctx, label, canvas.width / 2, OY + panel.h + 39, 17, '#ffffff');
    if (message) text(ctx, message, canvas.width / 2, OY + panel.h + 72, 15, '#ffd98a');
    $('hud').textContent = `${scene().name}: ${found.size}/${scene().diffs.length} found · ${remaining()} remaining · ` +
      `mistakes ${mistakes} · hints ${hints} · time ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  // ---------- play ----------
  function mark(px, py) {
    if (won) return;
    const hit = scene().diffs.find(d => !found.has(d.id) && Math.hypot(px - d.x, py - d.y) <= d.r + 6);
    if (hit) { found.add(hit.id); hintId = null; message = `Found: ${hit.label}.`;
      if (remaining() === 0) { won = true; message = 'Every difference found — pick the next scene below!'; stopTimer(); } }
    else { mistakes++; message = 'Not there — keep looking.'; }
    draw();
  }
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * canvas.width / r.width, y = (e.clientY - r.top) * canvas.height / r.height;
    const side = x >= OX[1] ? 1 : 0;
    const px = x - OX[side], py = y - OY;
    if (px < 0 || px > panel.w || py < 0 || py > panel.h) return;
    cursor = { x: px, y: py, side }; mark(px, py);
  });
  document.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 24 : 9;
    if (e.key === 'ArrowLeft') cursor.x = Math.max(0, cursor.x - step);
    else if (e.key === 'ArrowRight') cursor.x = Math.min(panel.w, cursor.x + step);
    else if (e.key === 'ArrowUp') cursor.y = Math.max(0, cursor.y - step);
    else if (e.key === 'ArrowDown') cursor.y = Math.min(panel.h, cursor.y + step);
    else if (e.key === 'Tab') { cursor.side = 1 - cursor.side; e.preventDefault(); }
    else if (e.key === 'Enter' || e.key === ' ') { mark(cursor.x, cursor.y); e.preventDefault(); return; }
    else if (e.key === 'h' || e.key === 'H') return hint();
    else if (e.key === 'r' || e.key === 'R') return start(sceneIdx);
    else if (['1', '2', '3'].includes(e.key)) return start(Number(e.key) - 1);
    else return;
    draw();
  });
  function hint() { const left = scene().diffs.filter(d => !found.has(d.id));
    if (!left.length) return; hints++; hintId = left[Math.floor(Math.random() * left.length)].id;
    message = 'A dashed ring marks one hiding place…'; draw(); }
  function stopTimer() { if (timer) clearInterval(timer); timer = null; }
  function start(i) {
    sceneIdx = i; found = new Set(); mistakes = 0; hints = 0; seconds = 0; won = false; hintId = null;
    message = 'Click a difference on either picture.'; stopTimer();
    timer = setInterval(() => { seconds++; draw(); }, 1000);
    document.querySelectorAll('.scene-btn').forEach((b, j) => b.classList.toggle('active', j === i));
    draw();
  }
  scenes.forEach((s, i) => { const b = document.createElement('button'); b.className = 'scene-btn';
    b.textContent = `${i + 1}. ${s.name}`; b.onclick = () => start(i); $('scenes').appendChild(b); });
  $('hint').onclick = hint; $('restart').onclick = () => start(sceneIdx);

  // screenshot / demo states: ?shot=cover|play|found|win&scene=0
  const shot = q.get('shot');
  start(Math.min(2, Math.max(0, Number(q.get('scene') || 0))));
  if (shot) { stopTimer(); seconds = 74; cursor = { x: -99, y: -99, side: 0 };
    const n = shot === 'win' ? scene().diffs.length : shot === 'found' ? 5 : shot === 'play' ? 3 : 0;
    scene().diffs.slice(0, n).forEach(d => found.add(d.id));
    if (shot === 'win') { won = true; message = 'Every difference found — pick the next scene below!'; }
    else if (n) message = `Found: ${scene().diffs[n - 1].label}.`;
    draw(); }
})();
