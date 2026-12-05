(() => {
  'use strict';

  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const $ = (selector) => document.querySelector(selector);
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;

  const levels = [
    {
      title: 'The First Carriage', subtitle: 'NORTHBOUND - 9:17 PM', time: 165,
      objective: 'Step 1: question the <strong>conductor</strong> and three passengers. Step 2: search the <strong>abandoned case</strong> and <strong>torn ticket</strong>.',
      intro: 'The 9:17 is bound for London through a hard night storm. Question the conductor and all three passengers first, then inspect the case and ticket. The carriage furniture is fixed in place.',
      targets: [
        { id: 'conductor', kind: 'person', appearance: 'conductor', name: 'The Conductor', icon: 'C', x: 112, y: 266, duration: 2.1, points: 120, clue: 'A brass button is missing from his coat. He last saw it beside the luggage rack.' },
        { id: 'passenger', kind: 'person', appearance: 'passenger', name: 'The Sleepy Passenger', icon: 'P', x: 684, y: 266, duration: 2.3, points: 110, clue: 'He heard someone ask the porter for a brass service key before York.' },
        { id: 'traveler', kind: 'person', appearance: 'traveler', name: 'The Window-Seat Traveler', icon: 'T', x: 312, y: 205, duration: 2.2, points: 115, clue: 'She recalls a passenger in a blue scarf hurrying toward the sleeper car after York.' },
        { id: 'musician', kind: 'person', appearance: 'musician', name: 'The Traveling Musician', icon: 'M', x: 500, y: 418, duration: 2.2, points: 115, clue: 'He heard someone ask for the brass service key but never saw who carried it.' },
        { id: 'case', kind: 'object', name: 'The Abandoned Case', icon: 'B', x: 681, y: 371, duration: 2.6, points: 150, clue: 'Inside: a torn ticket to York and a note reading: platform 4 - alone.' },
        { id: 'ticket', kind: 'object', name: 'The Torn Ticket Stub', icon: 'T', x: 185, y: 365, duration: 1.8, points: 90, clue: 'The stub is stamped for sleeper compartment 14, but the ink is still wet.' }
      ],
      obstacles: [
        { x: 248, y: 265, w: 112, h: 49 }, { x: 440, y: 265, w: 112, h: 49 },
        { x: 248, y: 329, w: 112, h: 49 }, { x: 440, y: 329, w: 112, h: 49 },
        { x: 124, y: 359, w: 42, h: 32, luggage: true },
        { x: 78, y: 309, w: 64, h: 42 }, { x: 620, y: 294, w: 74, h: 42 },
        { x: 610, y: 411, w: 44, h: 30, luggage: true }
      ], hazards: []
    },
    {
      title: 'The Sleeper Car', subtitle: 'AFTER YORK - 10:03 PM', time: 175,
      objective: 'Step 1: question every passenger and crew member. Step 2: inspect the <strong>blue scarf</strong> and <strong>brass service key</strong>. Watch the service cart.',
      intro: 'Several passengers and crew members are aboard, but only one person is the culprit. Question everyone before searching the scarf and service key. Fixed seats and luggage narrow the aisles while the service cart moves.',
      targets: [
        { id: 'porter', kind: 'person', appearance: 'porter', name: 'The Sleeper Porter', icon: 'P', x: 107, y: 260, duration: 2.7, points: 180, clue: 'The porter saw a reserved passenger in a blue scarf leave the sleeper car just after York.' },
        { id: 'waiter', kind: 'person', appearance: 'waiter', name: 'The Dining-Car Waiter', icon: 'W', x: 684, y: 368, duration: 2.4, points: 160, clue: 'A passenger with coal dust on one cuff asked for the service key at York.' },
        { id: 'professor', kind: 'person', appearance: 'professor', name: 'The Retired Professor', icon: 'D', x: 300, y: 205, duration: 2.2, points: 130, clue: 'He saw the reserved passenger hurry from compartment 14 toward the engine.' },
        { id: 'widow', kind: 'person', appearance: 'widow', name: 'The Traveling Widow', icon: 'V', x: 500, y: 420, duration: 2.3, points: 145, clue: 'She noticed a dark thread missing from a passenger’s coat beside the engine door.' },
        { id: 'reservedPassenger', kind: 'person', appearance: 'culprit', culprit: true, name: 'The Reserved Passenger', icon: 'R', x: 700, y: 438, duration: 2.8, points: 210, clue: 'A dark thread is missing from this passenger’s torn cuff. Coal dust marks the fabric.' },
        { id: 'scarf', kind: 'object', name: 'The Blue Scarf', icon: 'S', x: 689, y: 230, duration: 2.8, points: 190, clue: 'The blue wool on the sleeper latch carries fresh coal dust, matching the reserved passenger’s scarf.' },
        { id: 'key', kind: 'object', name: 'The Brass Service Key', icon: 'K', x: 185, y: 368, duration: 2.0, points: 140, clue: 'A dark thread from the reserved passenger’s torn cuff is caught in the key teeth.' }
      ],
      obstacles: [
        { x: 222, y: 252, w: 105, h: 54 }, { x: 362, y: 252, w: 105, h: 54 },
        { x: 502, y: 252, w: 105, h: 54 }, { x: 222, y: 330, w: 105, h: 54 },
        { x: 502, y: 330, w: 105, h: 54 }, { x: 365, y: 344, w: 56, h: 36, luggage: true },
        { x: 78, y: 307, w: 68, h: 42 }, { x: 625, y: 285, w: 74, h: 44 },
        { x: 616, y: 411, w: 46, h: 32, luggage: true }, { x: 432, y: 410, w: 40, h: 30, luggage: true }
      ], hazards: [{ x: 390, y: 197, r: 18, speed: 64, dir: 1, min: 345, max: 465 }]
    }
  ];

  const totalClues = levels.reduce((total, chapter) => total + chapter.targets.length, 0);
  const culpritTarget = levels.flatMap(chapter => chapter.targets).find(target => target.culprit);

  let levelIndex = 0;
  let score = 0;
  let secondsLeft = 120;
  let running = false;
  let lastFrame = 0;
  let toastSeconds = 0;
  let investigation = null;
  let found = [];
  let clues = [];
  let hazards = [];
  let keys = Object.create(null);
  let player = { x: 400, y: 402, radius: 12, speed: 178, facing: 'up', walk: 0 };
  let clueEffect = null;
  let notesPulseTimeout = 0;
  let notesPulseToken = 0;

  const level = () => levels[levelIndex];
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function showModal(type) {
    const settings = {
      intro: ['A CASE FOR INSPECTOR VALE', levelIndex ? 'A clue in the sleeper car' : 'Murder on the 9:17', level().intro, levelIndex ? 'Continue the case' : 'Begin investigation', 'I'],
      between: ['NEW EVIDENCE - CASE FILE 01', 'The trail leads on', 'The first carriage witnesses place the abandoned case and its compartment 14 ticket on the route to York. Their accounts lead to the sleeper car and the service key.', 'Board the sleeper car', 'E'],
      won: ['CASE CLOSED - LONDON, 10:21 PM', 'The culprit is identified', 'Only one person was responsible: ' + culpritTarget.name + '. The blue scarf, coal dust and thread caught in the service key connect this passenger to the engine door. Final score: ' + score + ' points.', 'Play again', 'W'],
      lost: ['THE TRAIN REACHES LONDON', 'The trail has gone cold', 'The train pulls into the station before you can finish. You gathered ' + clues.length + ' of ' + totalClues + ' clues and earned ' + score + ' points.', 'Try again', 'T']
    }[type];
    $('#overlay').classList.remove('hidden');
    $('#eyebrow').textContent = settings[0];
    $('#modalTitle').textContent = settings[1];
    $('#modalText').textContent = settings[2];
    $('#modalAction').textContent = settings[3];
    $('#seal').textContent = settings[4];
    $('#modalAction').onclick = () => {
      if (type === 'between') { levelIndex = 1; setupLevel(); return; }
      if (type === 'won' || type === 'lost') { newGame(); return; }
      $('#overlay').classList.add('hidden');
      running = true;
      lastFrame = performance.now();
      $('#status').innerHTML = 'Step 1: question all passengers and crew. Then step 2: search the objects. Move close, face a target, and press <b>SPACE</b>.';
    };
  }

  function setupLevel() {
    player = { x: 400, y: 402, radius: 12, speed: 178, facing: 'up', walk: 0 };
    secondsLeft = level().time;
    found = level().targets.map(() => false);
    hazards = level().hazards.map(h => ({ ...h }));
    investigation = null;
    clueEffect = null;
    running = false;
    $('#chapter').textContent = (levelIndex + 1) + ' / 2';
    $('#sceneTitle').textContent = level().title;
    $('#sceneSub').textContent = level().subtitle;
    $('#objective').innerHTML = level().objective;
    updateHud();
    showModal('intro');
  }

  function newGame() {
    levelIndex = 0;
    score = 0;
    clues = [];
    setupLevel();
  }

  function updateHud() {
    const total = level().targets.length;
    const count = found.filter(Boolean).length;
    const peopleTotal = level().targets.filter(target => target.kind === 'person').length;
    const objectsTotal = level().targets.filter(target => target.kind === 'object').length;
    const peopleFound = level().targets.reduce((sum, target, i) => sum + (target.kind === 'person' && found[i] ? 1 : 0), 0);
    const objectsFound = level().targets.reduce((sum, target, i) => sum + (target.kind === 'object' && found[i] ? 1 : 0), 0);
    const peopleComplete = peopleFound === peopleTotal;
    const objectsComplete = objectsFound === objectsTotal;
    const remain = Math.max(0, secondsLeft);
    $('#timer').textContent = String(Math.floor(remain / 60)).padStart(2, '0') + ':' + String(Math.floor(remain % 60)).padStart(2, '0');
    $('#timer').style.color = remain < 20 ? '#ef8270' : '';
    $('#score').textContent = String(score).padStart(3, '0');
    $('#timeFill').style.width = (100 * remain / level().time) + '%';
    $('#timeFill').style.background = remain < 20 ? '#c76751' : '';
    $('#progressFill').style.width = (100 * count / total) + '%';
    $('#progressText').textContent = count + ' / ' + total;
    $('#peopleProgress').textContent = peopleFound + ' / ' + peopleTotal;
    $('#objectsProgress').textContent = objectsFound + ' / ' + objectsTotal;
    $('#stepPeople').classList.toggle('current', !peopleComplete);
    $('#stepPeople').classList.toggle('complete', peopleComplete);
    $('#stepObjects').classList.toggle('locked', !peopleComplete);
    $('#stepObjects').classList.toggle('current', peopleComplete && !objectsComplete);
    $('#stepObjects').classList.toggle('complete', objectsComplete);
    $('#targets').innerHTML = level().targets.map((target, i) =>
      '<div class="target ' + (found[i] ? 'done' : '') + '"><span class="targetIcon">' + (found[i] ? '&#10003;' : target.icon) + '</span><span class="targetName">' + target.name + '</span><span class="targetState">' + (found[i] ? 'FOUND' : 'PENDING') + '</span></div>'
    ).join('');
    $('#clues').innerHTML = clues.length ? clues.map(clue => '<div class="clue"><b>' + clue.name + '</b> - ' + clue.clue + '</div>').join('') : 'No evidence yet. The smallest detail can crack a case.';
    $('#clues').classList.toggle('empty', !clues.length);
  }

  function notify(message) {
    $('#toast').textContent = message;
    $('#toast').classList.remove('hidden');
    toastSeconds = 2.2;
  }

  function pulseCaseNotes() {
    const notes = $('#clues');
    const token = ++notesPulseToken;
    window.clearTimeout(notesPulseTimeout);
    notes.style.transition = 'background-color 240ms ease, border-color 240ms ease, box-shadow 240ms ease';
    notes.style.border = '1px solid rgba(188,151,87,0.65)';
    notes.style.borderRadius = '7px';
    notes.style.padding = '8px';
    notes.style.backgroundColor = 'rgba(194,154,87,0.08)';
    notes.style.boxShadow = '0 0 12px rgba(194,154,87,0.12)';

    notesPulseTimeout = window.setTimeout(() => {
      if (token !== notesPulseToken) return;
      notes.style.backgroundColor = 'transparent';
      notes.style.borderColor = 'transparent';
      notes.style.boxShadow = '0 0 0 rgba(194,154,87,0)';
      notesPulseTimeout = window.setTimeout(() => {
        if (token !== notesPulseToken) return;
        notes.style.transition = '';
        notes.style.border = '';
        notes.style.borderRadius = '';
        notes.style.padding = '';
        notesPulseTimeout = 0;
      }, 260);
    }, 850);
  }

  function isBlocked(x, y) {
    return level().obstacles.some(o => {
      const nearX = clamp(x, o.x, o.x + o.w);
      const nearY = clamp(y, o.y, o.y + o.h);
      return Math.hypot(x - nearX, y - nearY) < player.radius + 2;
    });
  }

  function facesTarget(target) {
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const length = Math.hypot(dx, dy) || 1;
    const fx = player.facing === 'right' ? 1 : player.facing === 'left' ? -1 : 0;
    const fy = player.facing === 'down' ? 1 : player.facing === 'up' ? -1 : 0;
    return length < 62 && (dx / length * fx + dy / length * fy) > 0.2;
  }

  function activeInvestigationKind() {
    return level().targets.some((target, i) => target.kind === 'person' && !found[i]) ? 'person' : 'object';
  }

  function beginInvestigation() {
    if (!running) return;
    if (investigation) { notify('Stay focused - investigation in progress.'); return; }
    const activeKind = activeInvestigationKind();
    for (let i = 0; i < level().targets.length; i++) {
      const target = level().targets[i];
      if (!found[i] && facesTarget(target)) {
        if (target.kind !== activeKind) {
          notify(activeKind === 'person' ? 'Question every passenger and crew member before searching objects.' : 'Step 1 complete. Search the objects now.');
          return;
        }
        investigation = { index: i, progress: 0 };
        $('#status').innerHTML = 'Examining <b>' + target.name + '</b>... keep your distance.';
        return;
      }
    }
    notify(activeKind === 'person' ? 'Move close to a passenger or crew member and press SPACE.' : 'Everyone has been questioned. Search for the remaining objects.');
  }

  function completeInvestigation() {
    const target = level().targets[investigation.index];
    found[investigation.index] = true;
    score += target.points;
    clues.push(target);
    investigation = null;
    clueEffect = { x: target.x, y: target.y, points: target.points, startedAt: performance.now() };
    notify('EVIDENCE RECORDED - +' + target.points + ' points');
    $('#status').innerHTML = '<b>Evidence recorded.</b> ' + target.clue;
    updateHud();
    pulseCaseNotes();
    if (found.every(Boolean)) {
      running = false;
      window.setTimeout(() => showModal(levelIndex ? 'won' : 'between'), 650);
      return;
    }
    const peopleRemain = level().targets.some((candidate, i) => candidate.kind === 'person' && !found[i]);
    if (target.kind === 'person' && !peopleRemain) {
      notify('STEP 1 COMPLETE - NOW SEARCH THE OBJECTS');
      $('#status').innerHTML = '<b>Step 1 complete.</b> Everyone has been questioned. Search the objects for evidence.';
    }
  }

  function update(dt) {
    if (!running) return;
    secondsLeft -= dt;
    if (secondsLeft <= 0) { secondsLeft = 0; running = false; updateHud(); showModal('lost'); return; }

    let dx = 0;
    let dy = 0;
    if (keys.ArrowLeft || keys.KeyA) dx--;
    if (keys.ArrowRight || keys.KeyD) dx++;
    if (keys.ArrowUp || keys.KeyW) dy--;
    if (keys.ArrowDown || keys.KeyS) dy++;
    if (dx || dy) {
      const magnitude = Math.hypot(dx, dy);
      dx /= magnitude; dy /= magnitude;
      player.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      player.walk += dt * 11;
      const nextX = clamp(player.x + dx * player.speed * dt, 39, WIDTH - 39);
      const nextY = clamp(player.y + dy * player.speed * dt, 171, HEIGHT - 36);
      if (!isBlocked(nextX, player.y)) player.x = nextX;
      if (!isBlocked(player.x, nextY)) player.y = nextY;
    }

    for (const hazard of hazards) {
      hazard.x += hazard.speed * hazard.dir * dt;
      if (hazard.x > hazard.max || hazard.x < hazard.min) {
        hazard.dir *= -1;
        hazard.x = clamp(hazard.x, hazard.min, hazard.max);
      }
      if (distance(player, hazard) < player.radius + hazard.r) {
        player.x = 400; player.y = 402; secondsLeft = Math.max(0, secondsLeft - 7); investigation = null;
        notify('The service cart bumps you! 7 seconds lost.');
        $('#status').textContent = 'The cart interrupted your search. Watch its route.';
      }
    }

    if (investigation) {
      const target = level().targets[investigation.index];
      if (distance(player, target) > 78) { investigation = null; notify('Investigation interrupted.'); }
      else if ((investigation.progress += dt) >= target.duration) completeInvestigation();
    }
    if (toastSeconds > 0 && (toastSeconds -= dt) <= 0) $('#toast').classList.add('hidden');
    updateHud();
  }

  function roundedRect(x, y, w, h, r, fill, stroke) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  }

  function drawWindowLandscape(x, y, w, h, index, elapsed) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#29455d');
    sky.addColorStop(0.6, '#6b8790');
    sky.addColorStop(1, '#c6a97d');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    ctx.globalAlpha = 0.35;
    const horizonGlow = ctx.createRadialGradient(x + w * 0.68, y + h * 0.76, 2, x + w * 0.68, y + h * 0.76, 58);
    horizonGlow.addColorStop(0, '#f3d18f');
    horizonGlow.addColorStop(1, 'rgba(243,209,143,0)');
    ctx.fillStyle = horizonGlow;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;

    const farShift = (elapsed / 95 + index * 17) % 42;
    ctx.fillStyle = '#4d6670';
    ctx.beginPath();
    ctx.moveTo(x - 50, y + h);
    for (let px = x - 50, step = 0; px <= x + w + 50; px += 42, step++) {
      const peak = y + 35 + ((step * 13 + index * 7) % 25);
      ctx.lineTo(px - farShift, peak);
      ctx.lineTo(px + 21 - farShift, peak + 19);
      ctx.lineTo(px + 42 - farShift, y + h);
    }
    ctx.lineTo(x + w + 60, y + h);
    ctx.closePath();
    ctx.fill();

    const nearShift = (elapsed / 52 + index * 11) % 29;
    ctx.fillStyle = '#29473f';
    ctx.beginPath();
    ctx.moveTo(x - 40, y + h);
    for (let px = x - 40, step = 0; px <= x + w + 35; px += 29, step++) {
      const rise = 10 + ((step * 17 + index * 9) % 23);
      ctx.lineTo(px - nearShift, y + h - rise);
      ctx.lineTo(px + 14 - nearShift, y + h - rise - 8);
      ctx.lineTo(px + 29 - nearShift, y + h);
    }
    ctx.lineTo(x + w + 50, y + h);
    ctx.closePath();
    ctx.fill();

    const treeShift = (elapsed / 27 + index * 7) % 25;
    for (let tree = -2; tree < 9; tree++) {
      const tx = x + tree * 25 - treeShift;
      const base = y + h - 4 - (tree % 3) * 3;
      ctx.fillStyle = '#182f2b';
      ctx.fillRect(tx + 8, base - 13, 4, 16);
      ctx.beginPath();
      ctx.moveTo(tx + 10, base - 39);
      ctx.lineTo(tx, base - 14);
      ctx.lineTo(tx + 20, base - 14);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx + 10, base - 29);
      ctx.lineTo(tx + 2, base - 7);
      ctx.lineTo(tx + 18, base - 7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCarriage() {
    const elapsed = performance.now();
    const wall = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    wall.addColorStop(0, '#3d281c');
    wall.addColorStop(0.43, '#654329');
    wall.addColorStop(1, '#2d211a');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = '#111a26';
    ctx.fillRect(0, 0, WIDTH, 18);
    ctx.fillStyle = '#714a2c';
    ctx.fillRect(0, 18, WIDTH, 11);
    ctx.fillStyle = '#d0a25d';
    ctx.fillRect(0, 27, WIDTH, 3);

    for (let i = 0; i < 4; i++) {
      const x = 27 + i * 190;
      const y = 35;
      const w = 160;
      const h = 93;
      roundedRect(x - 7, y - 10, w + 14, h + 22, 4, '#55351f', '#d1a35e');
      drawWindowLandscape(x, y, w, h, i, elapsed);

      ctx.fillStyle = '#67252a';
      ctx.fillRect(x - 2, y - 1, 12, h - 2);
      ctx.fillRect(x + w - 10, y - 1, 12, h - 2);
      ctx.fillStyle = '#a34737';
      ctx.fillRect(x + 2, y + 3, 4, h - 12);
      ctx.fillRect(x + w - 5, y + 3, 4, h - 12);
      ctx.fillStyle = '#8a633b';
      ctx.fillRect(x - 9, y + h + 4, w + 18, 8);
      ctx.fillStyle = '#d3aa66';
      ctx.fillRect(x - 9, y + h + 4, w + 18, 2);
      ctx.fillStyle = '#3e2b20';
      ctx.fillRect(x + w / 2 - 3, y - 5, 6, h + 15);
    }

    ctx.fillStyle = '#4a2e1e';
    ctx.fillRect(0, 149, WIDTH, 81);
    for (let x = 0; x < WIDTH; x += 100) {
      ctx.fillStyle = x % 200 === 0 ? '#57351f' : '#603d25';
      ctx.fillRect(x + 3, 153, 94, 72);
      ctx.fillStyle = 'rgba(224,177,105,0.16)';
      ctx.fillRect(x + 7, 158, 2, 62);
      ctx.strokeStyle = 'rgba(18,14,12,0.48)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 3, 153, 94, 72);
    }
    ctx.fillStyle = '#a07443';
    ctx.fillRect(0, 228, WIDTH, 7);
    ctx.fillStyle = '#dfb86d';
    ctx.fillRect(0, 228, WIDTH, 2);

    for (const x of [205, 400, 595]) {
      const glow = ctx.createRadialGradient(x, 181, 2, x, 181, 56);
      glow.addColorStop(0, 'rgba(255,201,108,0.27)');
      glow.addColorStop(1, 'rgba(255,201,108,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 58, 125, 116, 100);
      roundedRect(x - 12, 164, 24, 34, 3, '#77522d', '#c79650');
      ctx.fillStyle = '#edc578';
      ctx.fillRect(x - 7, 168, 14, 20);
      ctx.fillStyle = '#fff0bd';
      ctx.fillRect(x - 4, 170, 8, 12);
      ctx.fillStyle = '#51341e';
      ctx.fillRect(x - 15, 195, 30, 4);
    }

    const floor = ctx.createLinearGradient(0, 235, 0, HEIGHT);
    floor.addColorStop(0, '#80552f');
    floor.addColorStop(1, '#39251b');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 235, WIDTH, HEIGHT - 235);
    ctx.fillStyle = 'rgba(34,20,15,0.26)';
    for (let y = 255; y < HEIGHT; y += 44) ctx.fillRect(0, y, WIDTH, 2);
    for (let x = -80; x < WIDTH; x += 112) {
      ctx.fillStyle = 'rgba(35,21,16,0.3)';
      ctx.fillRect(x + ((Math.floor((x + 80) / 112) % 2) * 48), 235, 2, HEIGHT - 235);
    }

    roundedRect(57, 251, 686, 214, 5, '#501b24', '#d1a35e');
    ctx.strokeStyle = '#a77743';
    ctx.lineWidth = 2;
    ctx.strokeRect(67, 261, 666, 194);
    ctx.strokeStyle = 'rgba(221,178,105,0.32)';
    ctx.lineWidth = 1;
    for (let x = 86; x < 724; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 268);
      ctx.lineTo(x + 8, 276);
      ctx.lineTo(x, 284);
      ctx.lineTo(x - 8, 276);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, 432);
      ctx.lineTo(x + 8, 440);
      ctx.lineTo(x, 448);
      ctx.lineTo(x - 8, 440);
      ctx.closePath();
      ctx.stroke();
    }

    for (const x of [18, WIDTH - 37]) {
      roundedRect(x, 258, 21, 179, 3, '#182735', '#b08953');
      ctx.fillStyle = '#263c4a';
      ctx.fillRect(x + 4, 266, 13, 151);
      ctx.fillStyle = '#a97d46';
      ctx.fillRect(x + 6, 324, 9, 4);
      ctx.fillStyle = '#d9b46d';
      ctx.fillRect(x + 14, 328, 3, 8);
    }
  }

  function drawSeat(o) {
    if (o.luggage) {
      ctx.fillStyle = 'rgba(12,8,6,0.45)';
      ctx.fillRect(o.x - 2, o.y + o.h - 1, o.w + 5, 7);
      ctx.fillStyle = '#4a2d1f';
      ctx.fillRect(o.x, o.y + 5, o.w, o.h - 5);
      ctx.fillStyle = '#b1854d';
      ctx.fillRect(o.x + 2, o.y + 5, o.w - 4, 3);
      ctx.fillStyle = '#684029';
      ctx.fillRect(o.x + 4, o.y + 10, o.w - 8, o.h - 14);
      ctx.fillStyle = '#d0aa69';
      ctx.fillRect(o.x + o.w / 2 - 2, o.y + 9, 4, o.h - 14);
      ctx.fillRect(o.x + o.w / 2 - 5, o.y + 12, 10, 3);
      ctx.strokeStyle = '#d0aa69';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x + o.w / 2 - 6, o.y + 7);
      ctx.quadraticCurveTo(o.x + o.w / 2 - 6, o.y - 2, o.x + o.w / 2 + 6, o.y + 7);
      ctx.stroke();
      return;
    }

    ctx.fillStyle = 'rgba(15,10,7,0.52)';
    ctx.fillRect(o.x - 6, o.y + 12, o.w + 12, o.h + 5);
    ctx.fillStyle = '#55341f';
    ctx.fillRect(o.x - 5, o.y + 7, o.w + 10, o.h + 2);
    ctx.fillStyle = '#a77742';
    ctx.fillRect(o.x - 5, o.y + 7, o.w + 10, 4);
    ctx.fillStyle = '#184532';
    ctx.fillRect(o.x, o.y, o.w, o.h - 3);
    ctx.fillStyle = '#2d6848';
    ctx.fillRect(o.x + 6, o.y + 5, o.w - 12, 7);
    ctx.fillStyle = '#3b7850';
    ctx.fillRect(o.x + 9, o.y + 8, o.w - 18, 3);
    ctx.fillStyle = '#a87a43';
    ctx.fillRect(o.x + 4, o.y + o.h - 7, o.w - 8, 3);
    ctx.fillStyle = '#d5ac64';
    ctx.fillRect(o.x + 2, o.y, 3, o.h - 3);
    ctx.fillRect(o.x + o.w - 5, o.y, 3, o.h - 3);
    ctx.fillStyle = '#39251a';
    ctx.fillRect(o.x + 9, o.y + o.h, 5, 8);
    ctx.fillRect(o.x + o.w - 14, o.y + o.h, 5, 8);
  }

  function drawPerson(x, y, role) {
    const coats = {
      conductor: '#293a3b', porter: '#53382b', passenger: '#5a4c55',
      traveler: '#4a5961', musician: '#5c4936', professor: '#58606a',
      widow: '#553e48', culprit: '#38495b', waiter: '#3e5443'
    };
    const passengerRoles = ['passenger', 'traveler', 'musician', 'professor', 'widow', 'culprit'];
    const isPassenger = passengerRoles.includes(role);
    ctx.fillStyle = '#100d0b77'; ctx.beginPath(); ctx.ellipse(x, y + 19, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = coats[role] || coats.conductor; ctx.beginPath(); ctx.roundRect(x - 11, y - 1, 22, 27, 5); ctx.fill();
    ctx.fillStyle = '#ddc7a4'; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x, y + 9); ctx.lineTo(x + 4, y); ctx.fill();
    ctx.fillStyle = '#d5ae85'; ctx.beginPath(); ctx.ellipse(x, y - 11, 9, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isPassenger ? '#4a3934' : '#35271e';
    ctx.beginPath(); ctx.arc(x, y - 15, 9, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 9, y - 15, 18, 4);
    if (isPassenger) {
      const accent = role === 'culprit' ? '#607b9d' : role === 'musician' ? '#a76555' : role === 'widow' ? '#9a625d' : '#a67f55';
      ctx.fillStyle = accent; ctx.fillRect(x - 8, y + 2, 16, 4);
      if (role === 'culprit') ctx.fillRect(x + 4, y + 3, 4, 12);
      ctx.fillStyle = '#d2b77c'; ctx.fillRect(x - 2, y + 8, 4, 4);
    } else {
      ctx.fillStyle = role === 'waiter' ? '#d9d0b7' : '#d0ae67'; ctx.fillRect(x - 9, y - 20, 18, 3);
      ctx.fillStyle = role === 'waiter' ? '#d9d0b7' : '#c8a85f'; ctx.fillRect(x - 2, y + 7, 4, 4);
    }
    if (role === 'waiter') {
      ctx.fillStyle = '#e1d7c2'; ctx.fillRect(x - 5, y + 3, 10, 13);
      ctx.fillStyle = '#806044'; ctx.fillRect(x - 1, y + 4, 2, 10);
    }
  }

  function drawTarget(target, index) {
    const selected = facesTarget(target) && !found[index];
    const active = investigation && investigation.index === index;
    if (selected || active) {
      ctx.strokeStyle = '#efd08c'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath();
      ctx.arc(target.x, target.y, 30 + Math.sin(performance.now() / 180) * 2, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    if (target.kind === 'person' || target.id === 'conductor' || target.id === 'porter' || target.id === 'passenger' || target.id === 'waiter') {
      drawPerson(target.x, target.y, target.appearance || target.id);
    } else if (target.id === 'case') {
      drawSeat({ x: target.x - 22, y: target.y - 20, w: 44, h: 38, luggage: true });
    } else if (target.id === 'ticket') {
      ctx.save();
      ctx.translate(target.x, target.y);
      ctx.rotate(-0.12);
      roundedRect(-17, -11, 34, 22, 3, '#d8c394', '#f4e6c4');
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = '#9c7547';
      ctx.strokeRect(-13, -7, 26, 14);
      ctx.setLineDash([]);
      ctx.fillStyle = '#755736';
      ctx.font = '700 6px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('YORK', 0, -1);
      ctx.fillText('14', 0, 6);
      ctx.restore();
    } else if (target.id === 'key') {
      ctx.save();
      ctx.translate(target.x, target.y);
      ctx.rotate(-0.18);
      ctx.strokeStyle = '#d2ae68';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-8, 0, 7, 0, Math.PI * 2);
      ctx.moveTo(-1, 0);
      ctx.lineTo(18, 0);
      ctx.moveTo(10, 0); 
      ctx.lineTo(10, 6);
      ctx.moveTo(16, 0);
      ctx.lineTo(16, 5);
      ctx.stroke();
      ctx.fillStyle = '#e2c37f';
      ctx.font = '700 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('14', 24, 3);
      ctx.restore();
    } else if (target.id === 'scarf') {
      ctx.strokeStyle = '#607b9d'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(target.x - 12, target.y - 7); ctx.quadraticCurveTo(target.x + 12, target.y - 20, target.x + 10, target.y + 7); ctx.stroke();
      ctx.fillStyle = '#d8c9a8'; ctx.beginPath(); ctx.arc(target.x + 10, target.y + 8, 4, 0, Math.PI * 2); ctx.fill();
    }
    if (selected && !active) {
      roundedRect(target.x - 51, target.y - 57, 102, 18, 4, '#211c15', '#9e8052');
      ctx.fillStyle = '#f0d49c'; ctx.font = '9px monospace'; ctx.textAlign = 'center'; ctx.fillText('SPACE - INSPECT', target.x, target.y - 44);
    }
    if (active) {
      roundedRect(target.x - 33, target.y - 52, 66, 8, 4, '#211d17', '#aa8a5a');
      roundedRect(target.x - 31, target.y - 50, 62 * investigation.progress / target.duration, 4, 2, '#e9bd72');
      ctx.fillStyle = '#f5e7c9'; ctx.font = '10px monospace'; ctx.textAlign = 'center'; ctx.fillText('INVESTIGATING', target.x, target.y - 59);
    }
  }

  function drawPlayer() {
    const x = player.x;
    const y = player.y + Math.sin(player.walk) * 2;
    ctx.fillStyle = '#100d0b88'; ctx.beginPath(); ctx.ellipse(x, y + 18, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#283842'; ctx.beginPath(); ctx.roundRect(x - 10, y - 1, 20, 23, 5); ctx.fill();
    ctx.fillStyle = '#c5a36a'; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x, y + 8); ctx.lineTo(x + 3, y); ctx.fill();
    ctx.fillStyle = '#d4aa7e'; ctx.beginPath(); ctx.arc(x, y - 10, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#30261d'; ctx.beginPath(); ctx.arc(x, y - 13, 9, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 8, y - 13, 16, 3);
  }

  function drawClueEffect() {
    if (!clueEffect) return;

    const elapsed = performance.now() - clueEffect.startedAt;
    const duration = 1900;
    if (elapsed >= duration) {
      clueEffect = null;
      return;
    }

    const progress = elapsed / duration;
    const fade = 1 - progress;
    const x = clueEffect.x;
    const y = clueEffect.y;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 72);
    glow.addColorStop(0, 'rgba(255,224,145,' + (0.22 * fade) + ')');
    glow.addColorStop(0.45, 'rgba(231,170,68,' + (0.12 * fade) + ')');
    glow.addColorStop(1, 'rgba(231,170,68,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 74, y - 74, 148, 148);

    ctx.beginPath();
    ctx.arc(x, y, 20 + progress * 32, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(238,202,133,' + (0.65 * fade) + ')';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const sparkAngles = [-2.4, -0.5, 0.9, 2.7];
    sparkAngles.forEach((angle, index) => {
      const drift = elapsed / 1000;
      const radius = 20 + drift * 9;
      const sparkX = x + Math.cos(angle) * radius;
      const sparkY = y + Math.sin(angle) * radius - drift * 7;
      const size = index % 2 ? 2 : 2.6;
      ctx.globalAlpha = fade * (0.7 + 0.15 * Math.sin(elapsed / 110 + index));
      ctx.fillStyle = '#f1d99f';
      ctx.beginPath();
      ctx.moveTo(sparkX, sparkY - size);
      ctx.lineTo(sparkX + size * 0.35, sparkY - size * 0.35);
      ctx.lineTo(sparkX + size, sparkY);
      ctx.lineTo(sparkX + size * 0.35, sparkY + size * 0.35);
      ctx.lineTo(sparkX, sparkY + size);
      ctx.lineTo(sparkX - size * 0.35, sparkY + size * 0.35);
      ctx.lineTo(sparkX - size, sparkY);
      ctx.lineTo(sparkX - size * 0.35, sparkY - size * 0.35);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    const labelFade = clamp(1 - elapsed / 1250, 0, 1);
    if (labelFade > 0) {
      ctx.save();
      ctx.globalAlpha = labelFade;
      const floatY = Math.sin(elapsed / 175) * 2;
      roundedRect(x - 68, y - 79 - floatY, 136, 36, 7, 'rgba(25,19,13,0.92)', 'rgba(238,194,112,0.82)');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e6c784';
      ctx.font = '700 9px Arial';
      ctx.fillText('CLUE FOUND', x, y - 64 - floatY);
      ctx.fillStyle = '#fff3d7';
      ctx.font = '700 12px Arial';
      ctx.fillText('+' + clueEffect.points + ' POINTS', x, y - 49 - floatY);
      ctx.restore();
    }
  }

  function draw() {
    drawCarriage();
    for (const obstacle of level().obstacles) drawSeat(obstacle);
    level().targets.forEach((target, i) => { if (!found[i]) drawTarget(target, i); });
    for (const hazard of hazards) {
      ctx.fillStyle = '#100d0b77'; ctx.beginPath(); ctx.ellipse(hazard.x, hazard.y + 11, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
      roundedRect(hazard.x - 17, hazard.y - 9, 34, 21, 4, '#806044', '#c49b60');
      roundedRect(hazard.x - 11, hazard.y - 15, 22, 10, 3, '#453626', '#9e8052');
      ctx.fillStyle = '#dec28b'; ctx.font = '12px serif'; ctx.textAlign = 'center'; ctx.fillText('*', hazard.x, hazard.y + 5);
    }
    drawPlayer();
    drawClueEffect();
    if (levelIndex === 1) { ctx.fillStyle = '#b5a180'; ctx.font = '9px monospace'; ctx.textAlign = 'center'; ctx.fillText('SLEEPER CAR - PRIVATE COMPARTMENTS', 400, 455); }
  }

  function frame(timestamp) {
    const dt = Math.min(0.035, (timestamp - lastFrame) / 1000 || 0);
    lastFrame = timestamp;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  window.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
    keys[event.code] = true;
    if (event.code === 'Space' && !event.repeat) beginInvestigation();
  });
  window.addEventListener('keyup', event => { keys[event.code] = false; });
  window.addEventListener('blur', () => { keys = Object.create(null); });
  $('#restart').addEventListener('click', newGame);

  setupLevel();
  requestAnimationFrame(timestamp => { lastFrame = timestamp; requestAnimationFrame(frame); });
})();
