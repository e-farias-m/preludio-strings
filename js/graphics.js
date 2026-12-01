// graphics.js
// Generates all visual elements as inline SVG strings — no image assets.
// Three families: staff notation, fingering diagrams, and the home-screen
// instrument icon set (a small custom line-icon system).

const Graphics = (() => {

  const HALF = 8;           // px per diatonic staff step
  const STAFF_SPACE = 2 * HALF; // px between two adjacent staff lines
  const STAFF_BOTTOM_Y = 140; // y of pos0 (E4, bottom line)
  const STAFF_LEFT_X = 30;
  const STAFF_RIGHT_X = 105;

  // Diagram palette — resolved from CSS custom properties so the same markup
  // renders as bright ink on dark panels and dark ink on white "paper".
  const INK = 'var(--dg-ink)';              // staff lines, clef, strong outlines
  const INK_DIM = 'var(--dg-ink-dim)';      // decorative joints, connectors, labels
  const HOUSING = 'var(--dg-housing)';      // instrument body / tube / casing fill
  const HOUSING_EDGE = 'var(--dg-housing-edge)';
  const OPEN = 'var(--dg-open)';            // open hole / vent interior

  // Key signature positions: staff steps of the letters as they land on the
  // staff for each sharp/flat, ordered F C G D A E B (sharps) or
  // B E A D G C F (flats).
  const KEY_SHARP_POS = [8, 5, 9, 6, 3, 7, 4];  // F C G D A E B
  const KEY_FLAT_POS = [4, 7, 3, 6, 2, 5, 1];   // B E A D G C F
  const KEY_X = 56;                            // left edge reserved for key sig + time sig

  function yForPos(pos) { return STAFF_BOTTOM_Y - pos * HALF; }

  // Ledger lines are drawn for the line positions between the staff and the
  // notehead, never past it: a note in a space hangs off the last line above
  // it (G3 needs C4 and A3, not an extra line at F3 under the head).
  function ledgerPositions(pos) {
    const out = [];
    if (pos > 8) {
      const maxL = (pos % 2 === 0) ? pos : pos - 1;
      for (let p = 10; p <= maxL; p += 2) out.push(p);
    } else if (pos < -1) {
      const minL = (pos % 2 === 0) ? pos : pos + 1;
      for (let p = -2; p >= minL; p -= 2) out.push(p);
    }
    return out;
  }

  // ── CLEF GLYPHS ──────────────────────────────────────────────────────────
  // Every clef has a "reference line" that must land on one specific staff
  // position: the treble clef's spiral sits on the G line, the bass clef's two
  // dots straddle the F line, and the alto clef's arrow heads point at the
  // middle line (that is what makes it an alto clef).
  //
  // The shapes are Bravura's outlines, embedded as paths (see fonts/OFL.txt)
  // instead of drawn from a system font. That keeps them identical on macOS,
  // Windows, Linux and Android — no glyph fallback, no font-specific metrics,
  // and the clef cannot shift when a fallback font is picked. Coordinates are
  // font units (250 per staff space) with the origin on the clef's reference
  // line, which is exactly where the staff line must pass.
  const CLEF_UNITS_PER_SPACE = 250;
  const CLEF_GLYPH = {
    treble: {
      refPos: 2,
      xMin: 0, xMax: 671, top: 1098, bottom: -658,
      path: 
      'M376 415C374 427 376 428 382 434C398 449 419 470 438 491C522 583 572 702 572 815C572 902 548 988 507 1048 '
      + 'C492 1070 466 1098 455 1098C441 1098 410 1072 390 1050C316 968 292 843 292 739C292 681 299 616 306 575 '
      + 'C308 563 309 561 297 551C233 498 164 437 112 373C43 287 0 194 0 87C0 -87 119 -252 364 -252 '
      + 'C387 -252 413 -250 433 -246C444 -244 446 -243 448 -255C460 -322 475 -409 475 -456C475 -604 375 -622 316 -622 '
      + 'C262 -622 236 -606 236 -593C236 -586 245 -583 268 -576C299 -567 335 -540 335 -482C335 -427 300 -380 239 -380 '
      + 'C172 -380 132 -433 132 -495C132 -560 171 -658 322 -658C389 -658 519 -628 519 -458C519 -401 501 -306 490 -244 '
      + 'C488 -232 489 -233 503 -227C604 -187 671 -102 671 11C671 139 577 252 430 252C404 252 404 252 401 270ZM470 943 '
      + 'C503 943 530 916 530 861C530 792 497 728 419 650C403 634 379 611 356 591C349 585 345 586 343 599 '
      + 'C339 625 337 659 337 691C337 847 409 943 470 943ZM361 262C364 243 364 244 346 238C258 208 201 129 201 44 '
      + 'C201 -46 248 -110 316 -133C324 -136 336 -139 343 -139C351 -139 355 -134 355 -128C355 -121 347 -118 340 -115 '
      + 'C298 -97 268 -54 268 -8C268 49 307 92 368 109C384 113 386 112 388 101L438 -197C440 -208 439 -208 424 -211 '
      + 'C408 -214 388 -216 368 -216C193 -216 80 -119 80 20C80 79 90 158 173 252C233 319 279 356 326 394 '
      + 'C336 402 338 401 340 390ZM430 103C428 115 429 118 441 117C522 110 589 42 589 -46C589 -109 551 -160 495 -188 '
      + 'C483 -194 481 -194 479 -182Z',
    },
    alto: {
      refPos: 4,
      xMin: 0, xMax: 699, top: 506, bottom: -506,
      path: 
      'M230 482C230 496 223 503 209 503H208C194 503 187 496 187 482V-482C187 -496 194 -503 208 -503H209 '
      + 'C223 -503 230 -496 230 -482V-44C230 -36 235 -37 239 -38C265 -45 307 -71 328 -184C331 -200 337 -209 347 -209 '
      + 'C358 -209 363 -199 368 -182C381 -138 404 -89 475 -89C540 -89 558 -153 558 -284C558 -415 535 -474 452 -474 '
      + 'C430 -474 410 -471 394 -466C377 -461 367 -454 367 -447C367 -442 383 -436 394 -432C414 -425 434 -405 434 -367 '
      + 'C434 -323 405 -298 366 -298C323 -298 289 -327 289 -380C289 -443 344 -506 463 -506C627 -506 699 -391 699 -287 '
      + 'C699 -149 623 -53 490 -53C461 -53 442 -58 429 -62C424 -64 418 -65 413 -65C409 -65 404 -64 400 -61 '
      + 'C386 -52 364 -20 364 0C364 20 386 52 400 61C404 64 409 65 413 65C418 65 424 64 429 62C442 58 461 53 490 53 '
      + 'C623 53 699 149 699 287C699 391 627 506 463 506C344 506 289 443 289 380C289 327 323 298 366 298 '
      + 'C405 298 434 323 434 367C434 405 414 425 394 432C383 436 367 442 367 447C367 454 377 461 394 466 '
      + 'C410 471 430 474 452 474C535 474 558 415 558 284C558 153 540 89 475 89C404 89 381 138 368 182 '
      + 'C363 199 358 209 347 209C337 209 331 200 328 184C307 71 265 45 239 38C235 37 230 36 230 44ZM21 503 '
      + 'C7 503 0 496 0 482V-482C0 -496 7 -503 21 -503H107C121 -503 128 -496 128 -482V482C128 496 121 503 107 503Z',
    },
    bass: {
      refPos: 6,
      xMin: -5, xMax: 684, top: 262, bottom: -635,
      path: 
      'M252 262C78 262 0 135 0 39C0 -41 42 -110 123 -110C186 -110 229 -66 229 -4C229 60 182 100 133 100 '
      + 'C106 100 96 93 83 93C70 93 67 101 67 111C67 151 127 224 229 224C335 224 381 120 381 -37 '
      + 'C381 -140 359 -260 297 -356C237 -449 134 -534 10 -605C1 -610 -5 -615 -5 -623C-5 -629 -1 -635 8 -635 '
      + 'C13 -635 19 -633 25 -630C158 -565 286 -489 392 -375C479 -281 531 -159 531 -28C531 146 425 262 252 262ZM629 180 '
      + 'C598 180 574 156 574 125C574 94 598 70 629 70C660 70 684 94 684 125C684 156 660 180 629 180ZM630 -71 '
      + 'C599 -71 576 -94 576 -125C576 -156 599 -179 630 -179C661 -179 684 -156 684 -125C684 -94 661 -71 630 -71Z',
    },
  };

  // Height in staff spaces, used by the tests and the layout comments.
  const CLEF_SPACES = {};
  Object.keys(CLEF_GLYPH).forEach(clef => {
    const g = CLEF_GLYPH[clef];
    CLEF_SPACES[clef] = (g.top - g.bottom) / CLEF_UNITS_PER_SPACE;
  });

  // `yRef` is the y of the clef's reference line on the staff. The path's
  // origin sits on that line, so the transform places it directly.
  function clefText(clef, { x, yRef, space = STAFF_SPACE, color = INK }) {
    const g = CLEF_GLYPH[clef] || CLEF_GLYPH.treble;
    const s = space / CLEF_UNITS_PER_SPACE;
    return `<path class="clef clef-${clef}" d="${g.path}"`
      + ` transform="translate(${x.toFixed(2)} ${yRef.toFixed(2)}) scale(${s.toFixed(5)} ${(-s).toFixed(5)})"`
      + ` fill="${color}"/>`;
  }

  // Draw a clef with its left ink edge at `left`, so the horizontal placement
  // is the same for every glyph regardless of its side bearing.
  function clefAt(clef, left, space, yRef, color) {
    const g = CLEF_GLYPH[clef] || CLEF_GLYPH.treble;
    const s = space / CLEF_UNITS_PER_SPACE;
    return clefText(clef, { x: left - g.xMin * s, yRef, space, color });
  }

  // Width of a clef's ink in staff spaces.
  function clefWidth(clef) {
    const g = CLEF_GLYPH[clef] || CLEF_GLYPH.treble;
    return (g.xMax - g.xMin) / CLEF_UNITS_PER_SPACE;
  }

  // Where each clef's ink starts. The notehead sits to the right of the clef,
  // so the widest clef still clears it.
  const CLEF_STAFF_LEFT = { treble: 20, alto: 20, bass: 20 };
  const CLEF_MELODY_LEFT = { treble: 18, alto: 18, bass: 18 };
  // Song clefs are drawn at 0.8 of the staff spacing: a treble clef is about 7
  // staff spaces tall, so this reaches roughly 1.4 staff heights.
  const CLEF_MELODY_SCALE = 0.8;

  // ── STAFF NOTATION ──────────────────────────────────────────────────────
  function staffSVG({ pos, accidental = null, clef = 'treble', accentColor = 'var(--accent-warm)', width = 130, showClef = true }) {
    // Nudged right of centre so the clef on the left has room.
    const noteX = (STAFF_LEFT_X + STAFF_RIGHT_X) / 2 + 13;
    const noteY = yForPos(pos);
    const stemUp = pos <= 4;
    const lineColor = INK;
    const renderH = width * (220 / 130);

    let svg = `<svg viewBox="0 0 130 220" width="${width}" height="${renderH}" xmlns="http://www.w3.org/2000/svg">`;

    // Staff lines
    for (let i = 0; i <= 8; i += 2) {
      const y = yForPos(i);
      svg += `<line x1="${STAFF_LEFT_X}" y1="${y}" x2="${STAFF_RIGHT_X}" y2="${y}" stroke="${lineColor}" stroke-width="1.5"/>`;
    }

    // Clef glyph — positioned from the clef's own reference line so the
    // treble, alto and bass clefs all sit on the right staff line. Song
    // screens show a full score with its own clef, so omit it here.
    if (showClef) {
      const clefName = CLEF_GLYPH[clef] ? clef : 'treble';
      const cmet = CLEF_GLYPH[clefName];
      svg += clefAt(clefName, CLEF_STAFF_LEFT[clefName],
        STAFF_SPACE, yForPos(cmet.refPos), lineColor);
    }

    // Ledger lines
    ledgerPositions(pos).forEach(p => {
      const y = yForPos(p);
      svg += `<line x1="${noteX - 12}" y1="${y}" x2="${noteX + 12}" y2="${y}" stroke="${lineColor}" stroke-width="1.5"/>`;
    });

    // Accidental
    if (accidental) {
      svg += `<text x="${noteX - 24}" y="${noteY + 6}" font-size="22" fill="${accentColor}" font-family="Georgia, serif">${accidental}</text>`;
    }

    // Notehead (filled ellipse, slightly tilted). A dark ring separates it from
    // the bright staff lines so the pitch still reads at thumbnail sizes.
    svg += `<ellipse cx="${noteX}" cy="${noteY}" rx="7.5" ry="5.5" fill="${accentColor}" stroke="${OPEN}" stroke-width="1.5" transform="rotate(-18 ${noteX} ${noteY})"/>`;

    // Stem
    if (stemUp) {
      svg += `<line x1="${noteX + 7}" y1="${noteY}" x2="${noteX + 7}" y2="${noteY - 56}" stroke="${accentColor}" stroke-width="2"/>`;
    } else {
      svg += `<line x1="${noteX - 7}" y1="${noteY}" x2="${noteX - 7}" y2="${noteY + 56}" stroke="${accentColor}" stroke-width="2"/>`;
    }

    svg += `</svg>`;
    return svg;
  }

  // ── MELODY STAFF (a whole tune on one or more systems) ──────────────────
  // `notes` is a list of { pos, accidental, duration } where duration is in
  // beats (1 = quarter, 2 = half, 4 = whole; anything past a whole note is
  // drawn as a whole). The note value is engraved — halves and wholes get an
  // open (hollow) notehead, wholes drop the stem — so the written rhythm
  // matches what the tune actually plays.
  //
  // The tune is laid out in common time (4/4): bar lines fall every four beats
  // and a "4/4" signature is drawn after the clef. When the melody's total is
  // not a whole number of bars, the opening beats are treated as an anacrusis
  // (pickup), so bar lines straddle no note and the final bar is complete.
  //
  // The note at `highlightIndex` is drawn in the accent colour with a soft halo
  // so the tune reads like sheet music with the student's current note called
  // out; the rest stay in ink.
  // Units are SMuFL font units: 250 per staff space.
  const REST_GLYPH = {
    quarter: { x_min: 1, x_max: 270, d: 'M112 -55 C174 -141 135 -84 156 -111 C183 -161 177 -147 183 -158 C181 -167 183 -163 183 -166 C166 -174 179 -173 173 -174 C143 -170 160 -174 148 -171 C137 -170 141 -170 138 -170 L125 -166 C1 -304 50 -166 1 -233 C168 -527 1 -376 63 -446 C206 -540 180 -536 194 -540 C228 -531 216 -540 226 -537 C230 -521 229 -527 230 -524 C207 -487 230 -508 219 -497 C170 -435 189 -487 173 -448 C164 -397 166 -423 164 -410 C255 -292 164 -338 194 -292 C369 -317 297 -292 344 -308 L370 -318 C382 -320 376 -320 379 -320 C389 -314 386 -320 389 -318 C336 -232 389 -297 351 -249 C236 -32 281 -166 236 -112 C236 -27 236 -30 236 -29 L238 -17 C238 -13 238 -16 238 -14 C333 199 243 71 295 140 C338 220 337 206 338 213 C333 248 338 235 333 248 C95 526 333 248 120 501 C69 537 88 533 78 537 C40 507 55 537 40 527 C46 484 40 500 42 492 C134 291 52 468 134 395 C48 108 134 238 112 176 C27 66 33 94 27 78 C42 32 27 46 42 32 Z' },
    eighth: { x_min: 0, x_max: 247, d: 'M193 154 C96 251 193 207 150 251 C0 154 43 251 0 207 C39 81 0 124 17 98 C117 56 62 65 89 56 C173 66 137 56 157 60 C225 88 193 72 206 78 C232 89 228 89 230 89 C239 76 238 89 239 84 C238 60 239 72 239 66 C104 -343 233 39 130 -248 C145 -361 104 -360 137 -361 C196 -347 161 -361 181 -359 C341 161 200 -344 341 161 C356 217 347 187 354 210 C338 240 356 232 341 239 C323 235 336 240 331 240 C193 140 312 226 240 140 Z' },
    half: { x_min: 0, x_max: 282, d: 'M406 35 L406 167 C369 204 406 189 389 204 L37 204 C0 167 16 204 0 189 L0 35 C37 -3 0 14 16 -3 L369 -3 C406 35 389 -3 406 14 Z' },
    whole: { x_min: 0, x_max: 282, d: 'M406 -157 L406 -24 C369 13 406 -3 389 13 L37 13 C0 -24 16 13 0 -3 L0 -157 C37 -194 0 -177 16 -194 L369 -194 C406 -157 389 -194 406 -177 Z' },
  };

  // `ref` is the staff position the glyph origin sits on: the middle line for
  // quarter, eighth and half rests, and the fourth line for a whole rest.
  function restSVG(x, y, dur, color, staffSpace = STAFF_SPACE) {
    const kind = dur >= 4 ? 'whole' : dur >= 2 ? 'half' : dur >= 1 ? 'quarter' : 'eighth';
    const glyph = REST_GLYPH[kind];
    const ref = kind === 'whole' ? 6 : 4;
    const s = (staffSpace / 250) * 0.8;
    const tx = x - ((glyph.x_min + glyph.x_max) / 2) * s;
    return `<path class="rest rest-${kind}" d="${glyph.d}" fill="${color}" transform="translate(${tx.toFixed(2)} ${y(ref).toFixed(2)}) scale(${s.toFixed(5)} ${(-s).toFixed(5)})"/>`;
  }

  function melodySVG({ notes = [], highlightIndex = -1, clef = 'treble', accentColor = 'var(--accent-warm)', width = 320, barsPerSystem = 4, beatsPerBar = 4, timeSig = null, keySig = 0, bpm = null, pickup = 0, gaps = [], repeatStart = false, repeatEnd = false, dynamics = [], articulations = [], slurs = [] }) {
    if (!notes.length) return '';
    const MH = 6.5;
    const MS = MH * 2;
    const VB_W = 360;
    const SYSTEM_H = 90;
    const TOP_LINE_Y = 31;
    const LEFT_X = 16;
    const RIGHT_X = VB_W - 12;
    const KEY_X = 54;
    const PAD = 3;
    const MIN_SPACE = 13;   // closest centre-to-centre distance between noteheads
    const HEAD_RX = 6.6;
    const HEAD_RY = 4.2;
    const bpb = timeSig ? timeSig.num * 4 / timeSig.den : beatsPerBar;
    const sigNum = timeSig ? timeSig.num : beatsPerBar;
    const sigDen = timeSig ? timeSig.den : 4;
    const keyCount = Math.min(Math.abs(keySig) || 0, 7);
    const keyStep = 6.5;
    const sysStartX = KEY_X + keyCount * keyStep + 24;
    const avail = RIGHT_X - sysStartX;
    const gapArr = Array.isArray(gaps) ? gaps : [];
    const positiveGap = g => (typeof gapArr[g] === 'number' && gapArr[g] > 0 ? gapArr[g] : 0);
    const durOf = n => (typeof n.duration === 'number' && n.duration > 0 ? n.duration : 1);

    const events = [];
    let beat = pickup;
    notes.forEach((n, g) => {
      const gap = positiveGap(g);
      if (gap) { events.push({ rest: true, dur: gap, start: beat }); beat += gap; }
      events.push({ rest: false, note: n, index: g, dur: durOf(n), start: beat });
      beat += durOf(n);
    });
    const tail = positiveGap(notes.length);
    if (tail) { events.push({ rest: true, dur: tail, start: beat }); beat += tail; }

    const nBars = Math.max(1, Math.ceil(beat / bpb - 1e-9));
    const barEvents = Array.from({ length: nBars }, () => []);
    events.forEach(e => {
      const bi = Math.min(nBars - 1, Math.floor(e.start / bpb + 1e-9));
      barEvents[bi].push(e);
    });

    // Event weights set the spacing: a quarter gets more room than an eighth,
    // and the bar must be wide enough that the tightest noteheads keep MIN_SPACE.
    // Bars per system shrink when the tune is dense, so the notes never collide.
    const weight = e => 1 + e.dur;
    const denomOf = evs => Math.max(evs.reduce((s, e) => s + weight(e), 0), bpb * 2);
    const barNeed = evs => {
      if (!evs.length) return 0;
      const minW = Math.min(...evs.map(weight));
      return MIN_SPACE * denomOf(evs) / minW + 2 * PAD;
    };
    const need = Math.max(...barEvents.map(barNeed));
    const perSystem = Math.max(1, Math.min(barsPerSystem, Math.floor(avail / need)));
    const barW = avail / perSystem;
    const barsPerSys = [];
    let _rem = nBars;
    while (_rem > 0) {
      let take = Math.min(perSystem, _rem);
      if (_rem - take === 1 && take > 1) take -= 1;
      barsPerSys.push(take);
      _rem -= take;
    }
    if (barsPerSys.length >= 2 && barsPerSys[barsPerSys.length - 1] === 1
        && barsPerSys[barsPerSys.length - 2] > 1) {
      barsPerSys[barsPerSys.length - 2] -= 1;
      barsPerSys[barsPerSys.length - 1] = 2;
    }
    const systemCount = barsPerSys.length;
    const systemFirstBar = [];
    const barSystemOffset = new Array(nBars);
    let _idx = 0;
    for (let _s = 0; _s < barsPerSys.length; _s++) {
      systemFirstBar.push(_idx);
      for (let _b = 0; _b < barsPerSys[_s]; _b++) barSystemOffset[_idx + _b] = _idx;
      _idx += barsPerSys[_s];
    }
    // Ledger notes reach above and below the staff, so the layout grows with
    // the tune's real range: a normal score keeps the fixed SYSTEM_H rhythm,
    // while ledger notes get taller systems instead of being clipped.
    const lowPos = Math.min(0, ...notes.map(n => n.pos));
    const highPos = Math.max(8, ...notes.map(n => n.pos));
    const topReach = Math.max(0, (highPos - 8) * MH + HEAD_RY);  // ink above the top line
    const lowDepth = Math.max(0, (8 - lowPos) * MH + HEAD_RY);   // ink below it
    const sysStep = SYSTEM_H + Math.max(0, lowDepth - (8 * MH + HEAD_RY)) + Math.max(0, topReach - HEAD_RY);
    const topFirstY = Math.max(TOP_LINE_Y, topReach + 12);
    const VB_H = Math.ceil(topFirstY + (systemCount - 1) * sysStep
      + Math.max(SYSTEM_H - TOP_LINE_Y + 13, lowDepth + 12));
    const renderH = width * (VB_H / VB_W);

    const xOf = new Map();
    barEvents.forEach((evs, bi) => {
      const denom = denomOf(evs);
      const barX = sysStartX + (bi - barSystemOffset[bi]) * barW;
      let cum = 0;
      evs.forEach(e => {
        xOf.set(e, barX + PAD + ((cum + weight(e) / 2) / denom) * (barW - 2 * PAD));
        cum += weight(e);
      });
    });

    // Runs of eighth notes inside one beat share a beam. In compound meters
    // such as 6/8 the beat is a dotted quarter, so a beam spans three eighths.
    const beamUnit = timeSig && timeSig.den === 8 && timeSig.num % 3 === 0 ? 1.5 : 1;
    const beamGroups = [];
    barEvents.forEach(evs => {
      let cur = null;
      evs.forEach(e => {
        const beamable = !e.rest && e.dur === 0.5;
        const prev = cur && cur[cur.length - 1];
        if (beamable && prev && Math.floor(prev.start / beamUnit + 1e-9) === Math.floor(e.start / beamUnit + 1e-9)) cur.push(e);
        else if (beamable) { cur = [e]; beamGroups.push(cur); }
        else cur = null;
      });
    });
    const beamUp = new Map();
    beamGroups.filter(g => g.length > 1).forEach(g => {
      const up = g.reduce((s, e) => s + e.note.pos, 0) / g.length <= 4;
      g.forEach(e => beamUp.set(e, up));
    });
    const stemUpOf = e => (beamUp.has(e) ? beamUp.get(e) : e.note.pos <= 4);

    let svg = `<svg viewBox="0 0 ${VB_W} ${VB_H}" width="${width}" height="${renderH.toFixed(1)}" xmlns="http://www.w3.org/2000/svg">`;
    const clefName = CLEF_GLYPH[clef] ? clef : 'treble';
    const cmet = CLEF_GLYPH[clefName];
    const keyPos = keySig > 0 ? KEY_SHARP_POS : KEY_FLAT_POS;
    const keyGlyph = keySig > 0 ? '\u266F' : '\u266D';
    const noteInfo = {};

    for (let s = 0; s < systemCount; s++) {
      const topLineY = topFirstY + s * sysStep;
      const y = pos => topLineY + (8 - pos) * MH;
      const firstBar = systemFirstBar[s];
      const bars = barsPerSys[s];
      const endX = sysStartX + bars * barW;
      const line = (x1, y1, x2, y2, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${w}"/>`;

      for (let p = 0; p <= 8; p += 2) svg += line(LEFT_X, y(p), endX, y(p), 1.0);
      svg += line(LEFT_X, y(8), LEFT_X, y(0), 1.0);
      svg += clefAt(clefName, CLEF_MELODY_LEFT[clefName], MS * CLEF_MELODY_SCALE, y(cmet.refPos), INK);
      for (let i = 0; i < keyCount; i++) {
        svg += `<text x="${KEY_X + i * keyStep}" y="${y(keyPos[i]) + 5}" font-size="14" fill="${INK}" font-family="Georgia, serif">${keyGlyph}</text>`;
      }
      if (s === 0) {
        const sigX = KEY_X + keyCount * keyStep + 10;
        svg += `<text x="${sigX}" y="${y(6) + 5}" font-size="21" font-weight="700" text-anchor="middle" font-family="Georgia, serif" fill="${INK}">${sigNum}</text>`;
        svg += `<text x="${sigX}" y="${y(2) + 7}" font-size="21" font-weight="700" text-anchor="middle" font-family="Georgia, serif" fill="${INK}">${sigDen}</text>`;
      }
      // Tempo marking — the song's own written tempo, placed above the staff
      // on the first system.
      if (s === 0 && bpm) {
        svg += `<text x="${KEY_X}" y="${y(8) - 16}" font-size="11" font-weight="700" text-anchor="middle" font-family="Georgia, serif" fill="${INK}">\u2669=${bpm}</text>`;
      }

      for (let b = 1; b < bars; b++) svg += line(sysStartX + b * barW, y(8), sysStartX + b * barW, y(0), 1.0);
      // Barline at end of this system/bar-group: thick for the tune's end,
      // thin when it only ends a system. End-repeat adds dots + thin + thick.
      const isLast = s === systemCount - 1;
      if (isLast && repeatEnd) {
        svg += `<circle cx="${endX - 7}" cy="${y(5)}" r="1.2" fill="${INK}"/><circle cx="${endX - 7}" cy="${y(3)}" r="1.2" fill="${INK}"/>`;
        svg += line(endX - 3.5, y(8), endX - 3.5, y(0), 1.0);
        svg += line(endX, y(8), endX, y(0), 3.0);
      } else {
        svg += line(endX, y(8), endX, y(0), isLast ? 3.0 : 1.0);
      }
      // Start-repeat at the very beginning of the tune.
      if (s === 0 && repeatStart) {
        const sx = sysStartX;
        svg += line(sx, y(8), sx, y(0), 3.0);
        svg += line(sx + 3.5, y(8), sx + 3.5, y(0), 1.0);
        svg += `<circle cx="${sx + 7}" cy="${y(5)}" r="1.2" fill="${INK}"/><circle cx="${sx + 7}" cy="${y(3)}" r="1.2" fill="${INK}"/>`;
      }

      for (let b = 0; b < bars; b++) {
        barEvents[firstBar + b].forEach(e => {
          const x = xOf.get(e);
          if (e.rest) { svg += restSVG(x, y, e.dur, INK, MS); return; }
          const note = e.note;
          const color = e.index === highlightIndex ? accentColor : INK;
          const noteY = y(note.pos);
          const up = stemUpOf(e);
          if (e.index === highlightIndex) svg += `<circle cx="${x}" cy="${noteY}" r="15.5" fill="${accentColor}" opacity="0.18"/>`;
          noteInfo[e.index] = { x, noteY, y, up, pos: note.pos, system: s };
          svg += `<g data-note-index="${e.index}">`;
          ledgerPositions(note.pos).forEach(p => {
            svg += `<line x1="${x - 11}" y1="${y(p)}" x2="${x + 11}" y2="${y(p)}" stroke="${color}" stroke-width="1.2"/>`;
          });
          if (note.accidental) {
            svg += `<text x="${x - 18}" y="${noteY + 7}" font-size="20" fill="${color}" font-family="Georgia, serif">${note.accidental}</text>`;
          }
          const open = e.dur >= 2;
          svg += `<ellipse cx="${x}" cy="${noteY}" rx="${HEAD_RX}" ry="${HEAD_RY}" fill="${open ? 'none' : color}" stroke="${open ? color : OPEN}" stroke-width="${open ? 1.9 : 1.5}" transform="rotate(-18 ${x} ${noteY})"/>`;
          if (e.dur === 1.5 || e.dur === 3) svg += `<circle cx="${x + 12}" cy="${noteY}" r="1.8" fill="${color}"/>`;
          if (e.dur < 4) {
            const stemX = up ? x + HEAD_RX - 0.4 : x - HEAD_RX + 0.4;
            const stemEnd = up ? noteY - 38.5 : noteY + 38.5;
            svg += `<line x1="${stemX}" y1="${noteY}" x2="${stemX}" y2="${stemEnd}" stroke="${color}" stroke-width="1.5"/>`;
          }
          // Articulations: placed above or below the note depending on stem direction.
          const artList = (articulations || []).filter(a => a && a.index === e.index);
          artList.forEach(a => {
            const placeAbove = !up;
            const ay = placeAbove ? (up ? noteY - 48 : y(Math.max(note.pos, 8)) - 13) : (up ? y(Math.min(note.pos, 0)) + 15 : noteY + 48);
            if (a.type === 'staccato') svg += `<circle cx="${x}" cy="${ay}" r="2.2" fill="${color}"/>`;
            else if (a.type === 'tenuto') svg += `<line x1="${x - 6.5}" y1="${ay}" x2="${x + 6.5}" y2="${ay}" stroke="${color}" stroke-width="1.9"/>`;
            else if (a.type === 'accent') svg += `<path d="M${x - 6.5} ${ay - 4.5} L${x + 6.5} ${ay} L${x - 6.5} ${ay + 4.5}" fill="none" stroke="${color}" stroke-width="1.8"/>`;
            else if (a.type === 'marcato') svg += `<path d="M${x - 5.5} ${ay + 5.5} L${x} ${ay - 5.5} L${x + 5.5} ${ay + 5.5}" fill="none" stroke="${color}" stroke-width="1.8"/>`;
            else if (a.type === 'fermata') svg += `<path d="M${x - 10} ${ay} Q${x} ${ay - 11} ${x + 10} ${ay}" fill="none" stroke="${color}" stroke-width="1.8"/><circle cx="${x}" cy="${ay - 1}" r="1.9" fill="${color}"/>`;
          });
          svg += `</g>`;
          // Dynamics: placed below the staff near the note.
          const dynList = (dynamics || []).filter(d => d && d.index === e.index);
          dynList.forEach((d, di) => {
            svg += `<text x="${x}" y="${y(0) + 21 + di * 8}" font-size="11" font-style="italic" font-weight="700" text-anchor="middle" font-family="Georgia, serif" fill="${INK}">${String(d.text || '')}</text>`;
          });
        });
      }

      beamGroups.forEach(g => {
        const first = g[0];
        const last = g[g.length - 1];
        const bi0 = Math.min(nBars - 1, Math.floor(first.start / bpb + 1e-9));
        if (bi0 < firstBar || bi0 >= firstBar + bars) return;
        const color = g.some(e => e.index === highlightIndex) ? accentColor : INK;
        if (g.length === 1) {
          const e = first;
          const up = stemUpOf(e);
          const sx = xOf.get(e) + (up ? HEAD_RX - 0.4 : -HEAD_RX + 0.4);
          const sy = up ? y(e.note.pos) - 38.5 : y(e.note.pos) + 38.5;
          const ex = sx - (up ? 11 : -11);
          const ey = up ? y(e.note.pos) - 25 : y(e.note.pos) + 25;
          const cx = (sx + ex) / 2;
          const cy = (sy + ey) / 2;
          svg += `<path d="M${sx} ${sy} Q${cx} ${cy} ${ex} ${ey}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>`;
        } else if (g.length === 2) {
          const e1 = first;
          const e2 = last;
          const up = stemUpOf(e1);
          const p1 = [xOf.get(e1) + (up ? HEAD_RX - 0.4 : -HEAD_RX + 0.4), up ? y(e1.note.pos) - 38.5 : y(e1.note.pos) + 38.5];
          const p2 = [xOf.get(e2) + (up ? HEAD_RX - 0.4 : -HEAD_RX + 0.4), up ? y(e2.note.pos) - 38.5 : y(e2.note.pos) + 38.5];
          const midX = (p1[0] + p2[0]) / 2;
          const midY = (p1[1] + p2[1]) / 2;
          svg += `<path d="M${p1[0]} ${p1[1]} Q${midX} ${midY} ${p2[0]} ${p2[1]}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>`;
        } else {
          const up = beamUp.get(first);
          const ends = e => [xOf.get(e) + (up ? HEAD_RX - 0.4 : -HEAD_RX + 0.4), y(e.note.pos) + (up ? -38.5 : 38.5)];
          const [x1, y1] = ends(first);
          const [x2, y2] = ends(last);
          svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="4.0"/>`;
        }
      });
    }

    // Slurs: smooth arcs connecting two noteheads (same-system only).
    (slurs || []).forEach(sl => {
      if (!sl) return;
      const a = noteInfo[sl.from];
      const b = noteInfo[sl.to];
      if (!a || !b || a.system !== b.system) return;
      const placeAbove = !(a.up || b.up);
      const y1 = placeAbove ? Math.min(a.noteY, b.noteY) - 13 : Math.max(a.noteY, b.noteY) + 13;
      const midX = (a.x + b.x) / 2;
      const bow = placeAbove ? -13 : 13;
      svg += `<path d="M${a.x} ${y1} Q${midX} ${y1 + bow} ${b.x} ${y1}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
    });

    svg += `</svg>`;
    return svg;
  }

  function fingeringSVG(fingeringType, fingeringState, accentColor, size = 130, extra = {}) {
    return stringFingeringSVG(fingeringState, { ...extra, accentColor, size });
  }

  // ── STRING FINGERBOARD DIAGRAM ───────────────────────────────────────────
  // A miniature of the neck seen from the player's side: the nut is at the
  // top, the four strings run down the board, and a marker shows where the
  // finger lands. A filled disc is a finger stopping the string; a hollow
  // ring sitting on the nut is the string played open.
  //
  // The rows follow real string spacing — a whole step from the nut to the
  // 1st finger, another whole step to the 2nd, a half step to the 3rd, and a
  // whole step to the 4th — so the picture doubles as a spacing reference.
  function stringFingeringSVG(fingeringState, { stringNames = [], accentColor = 'var(--accent-warm)', size = 130 } = {}) {
    const st = fingeringState || {};
    const stringNo = Math.min(Math.max(parseInt(st.string, 10) || 1, 1), 4);
    const fingerNo = Math.min(Math.max(parseInt(st.finger, 10) || 0, 0), 4);

    const BOARD_X = 36, BOARD_W = 58, BOARD_TOP = 32, BOARD_BOTTOM = 196;
    const NUT_TOP = 24, NUT_H = 8, NUT_CY = NUT_TOP + NUT_H / 2;
    const STRING_X = [45, 58, 71, 84];
    const STRING_W = [3.2, 2.7, 2.2, 1.8];
    const FINGER_Y = [NUT_CY, 70, 112, 133, 175];
    const activeX = STRING_X[stringNo - 1];

    let svg = `<svg viewBox="0 0 130 208" width="${size}" height="${(size * 208 / 130).toFixed(1)}" xmlns="http://www.w3.org/2000/svg">`;

    // Fingerboard
    svg += `<rect x="${BOARD_X}" y="${BOARD_TOP}" width="${BOARD_W}" height="${BOARD_BOTTOM - BOARD_TOP}" rx="7" fill="${HOUSING}" stroke="${HOUSING_EDGE}" stroke-width="1.5"/>`;

    // Position bracket: every row shown is first position.
    const midY = (NUT_CY + FINGER_Y[4]) / 2;
    svg += `<path d="M 30 ${NUT_CY} L 24 ${NUT_CY} L 24 ${FINGER_Y[4]} L 30 ${FINGER_Y[4]}" fill="none" stroke="${INK_DIM}" stroke-width="1.5"/>`;
    svg += `<text x="16" y="${midY}" font-size="11" fill="${INK_DIM}" text-anchor="middle" transform="rotate(-90 16 ${midY})">1st position</text>`;

    // Strings — the one being played is lit, the rest stay quiet.
    STRING_X.forEach((x, i) => {
      const active = i === stringNo - 1;
      svg += `<line x1="${x}" y1="${NUT_CY}" x2="${x}" y2="${BOARD_BOTTOM - 4}" stroke="${active ? accentColor : INK_DIM}" stroke-width="${active ? STRING_W[i] + 1.2 : STRING_W[i]}"/>`;
    });

    // Nut
    svg += `<rect x="${BOARD_X - 4}" y="${NUT_TOP}" width="${BOARD_W + 8}" height="${NUT_H}" rx="2.5" fill="${HOUSING_EDGE}"/>`;

    // String names above the nut
    stringNames.slice(0, 4).forEach((nm, i) => {
      if (!nm) return;
      const active = i === stringNo - 1;
      svg += `<text x="${STRING_X[i]}" y="16" font-size="13" font-weight="700" text-anchor="middle" fill="${active ? accentColor : INK_DIM}">${nm}</text>`;
    });

    // Where the other fingers sit on this string, for reference. Every marker
    // is tappable, so tapping a finger number explains what that finger does.
    for (let f = 1; f <= 4; f++) {
      if (f === fingerNo) continue;
      svg += `<circle cx="${activeX}" cy="${FINGER_Y[f]}" r="6" fill="none" stroke="${INK_DIM}" stroke-width="1.2"/>`;
      svg += `<text class="fingering-key" data-action="fingering-key" data-key="${f}" x="${activeX}" y="${FINGER_Y[f] + 3}" font-size="8" text-anchor="middle" fill="${INK_DIM}">${f}</text>`;
    }

    // The marker.
    if (fingerNo === 0) {
      svg += `<circle class="fingering-key" data-action="fingering-key" data-key="O" cx="${activeX}" cy="${NUT_CY}" r="9" fill="${OPEN}" stroke="${accentColor}" stroke-width="3"/>`;
    } else {
      svg += `<circle cx="${activeX}" cy="${FINGER_Y[fingerNo]}" r="9" fill="${accentColor}" stroke="${OPEN}" stroke-width="1.5"/>`;
      svg += `<text class="fingering-key" data-action="fingering-key" data-key="${fingerNo}" x="${activeX}" y="${FINGER_Y[fingerNo] + 3.4}" font-size="10" font-weight="700" text-anchor="middle" fill="${OPEN}">${fingerNo}</text>`;
    }

    svg += `</svg>`;
    return svg;
  }

  // ── INSTRUMENT ICON SET (home screen) ───────────────────────────────────
  // Consistent line-icon language: currentColor stroke, 64x64 viewBox.
  function instrumentIconSVG(id, size = 56) {
    const s = (inner) => `<svg viewBox="0 0 64 64" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

    switch (id) {
      case 'violin':
        return s(`
          <circle cx="32" cy="7" r="3.6"/>
          <path d="M28.6 10.4 L28.6 17 M35.4 10.4 L35.4 17"/>
          <circle cx="24.5" cy="13" r="2"/>
          <circle cx="39.5" cy="13" r="2"/>
          <path d="M32 25 C25 25 21 30 23 35 C20 37 20 43 24 44 C22 50 25 57 32 57 C39 57 42 50 40 44 C44 43 44 37 41 35 C43 30 39 25 32 25 Z"/>
          <line x1="26" y1="36" x2="38" y2="36"/>
          <path d="M27.5 30 q-2 4 0 8"/>
          <path d="M36.5 30 q2 4 0 8"/>
        `);
      case 'viola':
        // Same family as the violin but a broader body — the viola is the
        // bigger of the two, and the shape difference reads at icon size.
        return s(`
          <circle cx="32" cy="6" r="3.6"/>
          <path d="M28.6 9.4 L28.6 17 M35.4 9.4 L35.4 17"/>
          <circle cx="23.5" cy="12.5" r="2"/>
          <circle cx="40.5" cy="12.5" r="2"/>
          <path d="M32 22 C23 22 18 29 21 35 C17 37.5 17 45 22 46 C19 52 23 60 32 60 C41 60 45 52 42 46 C47 45 47 37.5 43 35 C46 29 41 22 32 22 Z"/>
          <line x1="24" y1="35" x2="40" y2="35"/>
          <path d="M27 29 q-2.5 4.5 0 9"/>
          <path d="M37 29 q2.5 4.5 0 9"/>
        `);
      case 'cello':
        return s(`
          <circle cx="32" cy="6" r="3.8"/>
          <path d="M28.4 9.4 L28.4 18 M35.6 9.4 L35.6 18"/>
          <circle cx="24" cy="13" r="2"/>
          <circle cx="40" cy="13" r="2"/>
          <path d="M32 19 C22 19 16 27 19 33 C14 36 14 45 20 46 C16 52 22 58 32 58 C42 58 48 52 44 46 C50 45 50 36 45 33 C48 27 42 19 32 19 Z"/>
          <line x1="23" y1="35" x2="41" y2="35"/>
          <path d="M27 29 q-2.5 4 0 8"/>
          <path d="M37 29 q2.5 4 0 8"/>
          <line x1="32" y1="58" x2="32" y2="62"/>
        `);
      default:
        return s(`<circle cx="32" cy="32" r="20"/>`);
    }
  }

  return { staffSVG, melodySVG, fingeringSVG, stringFingeringSVG, instrumentIconSVG, yForPos, ledgerPositions, clefText, clefAt, clefWidth, CLEF_GLYPH, CLEF_SPACES, CLEF_UNITS_PER_SPACE, CLEF_STAFF_LEFT, CLEF_MELODY_LEFT };
})();
