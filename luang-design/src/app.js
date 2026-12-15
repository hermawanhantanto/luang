/* Luang: interactive mockup (Android, mobile).
   Design read: Luang for Indonesian young adults on Android, feels confident, honest and a little playful,
   "a banking app for your time". Built from Cash App (big-number balance), Duolingo (streak and freeze),
   Apple and Notion (calm lists, generous targets). Density balanced, motion purposeful. */
window.MOCKUP = (() => {
  /* ---------- helpers ---------- */
  const dur = (m) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}j${m % 60 ? ` ${m % 60}m` : ""}`);
  const durLong = (m) => (m < 60 ? `${m} menit` : `${Math.floor(m / 60)} jam${m % 60 ? ` ${m % 60} menit` : ""}`);
  const skel = (w, h, mod = "") => `<span class="skel ${mod}" style="width:${w};height:${h}px"></span>`;
  const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
  const lifeEnd = (s) => { const b = new Date(s.user.birth); const e = new Date(b); e.setFullYear(b.getFullYear() + s.targetAge); return e; };
  const awakeLeft = (s) => Math.max(0, Math.round(((lifeEnd(s) - Date.now()) / 3600000) * (16 / 24)));
  const yearsLeft = (s) => {
    const months = Math.max(0, Math.floor((lifeEnd(s) - Date.now()) / (1000 * 3600 * 24 * 30.4375)));
    return `${Math.floor(months / 12)} tahun ${months % 12} bulan`;
  };
  const ageNow = (s) => Math.floor((Date.now() - new Date(s.user.birth)) / (1000 * 3600 * 24 * 365.25));
  const status = (a) => { const p = a.used / a.limit; return p >= 1 ? "over" : p >= 0.8 ? "warn" : "safe"; };
  const MOODS = [
    { n: 1, icon: "smiley-sad", label: "Berat" },
    { n: 2, icon: "smiley-nervous", label: "Kurang" },
    { n: 3, icon: "smiley-meh", label: "Biasa" },
    { n: 4, icon: "smiley", label: "Baik" },
    { n: 5, icon: "smiley-wink", label: "Mantap" },
  ];
  const CHIPS = [15, 30, 60, 120];
  const REPEATS = [
    { label: "Tiap hari", days: [1, 2, 3, 4, 5, 6, 7] },
    { label: "Hari kerja", days: [1, 2, 3, 4, 5] },
    { label: "Weekend", days: [6, 7] },
  ];
  const DAY_NAMES = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  const isoToday = () => new Date().getDay() || 7;
  const repeatHint = (days) => {
    const today = isoToday();
    if (days.includes(today)) return "Hari ini juga masuk daftar, lalu muncul sendiri di tiap jadwalnya.";
    const next = days.find((d) => d > today) || days[0];
    return `Hari ini bukan jadwalnya, jadi belum masuk daftar. Muncul pertama hari ${DAY_NAMES[next]}.`;
  };
  const byListOrder = (a, b) => (b.star - a.star) || ((a.time || "99") < (b.time || "99") ? -1 : (a.time || "99") > (b.time || "99") ? 1 : 0);
  const TABS = [["home", "house", "Beranda"], ["history", "calendar-dots", "Riwayat"], ["settings", "gear-six", "Atur"]];

  /* Which part of the day each Home state represents, and the demo usage for that moment. */
  const MODE = { default: "day", tick: "day", add: "day", "add-error": "day", over: "day", hidden: "day", loading: "day", plan: "morning", grace: "morning", "welcome-back": "morning", night: "night", mood: "night", done: "night" };
  const USAGE = {
    morning: { instagram: 4, tiktok: 0, youtube: 6 },
    day: { instagram: 31, tiktok: 24, youtube: 22 },
    over: { instagram: 33, tiktok: 34, youtube: 22 },
    night: { instagram: 41, tiktok: 27, youtube: 58 },
  };
  const AWAKE_SO_FAR = { morning: 55, day: 470, night: 905 };

  const withUsage = (ctx, key) => ctx.store.limits.map((a) => ({ ...a, used: USAGE[key][a.id] ?? a.used }));

  /* ---------- shared pieces ---------- */
  const tabbar = (ctx, active) => `<nav class="navbar-m3 safe-bottom" aria-label="Navigasi utama">${TABS.map(([id, ic, label]) => id === active
    ? `<span class="nav-item is-active" aria-current="page"><span class="nav-pill">${ctx.icon(ic, "fill")}</span><span>${label}</span></span>`
    : `<button type="button" class="nav-item" data-go="${id}" data-go-anim="fade"><span class="nav-pill">${ctx.icon(ic)}</span><span>${label}</span></button>`).join("")}</nav>`;

  const streakChip = (ctx, n, live = true) => {
    const inner = `${ctx.icon("fire", "fill")}<span>${n ? `${n} hari` : "Mulai"}</span>`;
    return live
      ? `<button type="button" class="streak-chip" data-go="history" aria-label="Streak ${n} hari, buka riwayat">${inner}</button>`
      : `<span class="streak-chip">${inner}</span>`;
  };

  const balanceCard = (ctx, { hidden = false, awake = 470, acts = 0, screen = 0, live = true } = {}) => {
    const s = ctx.store;
    const untracked = Math.max(0, awake - acts - screen);
    const pct = (m) => (awake ? ((m / awake) * 100).toFixed(1) : 0);
    const eye = live
      ? `<button type="button" class="balance-eye" data-action="toggleBalance" aria-label="${hidden ? "Tampilkan" : "Sembunyikan"} sisa waktu">${ctx.icon(hidden ? "eye-slash" : "eye")}</button>`
      : `<span class="balance-eye" aria-hidden="true">${ctx.icon("eye")}</span>`;
    return `<section class="balance" aria-label="Sisa waktu sadar">
      <div class="balance-head"><span class="type-caption balance-label">Sisa waktu sadar</span>${eye}</div>
      <p class="balance-num">${hidden ? `<span class="balance-dots">&#8226;&#8226;&#8226;.&#8226;&#8226;&#8226;</span>` : `<span class="type-balance">${ctx.fmt.number(awakeLeft(s))}</span>`}<span class="balance-unit">jam</span></p>
      <p class="type-footnote balance-sub">${hidden ? "Disembunyikan. Ketuk ikon mata untuk melihat." : `Sekitar ${yearsLeft(s)} lagi, sampai usia ${s.targetAge}`}</p>
      <div class="spend">
        <div class="spend-head"><span class="type-footnote">Terpakai hari ini</span><span class="type-callout spend-total">${dur(awake)}</span></div>
        <div class="spend-bar" role="img" aria-label="Aktivitas ${dur(acts)}, aplikasi dibatasi ${dur(screen)}, belum tercatat ${dur(untracked)}">
          <span class="spend-seg is-act" style="width:${pct(acts)}%"></span><span class="spend-seg is-screen" style="width:${pct(screen)}%"></span><span class="spend-seg is-free" style="width:${pct(untracked)}%"></span>
        </div>
        <div class="spend-legend"><span><i class="dot is-act"></i>Aktivitas ${dur(acts)}</span><span><i class="dot is-screen"></i>Scroll ${dur(screen)}</span><span><i class="dot is-free"></i>Belum tercatat ${dur(untracked)}</span></div>
      </div>
    </section>`;
  };

  const limitRow = (ctx, a) => {
    const st = status(a), p = Math.min(100, Math.round((a.used / a.limit) * 100));
    const note = st === "over" ? `Lewat ${dur(a.used - a.limit)}` : st === "warn" ? `Tinggal ${dur(a.limit - a.used)}` : `Sisa ${dur(a.limit - a.used)}`;
    const ic = { safe: "check-circle", warn: "hourglass-medium", over: "prohibit" }[st];
    return `<li class="limit-row is-${st}">
      <span class="app-tile">${ctx.icon(a.icon, "fill")}</span>
      <div class="limit-body">
        <div class="limit-line"><span class="limit-name">${ctx.esc(a.name)}</span><span class="limit-nums"><b>${a.used}</b> / ${a.limit}m</span></div>
        <div class="limit-track" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="${ctx.esc(a.name)} ${p} persen dari batas"><span class="limit-fill" style="width:${p}%"></span></div>
        <span class="limit-note">${ctx.icon(ic, "fill")}${note}</span>
      </div>
    </li>`;
  };

  const actRow = (ctx, a, live = true) => {
    const meta = [a.time && a.time.replace(":", "."), a.done ? `Tercatat ${dur(a.spent)}` : `Rencana ${dur(a.plan)}`, a.repeat].filter(Boolean).join(" · ");
    const check = live
      ? `<button type="button" class="${ctx.cx("act-check", a.done && "is-done", ctx.store.pop === a.id && "is-pop")}" data-action="tickActivity" data-id="${a.id}" aria-pressed="${a.done}" aria-label="${a.done ? "Batalkan centang" : "Centang"}: ${ctx.esc(a.name)}">${ctx.icon("check", "bold")}</button>`
      : `<span class="${ctx.cx("act-check", a.done && "is-done")}" aria-hidden="true">${ctx.icon("check", "bold")}</span>`;
    const inner = `<span class="act-icon">${ctx.icon(a.icon)}</span>
      <span class="act-text"><span class="act-name">${ctx.esc(a.name)}${a.star ? `<span class="act-star" aria-label="Berbintang">${ctx.icon("star", "fill")}</span>` : ""}</span><span class="act-meta">${meta}</span></span>
      <span class="act-time">${dur(a.done ? a.spent : a.plan)}</span>`;
    const body = live
      ? `<button type="button" class="act-body" data-action="openActivity" data-id="${a.id}" aria-label="Pilihan untuk ${ctx.esc(a.name)}">${inner}</button>`
      : `<span class="act-body">${inner}</span>`;
    return `<li class="${ctx.cx("act-row", a.done && "is-done")}">
      ${check}
      ${body}
    </li>`;
  };

  const goalStrip = (ctx, acts, limits) => {
    const stars = acts.filter((a) => a.star), starsDone = stars.filter((a) => a.done).length;
    const safe = limits.filter((a) => status(a) !== "over").length;
    const okStars = stars.length && starsDone === stars.length, okLimits = safe === limits.length;
    return `<section class="goal" aria-label="Syarat streak hari ini">
      <span class="type-footnote muted goal-title">Syarat streak hari ini</span>
      <div class="goal-pills">
        <span class="${ctx.cx("goal-pill", okStars && "is-ok")}">${ctx.icon(okStars ? "check-circle" : "star", "fill")}Bintang ${starsDone}/${stars.length}</span>
        <span class="${ctx.cx("goal-pill", okLimits ? "is-ok" : "is-over")}">${ctx.icon(okLimits ? "check-circle" : "prohibit", "fill")}Batas aman ${safe}/${limits.length}</span>
      </div>
    </section>`;
  };

  const voiceOrb = (ctx, { listening = true, size = "lg", mode = "" } = {}) => {
    const glyph = mode === "speak" ? "speaker-high" : mode === "think" ? "sparkle" : listening ? "waveform" : "microphone";
    return `<span class="${ctx.cx("orb", `is-${size}`, (listening || mode === "speak") && "is-live", mode && `is-${mode}`)}" aria-hidden="true"><span class="orb-ring"></span><span class="orb-ring is-2"></span><span class="orb-core">${ctx.icon(glyph, "fill")}</span></span>`;
  };

  const wave = () => `<svg class="wave" viewBox="0 0 320 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 Q 10 4 20 20 T 40 20 T 60 20 T 80 20 T 100 20 T 120 20 T 140 20 T 160 20 T 180 20 T 200 20 T 220 20 T 240 20 T 260 20 T 280 20 T 300 20 T 320 20 T 340 20 T 360 20"></path></svg>`;

  /** A user turn in the voice chat; `live` adds the caret while speech is still being heard. */
  const userMsg = (ctx, text, live = false) => `<li class="msg is-user"><p class="msg-bubble">${ctx.esc(text)}${live ? `<span class="caret"></span>` : ""}</p></li>`;

  /**
   * An AI turn in the voice chat. Sentences before `speaking` were already spoken, the one at
   * `speaking` is being read aloud, and `streaming` adds the caret while text is still arriving.
   */
  const aiMsg = (ctx, sentences, { speaking = -1, streaming = false, tag = "", extra = "" } = {}) => `<li class="msg is-ai">
      <span class="msg-avatar" aria-hidden="true">${ctx.icon("hourglass-medium", "fill")}</span>
      <div class="msg-body">${tag}<p class="msg-text">${sentences.map((s, i) => `<span class="${ctx.cx("sentence", i === speaking && "is-speaking")}">${ctx.esc(s)}</span>`).join(" ")}${streaming ? `<span class="caret"></span>` : ""}</p>${extra}</div>
    </li>`;

  const aiTyping = (ctx) => `<li class="msg is-ai"><span class="msg-avatar" aria-hidden="true">${ctx.icon("hourglass-medium", "fill")}</span><div class="msg-body"><span class="typing" role="status" aria-label="Luang lagi mikir"><span></span><span></span><span></span></span></div></li>`;

  /** Bottom of the voice chat: who holds the turn (you listening, Luang speaking or thinking) and what a tap does. */
  const voiceFoot = (ctx, mode, label, next) => {
    const orb = voiceOrb(ctx, { listening: mode === "listen", size: "md", mode: mode === "listen" ? "" : mode });
    const tap = next
      ? `<button type="button" class="mic-stop" data-go="voice-plan" data-go-state="${next}" data-go-anim="none" aria-label="${mode === "speak" ? "Sela dan bicara" : "Selesai bicara"}">${orb}</button>`
      : orb;
    return `<footer class="voice-foot is-chat safe-bottom">
      ${mode === "listen" ? wave() : ""}
      ${tap}
      <p class="type-footnote muted voice-hint">${label}</p>
    </footer>`;
  };

  const lifeGrid = (ctx, lived, total, live = true) => `<div class="life-grid" role="img" aria-label="${lived} dari ${total} tahun sudah dijalani">${ctx.range(total).map((i) => `<span class="${ctx.cx("life-cell", i < lived && "is-lived", i === lived && "is-now")}" style="--i:${live ? i : 0}"></span>`).join("")}</div>`;

  const moodPicker = (ctx, selected, live = true) => `<div class="mood-picker" role="group" aria-label="Pilih mood">${MOODS.map((m) => live
    ? `<button type="button" class="${ctx.cx("mood-btn", selected === m.n && "is-on")}" data-action="saveMood" data-mood="${m.n}" aria-label="${m.label}">${ctx.icon(m.icon, selected === m.n ? "fill" : "regular")}<span>${m.label}</span></button>`
    : `<span class="${ctx.cx("mood-btn", selected === m.n && "is-on")}">${ctx.icon(m.icon, selected === m.n ? "fill" : "regular")}<span>${m.label}</span></span>`).join("")}</div>`;

  const durChips = (ctx, picked, group = "dur") => {
    const other = !CHIPS.includes(picked);
    const h = other ? Math.floor(picked / 60) : "", m = other ? picked % 60 : "";
    return `<div class="dur-pick">
      <div class="dur-chips" role="group" aria-label="Durasi">${CHIPS.map((c) => `<button type="button" class="${ctx.cx("dur-chip", c === picked && "is-on")}" data-toggle data-toggle-group="${group}" data-min="${c}" aria-pressed="${c === picked}">${dur(c)}</button>`).join("")}<button type="button" class="${ctx.cx("dur-chip", other && "is-on")}" data-toggle data-toggle-group="${group}" data-other aria-pressed="${other}">${other ? dur(picked) : "Lainnya"}</button></div>
      <div class="dur-custom">
        <div class="dur-inputs">
          <label class="dur-unit"><input class="input" type="number" inputmode="numeric" min="0" max="24" name="${group}-hours" value="${h}" placeholder="0" aria-label="Jam" /><span>jam</span></label>
          <label class="dur-unit"><input class="input" type="number" inputmode="numeric" min="0" max="59" name="${group}-minutes" value="${m}" placeholder="0" aria-label="Menit" /><span>menit</span></label>
        </div>
        <span class="field-help dur-help">Maksimal 24 jam.</span>
        <span class="field-error dur-error" hidden>${ctx.icon("warning-circle", "fill")}<span></span></span>
      </div>
    </div>`;
  };

  /** Minutes chosen in a duration picker, or an error when "Lainnya" holds bad input. */
  const pickedMinutes = (root, fallback) => {
    const chip = root.querySelector(".dur-chip.is-on");
    if (!chip) return { minutes: fallback };
    if (!chip.hasAttribute("data-other")) return { minutes: Number(chip.dataset.min) };
    const [hIn, mIn] = root.querySelectorAll(".dur-custom input");
    const h = Number(hIn.value || 0), m = Number(mIn.value || 0);
    if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || m < 0) return { error: "Isi jam dan menit dengan angka bulat." };
    if (m > 59) return { error: "Menit maksimal 59. Ubah sisanya jadi jam." };
    const minutes = h * 60 + m;
    if (minutes > 1440) return { error: "Maksimal 24 jam." };
    if (minutes < 1) return { error: "Isi minimal 1 menit." };
    return { minutes };
  };

  /** Shows or clears the error under a duration picker without re-rendering, so typed values stay. */
  const showDurError = (root, message) => {
    const box = root.querySelector(".dur-error");
    if (!box) return;
    box.hidden = !message;
    box.querySelector("span").textContent = message || "";
    root.querySelector(".dur-custom")?.classList.toggle("is-error", !!message);
  };

  const sheet = (ctx, inner, label) => `<div class="scrim" data-state="default"></div>
    <section class="sheet safe-bottom" role="dialog" aria-modal="true" aria-label="${label}"><span class="sheet-grip"></span>${inner}</section>`;

  const appbar = (ctx, title, back, action = "") => `<header class="appbar safe-top">
    <button type="button" class="icon-btn" data-back="${back}" aria-label="Kembali">${ctx.icon("arrow-left")}</button>
    <span class="appbar-title">${title}</span>${action || "<span></span>"}
  </header>`;

  const textField = (ctx, { name, label, type = "text", value = "", placeholder = "", help = "", error = "", auto = "", mode = "" }) => {
    const id = `f-${name}`, pw = type === "password";
    const attrs = `id="${id}" class="input" name="${name}" type="${type}" placeholder="${placeholder}"${value ? ` value="${ctx.esc(value)}"` : ""}${auto ? ` autocomplete="${auto}"` : ""}${mode ? ` inputmode="${mode}"` : ""}${error ? ` aria-invalid="true" aria-describedby="${id}-err"` : help ? ` aria-describedby="${id}-help"` : ""}`;
    const input = pw
      ? `<div class="pw"><input ${attrs} /><button type="button" class="pw-eye" data-action="togglePassword" aria-label="Tampilkan kata sandi" aria-pressed="false">${ctx.icon("eye")}</button></div>`
      : `<input ${attrs} />`;
    const foot = error ? `<span class="field-error" id="${id}-err">${ctx.icon("warning-circle", "fill")}${error}</span>` : help ? `<span class="field-help" id="${id}-help">${help}</span>` : "";
    return `<div class="${ctx.cx("field", error && "is-error")}"><label class="field-label" for="${id}">${label}</label>${input}${foot}</div>`;
  };

  const submitBtn = (ctx, label, busyLabel, { busy = false, ready = true } = {}) => busy
    ? `<button type="submit" class="btn btn-primary btn-block is-busy" aria-disabled="true" aria-busy="true">${ctx.icon("circle-notch", "bold")}${busyLabel}</button>`
    : `<button type="submit" class="${ctx.cx("btn btn-block", ready ? "btn-primary" : "btn-tonal")}">${label}</button>`;

  const addForm = (ctx, { err = false, repeat = false, plan = 30 } = {}) => {
    const rep = repeat ? REPEATS[2] : REPEATS[0];
    return `<div class="scrim" data-state="default"></div>
      <form class="${ctx.cx("sheet safe-bottom add-sheet", repeat && "is-repeat")}" role="dialog" aria-modal="true" aria-label="Tambah aktivitas" data-action="addActivity" novalidate autocomplete="off"><span class="sheet-grip"></span>
        <h2 class="type-title">Aktivitas baru</h2>
        <label class="${ctx.cx("field", err && "is-error")}"><span class="field-label">Nama</span><input class="input" name="name" placeholder="Baca 20 halaman" maxlength="100"${err ? ' aria-invalid="true" aria-describedby="name-err"' : ""} />
          ${err ? `<span class="field-error" id="name-err">${ctx.icon("warning-circle", "fill")}Kasih nama dulu, misalnya "Baca 20 halaman".</span>` : ""}</label>
        <div class="field"><span class="field-label">Durasi rencana</span>${durChips(ctx, plan, "add")}</div>
        <label class="field"><span class="field-label">Jam mulai <span class="muted">(opsional)</span></span><input class="input" type="time" name="time" /></label>
        <div class="star-toggle"><div><p class="type-callout">Ulangi</p><p class="type-footnote muted">Simpan sebagai rutinitas yang muncul sendiri.</p></div><button type="button" class="${ctx.cx("switch", repeat && "is-on")}" data-toggle data-action="toggleRepeat" aria-pressed="${repeat}" aria-label="Ulangi"></button></div>
        <div class="field repeat-opts">
          <div class="seg-group" role="group" aria-label="Jadwal ulang">${REPEATS.map((r) => `<button type="button" class="${ctx.cx("seg", r === rep && "is-on")}" data-toggle data-toggle-group="rep" data-action="pickRepeat" data-days="${r.days}" aria-pressed="${r === rep}">${r.label}</button>`).join("")}</div>
          <p class="field-help repeat-hint">${repeatHint(rep.days)}</p>
        </div>
        <div class="star-toggle"><div><p class="type-callout">Beri bintang</p><p class="type-footnote muted">Hari dihitung menang kalau semua yang berbintang selesai.</p></div><button type="button" class="switch" data-toggle aria-pressed="false" aria-label="Beri bintang"></button></div>
        <button type="submit" class="btn btn-primary btn-block">Tambah</button>
      </form>`;
  };

  const activitySheet = (ctx, a) => {
    const meta = [a.time && a.time.replace(":", "."), a.done ? `Tercatat ${dur(a.spent)}` : `Rencana ${dur(a.plan)}`, a.repeat].filter(Boolean).join(" · ");
    const note = a.repeat
      ? `<section class="notice">${ctx.icon("repeat")}<div><p class="type-callout">Bagian dari rutinitas ${ctx.esc(a.repeat)}</p><p class="type-footnote muted">Hapus hanya untuk hari ini. Rutinitasnya tetap jalan dan muncul lagi di jadwal berikutnya.</p></div></section>`
      : "";
    return sheet(ctx, `
      <div class="tick-head"><span class="act-icon is-lg">${ctx.icon(a.icon)}</span><div><h2 class="type-title">${ctx.esc(a.name)}</h2><p class="type-footnote muted">${meta}</p></div></div>
      ${note}
      <button type="button" class="btn btn-danger btn-block" data-action="deleteActivity" data-id="${a.id}">${ctx.icon("trash")}Hapus aktivitas</button>
      <button type="button" class="btn btn-ghost btn-block" data-state="default">Batal</button>`, "Pilihan aktivitas");
  };

  const homeSkeleton = (ctx) => `<div class="screen" aria-busy="true">
    <header class="home-top safe-top"><div class="home-hello">${skel("120px", 12)}${skel("170px", 26)}</div>${skel("84px", 36, "is-round")}</header>
    <div class="scroll pad stack has-nav">
      ${skel("100%", 236, "is-card")}
      ${skel("100%", 64, "is-card")}
      ${skel("40%", 18)}
      ${ctx.range(3).map(() => `<div class="skel-row">${skel("40px", 40, "is-tile")}<div class="skel-stack">${skel("55%", 14)}${skel("80%", 10)}</div></div>`).join("")}
    </div>${tabbar(ctx, "home")}</div>`;

  /* ---------- demo data ---------- */
  const data = {
    user: { name: "Dimas", full: "Dimas Prasetyo", email: "dimas.prasetyo@gmail.com", birth: "2001-03-14", gender: "Laki-laki" },
    targetAge: 72,
    streak: 12, best: 19, freezeLeft: 1,
    hidden: false,
    ticking: "a2",
    pop: null,
    mood: null,
    reminders: { morning: "06.45", night: "21.30" },
    thresholds: [50, 80, 100],
    limits: [
      { id: "tiktok", name: "TikTok", icon: "tiktok-logo", limit: 30, used: 24, avg: 74 },
      { id: "instagram", name: "Instagram", icon: "instagram-logo", limit: 45, used: 31, avg: 63 },
      { id: "youtube", name: "YouTube", icon: "youtube-logo", limit: 60, used: 22, avg: 48 },
    ],
    candidates: [
      { id: "x", name: "X", icon: "x-logo", avg: 21 },
      { id: "shopee", name: "Shopee", icon: "shopping-bag", avg: 17 },
      { id: "mlbb", name: "Mobile Legends", icon: "game-controller", avg: 39 },
    ],
    activities: [
      { id: "a1", name: "Kerja: revisi desain klien", icon: "laptop", plan: 180, spent: 195, done: true, star: true, repeat: "" },
      { id: "a2", name: "Baca buku", icon: "book-open-text", plan: 30, spent: 0, done: false, star: true, repeat: "Tiap hari" },
      { id: "a3", name: "Lari sore", icon: "person-simple-run", plan: 45, spent: 0, done: false, star: true, repeat: "Sen, Rab, Jum" },
      { id: "a4", name: "Side project portofolio", icon: "code", plan: 60, spent: 0, done: false, star: false, repeat: "" },
      { id: "a5", name: "Belajar bahasa Jepang", icon: "translate", plan: 20, spent: 20, done: true, star: false, repeat: "Tiap hari" },
    ],
    month: [
      { d: 1, r: "kept", m: 4 }, { d: 2, r: "kept", m: 3 }, { d: 3, r: "kept", m: 5 }, { d: 4, r: "freeze", m: 2 },
      { d: 5, r: "kept", m: 4 }, { d: 6, r: "kept", m: 4 }, { d: 7, r: "kept", m: 3 }, { d: 8, r: "kept", m: 5 },
      { d: 9, r: "kept", m: 4 }, { d: 10, r: "kept", m: 4 },
    ],
    yesterday: {
      mood: 4, sleep: 450, screenAll: 190,
      apps: [{ name: "YouTube", icon: "youtube-logo", m: 52, limit: 60 }, { name: "Instagram", icon: "instagram-logo", m: 38, limit: 45 }, { name: "TikTok", icon: "tiktok-logo", m: 22, limit: 30 }],
      acts: [
        { name: "Kerja: revisi desain klien", icon: "laptop", plan: 180, spent: 195, star: true },
        { name: "Side project portofolio", icon: "code", plan: 60, spent: 45, star: false },
        { name: "Lari sore", icon: "person-simple-run", plan: 45, spent: 40, star: true },
        { name: "Baca buku", icon: "book-open-text", plan: 30, spent: 35, star: true },
        { name: "Belajar bahasa Jepang", icon: "translate", plan: 20, spent: 20, star: false },
      ],
      journal: "Hari yang padat. Revisi klien makan waktu lebih lama dari rencana, tapi masih sempat lari sore. Malamnya nonton YouTube sebentar, lalu baca sampai jam sepuluh.",
    },
  };

  /* ---------- screens ---------- */
  const screens = [
    /* ===== Onboarding ===== */
    {
      id: "welcome", title: "Selamat datang", group: "Onboarding", icon: "hand-waving",
      description: "First screen after install. States the idea (time is a balance) with a statement-style preview instead of slides.",
      notes: [
        "The preview is a bank statement for time: people in Indonesia read 'mutasi' instantly, so the metaphor needs no explanation.",
        "One primary action. No account wall: the account is created after the reveal, once the value is clear.",
        "Returning users get a quiet text link to sign in, so it never competes with Mulai.",
        "Lime appears only on the action and the 'good time' rows, so its meaning is set from the first screen.",
      ],
      refs: ["Cash App", "Apple"],
      render: (ctx) => `<div class="screen welcome">
        <div class="welcome-art safe-top">
          <div class="statement" aria-label="Contoh mutasi waktu">
            <div class="statement-head"><span class="type-caption">Mutasi waktu · Kamis</span><span class="statement-bal">16j 0m</span></div>
            ${[["laptop", "Kerja", "-3j 15m", "act"], ["tiktok-logo", "TikTok", "-1j 04m", "screen"], ["book-open-text", "Baca buku", "-35m", "act"], ["person-simple-run", "Lari sore", "-40m", "act"], ["question", "Belum tercatat", "-4j 12m", "free"]].map(([ic, n, v, t]) => `<div class="statement-row is-${t}"><span class="statement-ic">${ctx.icon(ic)}</span><span class="statement-name">${n}</span><span class="statement-val">${v}</span></div>`).join("")}
          </div>
        </div>
        <div class="welcome-copy pad">
          <h1 class="type-display">Waktumu itu saldo. Pakai dengan sadar.</h1>
          <p class="type-body muted">Luang menunjukkan ke mana jam-jammu pergi, mengingatkan saat scroll kebablasan, dan merekap harimu cukup dengan suara.</p>
        </div>
        <div class="welcome-actions pad safe-bottom">
          <button type="button" class="btn btn-primary btn-block" data-go="life">Mulai</button>
          <p class="type-footnote muted welcome-fine">Sudah punya akun? <button type="button" class="link" data-go="signin">Masuk</button></p>
        </div>
      </div>`,
    },
    {
      id: "life", title: "Data diri", group: "Onboarding", icon: "cake",
      description: "Life setup: birth date and optional gender. Two inputs, then the reveal.",
      states: [
        { id: "default", label: "Kosong" },
        { id: "filled", label: "Terisi", note: "Continue turns primary once the date is complete." },
        { id: "error", label: "Tanggal salah", note: "Shown when the year is in the future or the date does not exist. The message says how to fix it." },
      ],
      notes: [
        "Three numeric fields (DD, MM, YYYY) open the number keypad, faster than a calendar wheel for a birth date.",
        "Gender is optional and explained: it only shifts the BPS average, it is never shown elsewhere.",
        "Step counter instead of a progress bar: onboarding is four short steps.",
      ],
      refs: ["Apple"],
      render: (ctx) => {
        const filled = !ctx.is("default"), err = ctx.is("error");
        const val = (v) => (filled ? `value="${v}"` : "");
        return `<form class="screen" data-action="submitLife" novalidate autocomplete="off">
          <header class="appbar safe-top"><button type="button" class="icon-btn" data-back="welcome" aria-label="Kembali">${ctx.icon("arrow-left")}</button><span class="appbar-title is-quiet">Langkah 1 dari 4</span><span></span></header>
          <div class="scroll pad stack has-footer">
            <h1 class="type-title">Kapan kamu lahir?</h1>
            <p class="type-body muted">Dipakai untuk menghitung sisa jam sadarmu. Hanya kamu yang bisa melihatnya.</p>
            <div class="${ctx.cx("field", err && "is-error")}">
              <span class="field-label" id="dob-label">Tanggal lahir</span>
              <div class="dob" role="group" aria-labelledby="dob-label">
                <input class="input dob-in" name="dd" inputmode="numeric" maxlength="2" placeholder="DD" aria-label="Tanggal" ${val("14")} />
                <input class="input dob-in" name="mm" inputmode="numeric" maxlength="2" placeholder="MM" aria-label="Bulan" ${val("03")} />
                <input class="input dob-in is-year" name="yyyy" inputmode="numeric" maxlength="4" placeholder="YYYY" aria-label="Tahun" ${err ? 'value="2031" aria-invalid="true" aria-describedby="dob-error"' : val("2001")} />
              </div>
              ${err ? `<span class="field-error" id="dob-error">${ctx.icon("warning-circle", "fill")}Tahun 2031 belum datang. Cek lagi tahun lahirmu.</span>` : `<span class="field-help">Contoh: 14 03 2001</span>`}
            </div>
            <div class="field">
              <span class="field-label" id="gender-label">Jenis kelamin <span class="muted">(opsional)</span></span>
              <div class="seg-group" role="group" aria-labelledby="gender-label">${["Laki-laki", "Perempuan", "Lewati"].map((g, i) => `<button type="button" class="${ctx.cx("seg", filled && i === 0 && "is-on")}" data-toggle data-toggle-group="gender" aria-pressed="${filled && i === 0}">${g}</button>`).join("")}</div>
              <span class="field-help">Hanya untuk menyesuaikan rata-rata harapan hidup dari BPS.</span>
            </div>
          </div>
          <footer class="footer safe-bottom"><button type="submit" class="${ctx.cx("btn btn-block", filled && !err ? "btn-primary" : "btn-tonal")}">Hitung sisa waktuku</button></footer>
        </form>`;
      },
    },
    {
      id: "reveal", title: "Sisa waktu", group: "Onboarding", icon: "hourglass-medium",
      description: "The aha moment: the remaining awake hours appear as a balance, with a year grid for scale.",
      notes: [
        "The number counts up once (under a second) and stops; reduced motion shows it instantly.",
        "Framed as 'waktu sadar' (awake time, 16 hours a day), never as death. The question that follows points forward.",
        "The year grid gives scale: one square per year, the lime one is now.",
        "The source is named (BPS) so the number feels honest, and the age can be changed later in Atur.",
      ],
      refs: ["Cash App", "Life in weeks apps"],
      render: (ctx) => {
        const s = ctx.store, age = ageNow(s);
        return `<div class="screen reveal">
          <header class="appbar safe-top"><button type="button" class="icon-btn" data-back="life" aria-label="Kembali">${ctx.icon("arrow-left")}</button><span class="appbar-title is-quiet">Langkah 1 dari 4</span><span></span></header>
          <div class="scroll pad reveal-body">
            <span class="type-caption reveal-label">Sisa waktu sadarmu</span>
            <p class="reveal-num"><span class="type-balance" data-count="${awakeLeft(s)}">${ctx.fmt.number(awakeLeft(s))}</span><span class="balance-unit">jam</span></p>
            <p class="type-body reveal-sub">Sekitar ${yearsLeft(s)}, kalau kamu tidur 8 jam sehari dan hidup sampai ${s.targetAge} tahun, rata-rata orang Indonesia menurut BPS.</p>
            ${lifeGrid(ctx, age, s.targetAge, !ctx.preview)}
            <div class="life-legend type-footnote"><span><i class="life-cell is-lived"></i>${age} tahun dijalani</span><span><i class="life-cell is-now"></i>Sekarang</span><span><i class="life-cell"></i>${s.targetAge - age - 1} tahun lagi</span></div>
          </div>
          <footer class="footer safe-bottom reveal-foot">
            <p class="type-headline">Mau dipakai buat apa?</p>
            <button type="button" class="btn btn-primary btn-block" data-go="signup">Lanjut</button>
          </footer>
        </div>`;
      },
      mount(root, ctx) {
        const el = root.querySelector("[data-count]");
        if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const target = Number(el.dataset.count), start = performance.now(), T = 900;
        let raf;
        const step = (t) => { const k = Math.min(1, (t - start) / T), e = 1 - Math.pow(1 - k, 3); el.textContent = ctx.fmt.number(Math.round(target * e)); if (k < 1) raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
      },
    },
    {
      id: "permissions", title: "Izin", group: "Onboarding", icon: "lock-key-open",
      description: "Asks for usage access, notifications and microphone, each with a one-line reason and what Luang will never read.",
      states: [
        { id: "default", label: "Belum diizinkan" },
        { id: "granted", label: "Akses penggunaan diizinkan", note: "Usage access is the only required one. Continue turns primary as soon as it is granted." },
        { id: "denied", label: "Akses ditolak", note: "Honest fallback: limits cannot be read without it. The user can continue, and Home shows a banner to try again." },
      ],
      notes: [
        "Moved before app limits on purpose: with usage access the next screen can show each app's real 7-day average, a second aha moment.",
        "Each row says what Luang reads and what it never reads (content, messages). Android's usage access screen is scary without this.",
        "Microphone is marked 'nanti juga bisa': it is asked again in context the first time someone taps the voice button.",
      ],
      refs: ["Apple", "Material 3"],
      render: (ctx) => {
        const g = !ctx.is("default"), denied = ctx.is("denied");
        const row = (ic, title, why, state, req) => `<li class="perm-row">
          <span class="perm-ic">${ctx.icon(ic)}</span>
          <div class="perm-text"><p class="type-callout">${title}${req ? `<span class="perm-req">Wajib</span>` : ""}</p><p class="type-footnote muted">${why}</p></div>
          ${state === "on" ? `<span class="perm-ok">${ctx.icon("check-circle", "fill")}<span class="sr-only">Diizinkan</span></span>`
            : state === "off" ? `<button type="button" class="btn btn-sm btn-outline" data-toast="Membuka pengaturan Android">Buka</button>`
            : `<button type="button" class="btn btn-sm btn-tonal" data-go="permissions" data-go-state="granted" data-go-anim="none">Izinkan</button>`}
        </li>`;
        return `<div class="screen">
          <header class="appbar safe-top"><button type="button" class="icon-btn" data-back="reveal" aria-label="Kembali">${ctx.icon("arrow-left")}</button><span class="appbar-title is-quiet">Langkah 3 dari 4</span><span></span></header>
          <div class="scroll pad stack has-footer">
            <h1 class="type-title">Biar Luang bisa bantu</h1>
            <p class="type-body muted">Tiga izin, masing-masing untuk satu hal. Bisa dicabut kapan saja.</p>
            ${denied ? `<section class="notice is-warn">${ctx.icon("info", "fill")}<div><p class="type-callout">Tanpa akses penggunaan, bar batas tidak bisa jalan</p><p class="type-footnote muted">Luang hanya membaca berapa menit tiap aplikasi dibuka. Kamu bisa lanjut dulu dan mengizinkan nanti dari Atur.</p></div></section>` : ""}
            <ul class="perm-list">
              ${row("chart-bar-horizontal", "Akses penggunaan", "Membaca menit pemakaian TikTok, Instagram, dan lainnya. Bukan isi, bukan pesan.", denied ? "off" : g ? "on" : "ask", true)}
              ${row("bell", "Notifikasi", "Kabar di 50%, 80%, dan 100% batas, plus pengingat pagi dan malam.", g && !denied ? "on" : "ask", false)}
              ${row("microphone", "Mikrofon", "Untuk cerita rencana dan rekap. Rekaman dihapus setelah disimpan. Nanti juga bisa.", "ask", false)}
            </ul>
          </div>
          <footer class="footer safe-bottom">
            <button type="button" class="${ctx.cx("btn btn-block", g ? "btn-primary" : "btn-tonal")}" data-go="limits">${denied ? "Lanjut tanpa akses" : "Lanjut"}</button>
          </footer>
        </div>`;
      },
    },
    {
      id: "limits", title: "Batas aplikasi", group: "Onboarding", icon: "timer",
      description: "Pick apps to limit and a daily maximum for each. Suggested limits start below the user's real average.",
      states: [
        { id: "default", label: "Pilih aplikasi" },
        { id: "edit", label: "Ubah batas", note: "Bottom sheet with minute chips. The current average is shown so the limit stays realistic." },
      ],
      notes: [
        "Apps are sorted by real 7-day average, so the worst offenders are already at the top.",
        "Suggested limits are about 40% under the average: hard enough to matter, easy enough to keep a streak.",
        "Switch to include an app, tap the minutes to change them. No separate edit mode.",
      ],
      refs: ["Cash App", "Material 3"],
      render: (ctx) => {
        const s = ctx.store;
        const row = (a, on) => `<li class="pick-row">
          <span class="app-tile">${ctx.icon(a.icon, "fill")}</span>
          <div class="pick-text"><p class="type-callout">${a.name}</p><p class="type-footnote muted">Rata-rata ${dur(a.avg)} sehari</p></div>
          ${on ? `<button type="button" class="pick-min" data-state="edit" aria-label="Ubah batas ${a.name}, sekarang ${a.limit} menit">${a.limit}m${ctx.icon("caret-down")}</button>` : ""}
          <button type="button" class="${ctx.cx("switch", on && "is-on")}" data-toggle aria-pressed="${on}" aria-label="Batasi ${a.name}"></button>
        </li>`;
        const body = `<div class="screen">
          <header class="appbar safe-top"><button type="button" class="icon-btn" data-back="permissions" aria-label="Kembali">${ctx.icon("arrow-left")}</button><span class="appbar-title is-quiet">Langkah 4 dari 4</span><span></span></header>
          <div class="scroll pad stack has-footer">
            <h1 class="type-title">Aplikasi mana yang mau dibatasi?</h1>
            <p class="type-body muted">Diurutkan dari yang paling lama kamu pakai minggu ini. Batasnya bisa diubah kapan saja.</p>
            <ul class="pick-list">${s.limits.map((a) => row(a, true)).join("")}${s.candidates.map((a) => row(a, false)).join("")}</ul>
          </div>
          <footer class="footer safe-bottom"><button type="button" class="btn btn-primary btn-block" data-go="home" data-go-state="plan" data-go-anim="fade">Simpan 3 batas</button></footer>`;
        const ed = ctx.is("edit") ? sheet(ctx, `
            <h2 class="type-title">Batas TikTok</h2>
            <p class="type-body muted">Rata-ratamu ${dur(s.limits[0].avg)} sehari. Mulai dari yang realistis dulu.</p>
            ${durChips(ctx, 30, "lim")}
            <button type="button" class="btn btn-primary btn-block" data-state="default">Simpan</button>`, "Ubah batas TikTok") : "";
        return `${body}${ed}</div>`;
      },
    },

    /* ===== Akun ===== */
    {
      id: "signup", title: "Buat akun", group: "Akun", icon: "user-circle-plus",
      description: "Account creation, placed right after the reveal: the balance the user just saw is what the account keeps safe. Name, email and password only; birth date and gender come from the step before.",
      states: [
        { id: "default", label: "Kosong" },
        { id: "filled", label: "Terisi", note: "The button turns primary once all three fields have a value." },
        { id: "email-taken", label: "Email sudah terdaftar", note: "Offers the way out in the same line: sign in with this email instead." },
        { id: "password-short", label: "Kata sandi pendek", note: "The rule is shown as help text before it ever becomes an error." },
        { id: "loading", label: "Membuat akun", note: "The button keeps its size and shows a spinner, so the footer does not jump." },
      ],
      notes: [
        "The ask comes after the aha, never before: the saved-balance card ties the account to something the user already cares about.",
        "Three fields, no confirm-password field. The eye toggle lets people check what they typed instead.",
        "Birth date, gender and time zone are sent with the account from onboarding and the phone, so nothing is asked twice.",
        "Errors say what to do next, in the same casual voice as the rest of the app.",
      ],
      refs: ["Cash App", "Apple"],
      render: (ctx) => {
        const s = ctx.store, st = ctx.state, filled = st !== "default";
        const v = (x) => (filled ? x : "");
        return `<form class="screen" data-action="submitSignup" novalidate>
          <header class="appbar safe-top"><button type="button" class="icon-btn" data-back="reveal" aria-label="Kembali">${ctx.icon("arrow-left")}</button><span class="appbar-title is-quiet">Langkah 2 dari 4</span><span></span></header>
          <div class="scroll pad stack has-footer">
            <section class="saved-bal" aria-label="Sisa waktu yang akan disimpan">
              <span class="saved-bal-ic">${ctx.icon("hourglass-medium", "fill")}</span>
              <div><span class="type-caption saved-bal-label">Siap disimpan</span><p class="saved-bal-num">${ctx.fmt.number(awakeLeft(s))}<span>jam sadar</span></p></div>
            </section>
            <div class="auth-head"><h1 class="type-title">Simpan sisa waktumu</h1><p class="type-body muted">Buat akun supaya rencana, streak, dan riwayatmu aman, walau nanti ganti HP.</p></div>
            ${textField(ctx, { name: "name", label: "Nama panggilan", value: v(s.user.name), placeholder: "Dimas", auto: "nickname", help: "Dipakai untuk sapaan di Beranda." })}
            ${textField(ctx, { name: "email", label: "Email", type: "email", mode: "email", auto: "email", value: v(s.user.email), placeholder: "nama@email.com",
              error: st === "email-taken" ? `Email ini sudah punya akun. <button type="button" class="link" data-go="signin" data-go-state="filled">Masuk saja</button>` : "" })}
            ${textField(ctx, { name: "password", label: "Kata sandi", type: "password", auto: "new-password", value: st === "password-short" ? "luang" : v("waktuku2026"),
              help: "Minimal 8 karakter.", error: st === "password-short" ? "Kurang 3 karakter lagi. Minimal 8 karakter." : "" })}
          </div>
          <footer class="footer safe-bottom auth-foot">
            ${submitBtn(ctx, "Buat akun", "Membuat akun...", { busy: st === "loading", ready: filled })}
            <p class="type-footnote muted auth-fine">Dengan membuat akun, kamu setuju dengan <button type="button" class="link" data-toast="Membuka Ketentuan Layanan">Ketentuan</button> dan <button type="button" class="link" data-toast="Membuka Kebijakan Privasi">Kebijakan Privasi</button>.</p>
          </footer>
        </form>`;
      },
    },
    {
      id: "signin", title: "Masuk", group: "Akun", icon: "sign-in",
      description: "Sign in for returning users and new phones, reached from the welcome screen. Email and password, then straight to Home.",
      states: [
        { id: "default", label: "Kosong" },
        { id: "filled", label: "Terisi" },
        { id: "error", label: "Salah email atau sandi", note: "One message that never says which of the two was wrong, and the email stays filled so only the password needs retyping." },
        { id: "loading", label: "Masuk..." },
      ],
      notes: [
        "Same field anatomy as Buat akun, so the two screens read as one pair.",
        "No onboarding repeat: after sign-in the account already has birth date, limits and history, so the user lands on Home.",
        "New people who tap Masuk by mistake get a clear way back to the start, not a separate sign-up form.",
      ],
      refs: ["Apple", "Material 3"],
      render: (ctx) => {
        const s = ctx.store, st = ctx.state, filled = st !== "default", err = st === "error";
        return `<form class="screen" data-action="submitSignin" novalidate>
          <header class="appbar safe-top"><button type="button" class="icon-btn" data-back="welcome" aria-label="Kembali">${ctx.icon("arrow-left")}</button><span></span><span></span></header>
          <div class="scroll pad stack has-footer">
            <span class="auth-mark" aria-hidden="true">${ctx.icon("hourglass-medium", "fill")}</span>
            <div class="auth-head"><h1 class="type-title">Masuk ke Luang</h1><p class="type-body muted">Rencana, streak, dan riwayatmu sudah menunggu.</p></div>
            ${textField(ctx, { name: "email", label: "Email", type: "email", mode: "email", auto: "email", value: filled ? s.user.email : "", placeholder: "nama@email.com" })}
            ${textField(ctx, { name: "password", label: "Kata sandi", type: "password", auto: "current-password", value: filled && !err ? "waktuku2026" : "",
              error: err ? "Email atau kata sandi tidak cocok. Coba ketik ulang kata sandinya." : "" })}
            <button type="button" class="link auth-forgot" data-toast="Atur ulang kata sandi lewat email (belum ada di v1)">Lupa kata sandi?</button>
          </div>
          <footer class="footer safe-bottom auth-foot">
            ${submitBtn(ctx, "Masuk", "Masuk...", { busy: st === "loading", ready: filled && !err })}
            <p class="type-footnote muted auth-fine">Belum punya akun? <button type="button" class="link" data-go="life">Mulai dari awal</button></p>
          </footer>
        </form>`;
      },
    },

    /* ===== Home ===== */
    {
      id: "home", title: "Beranda", group: "Beranda", icon: "house",
      description: "The daily home: time balance, today's limits, activities and the streak conditions. The voice button changes with the time of day.",
      states: [
        { id: "default", label: "Siang, berjalan", note: "Mid-afternoon. One starred item done, TikTok at 80%." },
        { id: "plan", label: "Pagi, belum ada rencana", note: "Empty state that teaches: the voice button is the obvious next step, with typing as a quiet alternative." },
        { id: "grace", label: "Pagi, kemarin belum dicentang", note: "Grace window (until 12.00): one question per unticked starred activity, answered in one tap." },
        { id: "tick", label: "Centang + durasi", note: "Ticking always opens duration chips, pre-selected with the planned time, so logging is one more tap." },
        { id: "actions", label: "Pilihan aktivitas", note: "Tapping a row (not its check) opens this sheet. Delete is for today only; a routine brings the activity back on its next scheduled day. The name and plan are not editable." },
        { id: "add", label: "Tambah manual", note: "Typing fallback for people who do not want to talk to their phone. Name, duration and an optional start time; any number of stars." },
        { id: "add-repeat", label: "Tambah: diulang", note: "With Ulangi on, it is saved as a routine (Tiap hari, Hari kerja or Weekend). When today is not one of its days, today's list stays unchanged and the hint says when it first appears." },
        { id: "add-custom", label: "Tambah: durasi lain", note: "Lainnya opens hours and minutes fields, up to 24 hours (1440 minutes, the API limit). The same picker is used when ticking." },
        { id: "add-error", label: "Tambah: nama kosong" },
        { id: "over", label: "Batas lewat", note: "TikTok passed its limit. Calm copy, no red screen; the freeze is explained before the day closes." },
        { id: "night", label: "Malam, waktunya rekap", note: "After the night reminder the voice button becomes 'Cerita hari ini'." },
        { id: "mood", label: "Mood satu ketuk", note: "Nights without a voice check-in still get mood data in one tap." },
        { id: "done", label: "Hari ini beres", note: "The finish line: starred done, limits safe, mood saved. The list goes quiet and the app lets you go." },
        { id: "hidden", label: "Saldo disembunyikan", note: "Like hiding a bank balance: for bad days or for people looking over your shoulder." },
        { id: "welcome-back", label: "Kembali setelah absen", note: "A fresh start, never a list of missed days." },
        { id: "loading", label: "Memuat" },
      ],
      notes: [
        "Squint test: the balance is the one big thing. Limits come second because they change during the day, activities third.",
        "Streak conditions are shown as two pills (stars and limits) so the rule is never a mystery.",
        "Over-limit uses coral plus an icon and a word; the rest of the screen stays calm. No shame, no full-screen alarm.",
        "Thumb zone: the check sits at the left edge of each row (Android convention) and the voice FAB sits above the navigation bar.",
      ],
      refs: ["Cash App", "Duolingo", "Notion", "Material 3"],
      render: (ctx) => {
        if (ctx.is("loading")) return homeSkeleton(ctx);
        const s = ctx.store, mode = MODE[ctx.state] || "day";
        const limits = withUsage(ctx, ctx.is("over") ? "over" : mode);
        let acts = [...s.activities].sort(byListOrder);
        if (ctx.is("plan") || ctx.is("welcome-back")) acts = [];
        if (ctx.is("grace")) acts = s.activities.filter((a) => a.repeat).map((a) => ({ ...a, done: false, spent: 0 }));
        if (ctx.is("done")) acts = s.activities.map((a) => (a.star && !a.done ? { ...a, done: true, spent: a.plan } : a));
        const live = !ctx.is("done");
        const actMin = acts.filter((a) => a.done).reduce((t, a) => t + a.spent, 0);
        const scrMin = limits.reduce((t, a) => t + a.used, 0);
        const part = { morning: "Pagi", day: "Sore", night: "Malam" }[mode];
        const streakN = ctx.is("welcome-back") ? 0 : ctx.is("done") ? s.streak + 1 : s.streak;
        const header = `<header class="home-top safe-top">
          <div class="home-hello"><span class="type-footnote muted">${ctx.fmt.date(new Date(), "long")}</span><h1 class="type-title">${part}, ${ctx.esc(s.user.name)}</h1></div>
          ${streakChip(ctx, streakN)}
        </header>`;

        const graceCard = ctx.is("grace") ? `<section class="prompt-card">
            <span class="prompt-ic">${ctx.icon("clock-counter-clockwise")}</span>
            <div class="prompt-text"><p class="type-callout">Kemarin <b>Baca buku</b> belum dicentang. Udah atau belum?</p><p class="type-footnote muted">Masih bisa dicatat untuk kemarin sampai 12.00.</p>
              <div class="prompt-actions"><button type="button" class="btn btn-sm btn-primary" data-action="graceYes">Udah, 30m</button><button type="button" class="btn btn-sm btn-outline" data-action="graceNo">Belum</button></div></div>
          </section>` : "";
        const backCard = ctx.is("welcome-back") ? `<section class="prompt-card">
            <span class="prompt-ic">${ctx.icon("sun-horizon", "fill")}</span>
            <div class="prompt-text"><p class="type-callout">Senang kamu balik lagi, ${ctx.esc(s.user.name)}.</p><p class="type-footnote muted">Hari ini hari pertama streak baru. Riwayat lamamu tetap aman di tab Riwayat.</p></div>
          </section>` : "";
        const overCard = ctx.is("over") ? `<section class="notice is-freeze">${ctx.icon("snowflake", "fill")}<div><p class="type-callout">Freeze minggu ini masih ada</p><p class="type-footnote muted">Kalau hari ditutup begini, freeze dipakai otomatis tengah malam dan streak ${s.streak} hari tetap aman.</p></div></section>` : "";
        const finish = ctx.is("done") ? `<section class="finish">
            <span class="finish-badge">${ctx.icon("flag-checkered", "fill")}<span class="burst" aria-hidden="true">${ctx.range(10).map((i) => `<span style="--a:${i * 36}deg"></span>`).join("")}</span></span>
            <h2 class="type-title">Hari ini beres</h2>
            <p class="type-body muted">Semua bintang selesai, semua batas aman, mood tersimpan. Streak jadi ${s.streak + 1} hari. Sampai besok jam ${s.reminders.morning}.</p>
            <button type="button" class="btn btn-sm btn-outline" data-go="day">Lihat rekap hari ini</button>
          </section>` : "";

        const emptyActs = `<section class="empty-plan">
            ${voiceOrb(ctx, { listening: false, size: "md" })}
            <h2 class="type-headline">Hari ini mau ngapain aja?</h2>
            <p class="type-body muted">Cerita 20 detik, misalnya "kerja sampai jam 12, baca 30 menit, lari sore". Luang yang nyusun.</p>
            <button type="button" class="btn btn-primary" data-go="voice-plan">${ctx.icon("microphone", "fill")}Rencanakan hari</button>
            <button type="button" class="btn btn-ghost" data-state="add">${ctx.icon("keyboard")}Ketik saja</button>
          </section>`;

        const stars = acts.filter((a) => a.star);
        const actList = acts.length ? `<section>
            <div class="section-head"><h2 class="type-headline">Aktivitas</h2><span class="type-footnote muted">${stars.filter((a) => a.done).length}/${stars.length} bintang</span></div>
            <ul class="acts">${acts.map((a) => actRow(ctx, a, live && !ctx.is("grace"))).join("")}</ul>
            ${live ? `<button type="button" class="add-row" data-state="add">${ctx.icon("plus", "bold")}Tambah aktivitas</button>` : ""}
          </section>` : emptyActs;

        const limitList = `<section>
            <div class="section-head"><h2 class="type-headline">Batas hari ini</h2><button type="button" class="link" data-go="settings">Ubah</button></div>
            <ul class="limits">${limits.map((a) => limitRow(ctx, a)).join("")}</ul>
          </section>`;

        const fabMap = { morning: ["microphone", "Rencanakan hari", "voice-plan"], day: ["microphone", "Tambah lewat suara", "voice-plan"], night: ["waveform", "Cerita hari ini", "checkin"] };
        const [fIc, fLabel, fGo] = fabMap[mode];
        const showFab = !ctx.is("done") && !ctx.is("plan") && !ctx.is("welcome-back") && !ctx.is("mood");
        const fab = showFab ? `<button type="button" class="${ctx.cx("fab", mode === "night" && "is-night")}" data-go="${fGo}">${ctx.icon(fIc, "fill")}<span>${fLabel}</span></button>` : "";

        let overlay = "";
        if (ctx.is("tick")) {
          const a = s.activities.find((x) => x.id === s.ticking) || s.activities[1];
          overlay = sheet(ctx, `
            <div class="tick-head"><span class="act-icon is-lg">${ctx.icon(a.icon)}</span><div><h2 class="type-title">${ctx.esc(a.name)}</h2><p class="type-footnote muted">Berapa lama tadi? Rencananya ${dur(a.plan)}.</p></div></div>
            ${durChips(ctx, a.plan)}
            <button type="button" class="btn btn-primary btn-block" data-action="confirmTick" data-id="${a.id}">Centang</button>`, "Catat durasi");
        }
        if (ctx.is("actions")) {
          overlay = activitySheet(ctx, s.activities.find((x) => x.id === s.selected) || s.activities[1]);
        }
        if (ctx.is("add") || ctx.is("add-error") || ctx.is("add-repeat") || ctx.is("add-custom")) {
          overlay = addForm(ctx, { err: ctx.is("add-error"), repeat: ctx.is("add-repeat"), plan: ctx.is("add-custom") ? 90 : 30 });
        }
        if (ctx.is("mood")) {
          overlay = sheet(ctx, `
            <h2 class="type-title mood-title">Gimana hari ini?</h2>
            <p class="type-body muted mood-sub">Satu ketuk saja. Dipakai untuk warna kalender di Riwayat.</p>
            ${moodPicker(ctx, s.mood)}
            <button type="button" class="btn btn-ghost btn-block" data-go="checkin">${ctx.icon("microphone")}Mau cerita 30 detik?</button>`, "Mood hari ini");
        }

        const nightCard = ctx.is("night") ? `<section class="prompt-card is-night">
            <span class="prompt-ic">${ctx.icon("moon-stars", "fill")}</span>
            <div class="prompt-text"><p class="type-callout">Dua bintang belum dicentang</p><p class="type-footnote muted">Ceritakan harimu 30 detik, Luang yang mencentang dan mencatat waktunya.</p></div>
          </section>` : "";
        const permBanner = "";

        return `<div class="screen">${header}
          <div class="scroll pad stack has-nav">
            ${permBanner}${graceCard}${backCard}
            ${balanceCard(ctx, { hidden: s.hidden || ctx.is("hidden"), awake: AWAKE_SO_FAR[mode], acts: actMin, screen: scrMin, live: true })}
            ${finish || goalStrip(ctx, acts.length ? acts : s.activities, limits)}
            ${nightCard}${overCard}
            ${limitList}
            ${actList}
          </div>${fab}${tabbar(ctx, "home")}${overlay}</div>`;
      },
    },
    {
      id: "voice-plan", title: "Rencana suara", group: "Beranda", icon: "microphone",
      description: "Morning voice planning as a short conversation: you talk, Luang streams and speaks its reply, asks about routines it can't guess, then shows a draft you confirm before anything is saved.",
      states: [
        { id: "listening", label: "1 · Kamu bicara", note: "POST /api/voice/turn is not called yet. Speech becomes text on the phone and appears live in your bubble." },
        { id: "thinking", label: "2 · Luang mikir", note: "The transcript was sent. Dots show until the first text event arrives, usually under a second." },
        { id: "asking", label: "3 · Luang tanya rutin", note: "Streaming: the first sentence is complete, so it is already being spoken (highlighted) while the next one is still arriving (caret). proposeActivities returned needsRepeat, so the turn ends with status asking." },
        { id: "answering", label: "4 · Kamu jawab", note: "Luang finished speaking, so the mic opened by itself. The chips are a tap shortcut for the same answer." },
        { id: "drafting", label: "5 · Menyusun draf", note: "Second POST /api/voice/turn with the whole history. Still nothing is stored on the server." },
        { id: "review", label: "6 · Cek draf", note: "status confirm: the draft event became cards inside Luang's reply. The mic stays open for 'simpan' or a spoken change; tapping Simpan does the same." },
        { id: "saved", label: "7 · Tersimpan", note: "POST /api/activities/batch succeeded. The phone speaks a fixed line (no LLM call) and closes when speech ends." },
        { id: "offtopic", label: "Di luar topik", note: "declineOffTopic was called: the server sends a fixed line from constants, not model text, and the mic opens again." },
        { id: "error", label: "Gagal", note: "The stream sent an error event, or the network dropped. Your words stay on the phone, so retrying never means talking again." },
      ],
      notes: [
        "One conversation, many short turns: the phone keeps the history and sends it each turn; the server stores nothing until Simpan.",
        "The footer always says who holds the turn: wave and live orb when you talk, speaker orb when Luang talks, sparkle while it thinks. Tapping the speaker orb interrupts Luang.",
        "Luang never guesses a routine. If a repeat wasn't said, it asks once, in one question, and skips activities that are already routines.",
      ],
      refs: ["Material 3", "Rosebud"],
      render: (ctx) => {
        const st = ctx.state === "default" ? "listening" : ctx.state;
        const say1 = "Pagi ini jalan pagi 30 menit, terus revisi desain klien jam 9 sampai 12. Siangnya side project sejam, malamnya baca buku kayak biasa. Oh iya, bayar listrik.";
        const ask = ["Siap! Baca buku udah jadi rutinitasmu, jadi aman.", "Jalan pagi, revisi desain, sama side project ini rutin juga, atau cuma hari ini aja?"];
        const say2 = "Jalan pagi tiap hari, side project Senin sampai Jumat. Revisi desain hari ini aja.";
        const confirm = ["Oke, aku catat 3 aktivitas.", "Bayar listrik nggak aku masukin karena bukan aktivitas waktu.", "Cek dulu, terus bilang simpan ya."];
        const done = ["Sip, 3 aktivitas tersimpan.", "Semangat hari ini, Dimas!"];
        const close = `<header class="appbar safe-top"><button type="button" class="icon-btn" data-back="home" aria-label="Tutup">${ctx.icon("x")}</button><span class="appbar-title">Rencana hari ini</span><span></span></header>`;
        const chat = (items) => `<div class="scroll pad chat-scroll"><ol class="chat" aria-live="polite">${items.join("")}</ol></div>`;
        const screen = (body, foot) => `<div class="screen voice">${close}${body}${foot}</div>`;

        const draft = [
          { icon: "person-simple-walk", name: "Jalan pagi", plan: 30, when: "Pagi", rep: "Tiap hari", star: true },
          { icon: "laptop", name: "Kerja: revisi desain klien", plan: 180, when: "09.00-12.00", rep: "", star: true },
          { icon: "code", name: "Side project portofolio", plan: 60, when: "Siang", rep: "Sen-Jum", star: false },
        ];
        const draftCard = `<section class="draft-card" aria-label="Draf aktivitas">
          <div class="draft-head"><span class="type-callout">Draf rencana</span><span class="type-footnote muted">Belum disimpan</span></div>
          <ul class="review-list">${draft.map((it) => `<li class="review-row">
            <span class="act-icon">${ctx.icon(it.icon)}</span>
            <div class="review-text"><p class="type-callout">${it.name}</p>
              <span class="draft-meta">${it.when} · ${it.rep ? `<span class="tag-repeat">${ctx.icon("repeat")}${it.rep}</span>` : `<span class="tag-once">Hari ini aja</span>`}</span></div>
            <button type="button" class="review-dur" data-toast="Membuka pilihan durasi">${dur(it.plan)}</button>
            <button type="button" class="${ctx.cx("star-btn", it.star && "is-on")}" data-toggle aria-pressed="${it.star}" aria-label="Bintang untuk ${it.name}">${ctx.icon("star", "fill")}</button>
          </li>`).join("")}</ul>
          <div class="draft-notes">
            <p class="type-footnote muted draft-note">${ctx.icon("repeat")}Sudah rutin, tidak ditambah lagi: <b>Baca buku</b></p>
            <p class="type-footnote muted draft-note">${ctx.icon("info")}Bukan aktivitas waktu: <span class="chip-quiet">Bayar listrik</span><button type="button" class="link" data-toast="Bayar listrik ditambahkan sebagai aktivitas 15m">Tetap tambahkan</button></p>
          </div>
        </section>`;
        const savedCard = `<div class="draft-saved">${ctx.icon("check-circle", "fill")}<span class="type-callout">3 aktivitas masuk ke Beranda</span></div>`;
        const repeatChips = `<div class="reply-chips" role="group" aria-label="Jawab dengan ketuk">
          <button type="button" class="reply-chip" data-go="voice-plan" data-go-state="drafting" data-go-anim="none">Semua rutin</button>
          <button type="button" class="reply-chip" data-go="voice-plan" data-go-state="drafting" data-go-anim="none">Hari ini aja</button>
          <button type="button" class="reply-chip" data-go="voice-plan" data-go-state="drafting" data-go-anim="none">Atur di draf</button>
        </div>`;

        if (st === "listening") return screen(
          `<div class="scroll pad chat-scroll"><p class="type-footnote muted chat-intro">Ceritakan rencanamu seperti ke teman. Kalau ada yang kurang jelas, Luang bakal nanya.</p><ol class="chat">${userMsg(ctx, say1.slice(0, 96), true)}</ol></div>`,
          voiceFoot(ctx, "listen", "Mendengarkan · ketuk kalau sudah selesai · 0:11", "thinking"));

        if (st === "thinking") return `<div class="screen voice" aria-busy="true">${close}${chat([userMsg(ctx, say1), aiTyping(ctx)])}
          <footer class="voice-foot is-chat safe-bottom">${voiceOrb(ctx, { listening: false, size: "md", mode: "think" })}<p class="type-footnote muted voice-hint">Luang lagi mikir...</p><button type="button" class="link" data-go="voice-plan" data-go-state="asking" data-go-anim="none">Lewati animasi</button></footer></div>`;

        if (st === "asking") return screen(
          chat([userMsg(ctx, say1), aiMsg(ctx, [ask[0], ask[1].slice(0, 38)], { speaking: 0, streaming: true })]),
          voiceFoot(ctx, "speak", "Luang lagi bicara · ketuk untuk menyela", "answering"));

        if (st === "answering") return screen(
          chat([userMsg(ctx, say1), aiMsg(ctx, ask, { extra: repeatChips }), userMsg(ctx, say2.slice(0, 54), true)]),
          voiceFoot(ctx, "listen", "Mic nyala lagi · jawab aja langsung · 0:04", "drafting"));

        if (st === "drafting") return `<div class="screen voice" aria-busy="true">${close}${chat([userMsg(ctx, say1), aiMsg(ctx, ask), userMsg(ctx, say2), aiTyping(ctx)])}
          <footer class="voice-foot is-chat safe-bottom">${voiceOrb(ctx, { listening: false, size: "md", mode: "think" })}<p class="type-footnote muted voice-hint">Luang lagi nyusun draf...</p><button type="button" class="link" data-go="voice-plan" data-go-state="review" data-go-anim="none">Lewati animasi</button></footer></div>`;

        if (st === "review") return screen(
          chat([userMsg(ctx, say1), aiMsg(ctx, ask), userMsg(ctx, say2), aiMsg(ctx, confirm, { extra: draftCard })]),
          `<footer class="footer safe-bottom review-foot">
            <p class="type-footnote muted listen-hint"><span class="live-dot" aria-hidden="true"></span>Mendengarkan · bilang "simpan" atau sebut yang mau diubah</p>
            <div class="split-foot">
              <button type="button" class="btn btn-outline" data-go="voice-plan" data-go-state="listening" data-go-anim="none">${ctx.icon("arrow-counter-clockwise")}Ulangi</button>
              <button type="button" class="btn btn-primary btn-grow" data-action="savePlan">Simpan 3 aktivitas</button>
            </div>
          </footer>`);

        if (st === "saved") return screen(
          chat([userMsg(ctx, say2), aiMsg(ctx, confirm), userMsg(ctx, "Simpan."), aiMsg(ctx, done, { speaking: 1, extra: savedCard })]),
          `<footer class="voice-foot is-chat safe-bottom">${voiceOrb(ctx, { listening: false, size: "md", mode: "speak" })}<p class="type-footnote muted voice-hint">Mic mati · layar menutup setelah Luang selesai bicara</p><button type="button" class="btn btn-tonal btn-block" data-action="closePlan">Kembali ke Beranda</button></footer>`);

        if (st === "offtopic") return screen(
          chat([userMsg(ctx, "Eh, siapa presiden Indonesia sekarang?"), aiMsg(ctx, ["Aku cuma bisa bantu atur aktivitas harianmu di Luang.", "Mau rencanain apa hari ini?"], { tag: `<span class="msg-tag">${ctx.icon("compass")}Di luar topik</span>` })]),
          voiceFoot(ctx, "listen", "Mic nyala lagi · ceritakan rencanamu", "thinking"));

        return screen(
          `<div class="scroll pad err-body">
            <span class="err-ic">${ctx.icon("wifi-slash")}</span>
            <h2 class="type-title">Luang belum bisa jawab</h2>
            <p class="type-body muted">Koneksi terputus di tengah jawaban. Ceritamu masih tersimpan di HP, jadi nggak perlu ngomong ulang.</p>
          </div>`,
          `<footer class="footer safe-bottom stack-tight">
            <button type="button" class="btn btn-primary btn-block" data-go="voice-plan" data-go-state="thinking" data-go-anim="none">${ctx.icon("arrow-clockwise")}Coba lagi</button>
            <button type="button" class="btn btn-ghost btn-block" data-go="home" data-go-state="add">Ketik manual</button>
          </footer>`);
      },
    },
    {
      id: "checkin", title: "Rekap malam", group: "Beranda", icon: "waveform",
      description: "Night voice check-in: a 30-second recap. AI ticks activities, records time, detects mood and drafts a journal entry for review.",
      states: [
        { id: "listening", label: "Mendengarkan" },
        { id: "review", label: "Cek rekap", note: "Shows what the AI understood, the phone-versus-spoken gap, the mood and the journal. Everything is editable." },
      ],
      notes: [
        "The 30-second ring is a guide, not a cutoff: going over is fine, it just keeps the habit short.",
        "Data priority rule shown kindly: phone time counts for limits and streak, and the gap is explained without blame.",
        "Unmentioned starred activities get an explicit Udah / Belum instead of a silent assumption.",
      ],
      refs: ["Rosebud", "Duolingo"],
      render: (ctx) => {
        const st = ctx.state === "default" ? "listening" : ctx.state;
        const close = `<header class="appbar safe-top"><button type="button" class="icon-btn" data-back="home" aria-label="Tutup">${ctx.icon("x")}</button><span class="appbar-title">Rekap ${ctx.fmt.date(new Date(), "weekday")}</span><span></span></header>`;
        if (st === "listening") {
          const C = 2 * Math.PI * 86;
          return `<div class="screen voice">
            ${close}
            <div class="scroll pad voice-body">
              <h1 class="type-title">Gimana hari ini?</h1>
              <p class="transcript">Revisi klien selesai, agak molor jadi tiga jam lebih. Terus lari sore empat puluh menitan. Tadi nonton YouTube bentar paling dua puluh menit<span class="caret"></span></p>
            </div>
            <footer class="voice-foot safe-bottom">
              <button type="button" class="mic-stop timer-wrap" data-go="checkin" data-go-state="review" data-go-anim="none" aria-label="Selesai bicara">
                <svg class="timer-ring" viewBox="0 0 184 184" aria-hidden="true"><circle class="timer-track" cx="92" cy="92" r="86"></circle><circle class="timer-fill" cx="92" cy="92" r="86" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - 18 / 30)).toFixed(1)}" transform="rotate(-90 92 92)"></circle></svg>
                ${voiceOrb(ctx)}
              </button>
              <p class="type-footnote muted">0:18 dari sekitar 0:30 · ketuk kalau selesai</p>
            </footer>
          </div>`;
        }
        const ticks = [
          { icon: "laptop", name: "Kerja: revisi desain klien", spent: 195, said: "tiga jam lebih", state: "done" },
          { icon: "person-simple-run", name: "Lari sore", spent: 40, said: "empat puluh menitan", state: "done" },
          { icon: "book-open-text", name: "Baca buku", spent: 30, said: "", state: "ask" },
        ];
        return `<div class="screen voice">
          ${close}
          <div class="scroll pad stack has-footer">
            <section>
              <div class="section-head"><h2 class="type-headline">Yang tercentang</h2><span class="type-footnote muted">dari ceritamu</span></div>
              <ul class="review-list">${ticks.map((t) => `<li class="review-row">
                <span class="${ctx.cx("act-check", t.state === "done" && "is-done")}" aria-hidden="true">${ctx.icon("check", "bold")}</span>
                <div class="review-text"><p class="type-callout">${t.name}</p><p class="type-footnote muted">${t.said ? `"${t.said}"` : "Tidak disebut. Udah atau belum?"}</p></div>
                ${t.state === "done" ? `<button type="button" class="review-dur" data-toast="Membuka pilihan durasi">${dur(t.spent)}</button>`
                  : `<div class="yn" role="group" aria-label="Baca buku sudah?"><button type="button" class="yn-btn" data-toggle data-toggle-group="yn">Udah</button><button type="button" class="yn-btn" data-toggle data-toggle-group="yn">Belum</button></div>`}
              </li>`).join("")}</ul>
            </section>
            <section class="gap-card">
              <span class="app-tile">${ctx.icon("youtube-logo", "fill")}</span>
              <div><p class="type-callout">YouTube: HP mencatat 58m, kamu bilang sekitar 20m</p><p class="type-footnote muted">Wajar, waktu nonton memang suka nggak kerasa. Untuk batas dan streak, Luang pakai catatan HP. Masih aman: 58 dari 60 menit.</p></div>
            </section>
            <section class="mood-detected">
              <div class="section-head"><h2 class="type-headline">Mood</h2><span class="type-footnote muted">terdeteksi dari nada ceritamu</span></div>
              ${moodPicker(ctx, 4, false)}
            </section>
            <section class="journal">
              <div class="section-head"><h2 class="type-headline">Jurnal</h2><button type="button" class="link" data-toast="Membuka editor jurnal">${ctx.icon("pencil-simple")}Ubah</button></div>
              <p class="type-body journal-text">Revisi klien selesai walau molor jadi 3 jam lebih. Sempat lari sore 40 menit. Sedikit nonton YouTube sebelum tidur.</p>
            </section>
          </div>
          <footer class="footer safe-bottom split-foot">
            <button type="button" class="btn btn-outline" data-go="checkin" data-go-state="listening" data-go-anim="none">${ctx.icon("arrow-counter-clockwise")}Ulangi</button>
            <button type="button" class="btn btn-primary btn-grow" data-action="saveCheckin">Simpan rekap</button>
          </footer>
        </div>`;
      },
    },
    {
      id: "notifs", title: "Notifikasi", group: "Latar belakang", icon: "bell-ringing",
      description: "What Luang sends while the app is closed: limit alerts at 50, 80 and 100 percent, daily reminders, and the grace-window question.",
      states: [
        { id: "limits", label: "Batas 50/80/100%" },
        { id: "reminders", label: "Pengingat pagi dan malam" },
        { id: "grace", label: "Pertanyaan pagi" },
      ],
      notes: [
        "Each notification states the fact and what is left. No guilt words, no exclamation marks.",
        "Limit alerts for the same app replace each other, so the shade never fills with Luang.",
        "Reminders carry an action button, so planning or answering can start from the notification.",
      ],
      refs: ["Material 3"],
      render: (ctx) => {
        const st = ctx.state === "default" ? "limits" : ctx.state;
        const n = (ic, app, time, title, body, actions = "") => `<li class="notif">
          <div class="notif-head"><span class="notif-app">${ctx.icon("hourglass-medium", "fill")}</span><span class="type-footnote">Luang · ${time}</span></div>
          <div class="notif-main"><div class="notif-text"><p class="type-callout">${title}</p><p class="type-footnote muted">${body}</p></div><span class="app-tile is-sm">${ctx.icon(ic, "fill")}</span></div>
          ${actions ? `<div class="notif-actions">${actions}</div>` : ""}
        </li>`;
        const list = st === "limits" ? [
          n("tiktok-logo", "TikTok", "21.04", "TikTok sudah 30 dari 30 menit", "Batas hari ini habis. Besok mulai lagi dari nol.", `<button type="button" class="notif-btn" data-go="home" data-go-state="over">Lihat Beranda</button>`),
          n("tiktok-logo", "TikTok", "16.12", "TikTok 80%: tinggal 6 menit", "24 dari 30 menit terpakai hari ini."),
          n("instagram-logo", "Instagram", "13.40", "Instagram setengah jalan", "23 dari 45 menit. Masih ada 22 menit."),
        ] : st === "reminders" ? [
          n("sun-horizon", "", "21.30", "Waktunya rekap, Dimas", "Cerita 30 detik, Luang yang mencentang. Dua bintang belum selesai.", `<button type="button" class="notif-btn" data-go="checkin">Rekap sekarang</button><button type="button" class="notif-btn" data-go="home" data-go-state="mood">Mood saja</button>`),
          n("sun", "", "06.45", "Pagi! Mau ngapain hari ini?", "Ceritakan rencanamu, cukup 20 detik.", `<button type="button" class="notif-btn" data-go="voice-plan">Rencanakan</button>`),
        ] : [
          n("book-open-text", "", "07.02", "Kemarin Baca buku belum dicentang", "Udah atau belum? Bisa dijawab sampai 12.00.", `<button type="button" class="notif-btn" data-action="graceYes">Udah</button><button type="button" class="notif-btn" data-action="graceNo">Belum</button>`),
        ];
        return `<div class="screen shade">
          <div class="shade-top safe-top"><span class="shade-time">${st === "limits" ? "21.05" : st === "reminders" ? "21.31" : "07.03"}</span><span class="type-footnote">${ctx.fmt.date(new Date(), "long")}</span></div>
          <div class="scroll pad"><ul class="notif-list">${list.join("")}</ul></div>
          <div class="shade-foot safe-bottom"><button type="button" class="btn btn-tonal btn-sm" data-go="home">Buka Luang</button></div>
        </div>`;
      },
    },

    /* ===== Riwayat ===== */
    {
      id: "history", title: "Riwayat", group: "Riwayat", icon: "calendar-dots",
      description: "Month calendar colored by streak result, with mood on each day. Tap a day to open it.",
      states: [{ id: "default", label: "Desember" }, { id: "empty", label: "Pengguna baru", note: "First week: explains what will appear here instead of showing an empty grid." }, { id: "loading", label: "Memuat" }],
      notes: [
        "Kept days are lime, freeze days show a snowflake, missed days are plain. Never red.",
        "Mood sits under each date as a small face, so streak and feeling read together.",
        "The summary counts kept days, not missed ones.",
      ],
      refs: ["Duolingo", "Apple"],
      render: (ctx) => {
        const s = ctx.store;
        const header = `<header class="home-top safe-top"><div class="home-hello"><span class="type-footnote muted">Desember 2026</span><h1 class="type-title">Riwayat</h1></div>${streakChip(ctx, s.streak)}</header>`;
        if (ctx.is("loading")) return `<div class="screen" aria-busy="true">${header}<div class="scroll pad stack has-nav">${skel("100%", 92, "is-card")}${skel("100%", 330, "is-card")}</div>${tabbar(ctx, "history")}</div>`;
        if (ctx.is("empty")) return `<div class="screen">${header}<div class="scroll pad has-nav"><section class="empty-plan">
            <span class="empty-ic">${ctx.icon("calendar-dots", "fill")}</span>
            <h2 class="type-headline">Riwayatmu mulai hari ini</h2>
            <p class="type-body muted">Setiap hari yang ditutup jam 03.00 muncul di sini, lengkap dengan mood, jurnal, dan waktu layarnya.</p>
            <button type="button" class="btn btn-primary" data-go="home">Ke Beranda</button>
          </section></div>${tabbar(ctx, "history")}</div>`;
        const firstDow = (new Date(2026, 11, 1).getDay() + 6) % 7; // Monday first
        const today = 11;
        const kept = s.month.filter((d) => d.r === "kept").length, frozen = s.month.filter((d) => d.r === "freeze").length;
        const cells = [...ctx.range(firstDow).map(() => `<span class="cal-cell is-blank"></span>`), ...ctx.range(31).map((i) => {
          const d = i + 1, rec = s.month.find((x) => x.d === d), mood = rec && MOODS.find((m) => m.n === rec.m);
          if (d === today) return `<button type="button" class="cal-cell is-today" data-go="home" aria-label="${d} Desember, hari ini"><span class="cal-num">${d}</span><span class="cal-mood">${ctx.icon("dots-three")}</span></button>`;
          if (!rec) return `<span class="cal-cell is-future"><span class="cal-num">${d}</span></span>`;
          return `<button type="button" class="${ctx.cx("cal-cell", `is-${rec.r}`)}" data-go="day" aria-label="${d} Desember, ${rec.r === "kept" ? "streak terjaga" : "freeze dipakai"}, mood ${mood.label}"><span class="cal-num">${rec.r === "freeze" ? ctx.icon("snowflake", "fill") : d}</span><span class="cal-mood">${ctx.icon(mood.icon, "fill")}</span></button>`;
        })];
        return `<div class="screen">${header}
          <div class="scroll pad stack has-nav">
            <section class="hist-stats">
              <div class="hist-stat"><p class="type-metric">${kept}</p><p class="type-footnote muted">hari terjaga</p></div>
              <div class="hist-stat"><p class="type-metric">${frozen}</p><p class="type-footnote muted">freeze dipakai</p></div>
              <div class="hist-stat"><p class="type-metric">${s.best}</p><p class="type-footnote muted">streak terbaik</p></div>
            </section>
            <section class="card cal">
              <div class="cal-dow">${["S", "S", "R", "K", "J", "S", "M"].map((d) => `<span>${d}</span>`).join("")}</div>
              <div class="cal-grid">${cells.join("")}</div>
              <div class="cal-legend type-footnote"><span><i class="cal-key is-kept"></i>Terjaga</span><span><i class="cal-key is-freeze"></i>Freeze</span><span><i class="cal-key"></i>Lewat</span></div>
            </section>
            <section class="notice is-freeze">${ctx.icon("snowflake", "fill")}<div><p class="type-callout">${s.freezeLeft} freeze tersisa minggu ini</p><p class="type-footnote muted">Satu freeze per minggu, dipakai otomatis kalau harimu kurang baik. Reset tiap Senin.</p></div></section>
          </div>${tabbar(ctx, "history")}</div>`;
      },
    },
    {
      id: "day", title: "Detail hari", group: "Riwayat", icon: "clock",
      description: "One day as a 24-hour budget: sleep estimate, activities, screen time and untracked hours, plus planned versus actual per activity.",
      notes: [
        "Activities are logged as durations, not clock times, so the day is shown as a 24-hour budget instead of a fake timeline.",
        "Untracked hours are shown openly with a hatch, which nudges better logging without a lecture.",
        "Planned versus actual uses an outline for the plan and a fill for reality: readable at a glance, no colors needed.",
      ],
      refs: ["Structured", "Notion"],
      render: (ctx) => {
        const y = ctx.store.yesterday;
        const act = y.acts.reduce((t, a) => t + a.spent, 0), scr = y.screenAll, free = 1440 - y.sleep - act - scr;
        const pc = (m) => ((m / 1440) * 100).toFixed(1);
        const mood = MOODS.find((m) => m.n === y.mood);
        const max = Math.max(...y.acts.map((a) => Math.max(a.plan, a.spent)));
        return `<div class="screen">
          ${appbar(ctx, ctx.fmt.date(daysAgo(1), "long"), "history", `<button type="button" class="icon-btn" data-toast="Bagikan belum ada di v1" aria-label="Bagikan">${ctx.icon("share-network")}</button>`)}
          <div class="scroll pad stack has-footer">
            <div class="day-chips"><span class="goal-pill is-ok">${ctx.icon("fire", "fill")}Streak terjaga</span><span class="goal-pill">${ctx.icon(mood.icon, "fill")}${mood.label}</span></div>
            <section class="card">
              <div class="section-head"><h2 class="type-headline">24 jam kemarin</h2><span class="type-footnote muted">dari HP + catatanmu</span></div>
              <div class="day-bar" role="img" aria-label="Tidur ${dur(y.sleep)}, aktivitas ${dur(act)}, layar ${dur(scr)}, belum tercatat ${dur(free)}">
                <span class="day-seg is-sleep" style="width:${pc(y.sleep)}%"></span><span class="day-seg is-act" style="width:${pc(act)}%"></span><span class="day-seg is-screen" style="width:${pc(scr)}%"></span><span class="day-seg is-free" style="width:${pc(free)}%"></span>
              </div>
              <ul class="day-legend">
                <li><i class="dot is-sleep"></i><span>Tidur <span class="muted">(perkiraan)</span></span><b>${dur(y.sleep)}</b></li>
                <li><i class="dot is-act"></i><span>Aktivitas</span><b>${dur(act)}</b></li>
                <li><i class="dot is-screen"></i><span>Layar</span><b>${dur(scr)}</b></li>
                <li><i class="dot is-free"></i><span>Belum tercatat</span><b>${dur(free)}</b></li>
              </ul>
            </section>
            <section class="card">
              <div class="section-head"><h2 class="type-headline">Rencana vs nyata</h2><span class="pva-key type-footnote muted"><i class="pva-k is-plan"></i>rencana <i class="pva-k is-real"></i>nyata</span></div>
              <ul class="pva">${y.acts.map((a) => `<li>
                <div class="pva-line"><span class="pva-name">${a.name}${a.star ? `<span class="act-star">${ctx.icon("star", "fill")}</span>` : ""}</span><span class="pva-num">${dur(a.spent)} <span class="muted">/ ${dur(a.plan)}</span></span></div>
                <div class="pva-bars"><span class="pva-plan" style="width:${((a.plan / max) * 100).toFixed(1)}%"></span><span class="pva-real" style="width:${((a.spent / max) * 100).toFixed(1)}%"></span></div>
              </li>`).join("")}</ul>
            </section>
            <section class="card">
              <div class="section-head"><h2 class="type-headline">Aplikasi dibatasi</h2><span class="type-footnote muted">semua aman</span></div>
              <ul class="limits">${y.apps.map((a) => limitRow(ctx, { name: a.name, icon: a.icon, used: a.m, limit: a.limit })).join("")}</ul>
            </section>
            <section class="journal">
              <div class="section-head"><h2 class="type-headline">Jurnal</h2>${ctx.icon(mood.icon, "fill")}</div>
              <p class="type-body journal-text">${y.journal}</p>
            </section>
          </div>
        </div>`;
      },
    },

    /* ===== Atur ===== */
    {
      id: "settings", title: "Atur", group: "Atur", icon: "gear-six",
      description: "App limits, notification thresholds, reminder times, the target age and privacy. Only settings people actually change.",
      states: [{ id: "default", label: "Atur" }, { id: "age", label: "Target usia", note: "The BPS average is the default and is named. A personal target is allowed, with no judgment." }],
      notes: [
        "Limits are editable inline from the same rows shown on Home, so the mental model is one list.",
        "Thresholds are toggle chips: 50, 80 and 100 percent. Turning 100 off is allowed but explained.",
        "Privacy row says plainly that recordings are deleted after saving. Trust is a feature here.",
        "Account sits at the top with the email it signs in with. Keluar is plain, not red: signing out loses nothing, the data stays on the account.",
      ],
      refs: ["Apple", "Material 3"],
      render: (ctx) => {
        const s = ctx.store;
        const body = `<div class="screen">
          <header class="home-top safe-top"><div class="home-hello"><h1 class="type-title">Atur</h1></div></header>
          <div class="scroll pad stack has-nav">
            <section>
              <h2 class="type-caption set-label">Akun</h2>
              <ul class="card set-list">
                <li><div class="set-row"><span class="avatar-initial" aria-hidden="true">${ctx.esc(s.user.name.charAt(0))}</span><span class="set-name set-account"><span>${ctx.esc(s.user.full)}</span><span class="set-val">${ctx.esc(s.user.email)}</span></span></div></li>
                <li><button type="button" class="set-row" data-action="signOut">${ctx.icon("sign-out")}<span class="set-name">Keluar</span></button></li>
              </ul>
            </section>
            <section>
              <h2 class="type-caption set-label">Batas aplikasi</h2>
              <ul class="card set-list">${s.limits.map((a) => `<li><button type="button" class="set-row" data-toast="Membuka pilihan menit untuk ${a.name}"><span class="app-tile is-sm">${ctx.icon(a.icon, "fill")}</span><span class="set-name">${a.name}</span><span class="set-val">${a.limit} menit</span>${ctx.icon("caret-right")}</button></li>`).join("")}
                <li><button type="button" class="set-row" data-go="limits">${ctx.icon("plus")}<span class="set-name">Tambah aplikasi</span>${ctx.icon("caret-right")}</button></li></ul>
            </section>
            <section>
              <h2 class="type-caption set-label">Kabari saya di</h2>
              <div class="card set-pad"><div class="thresholds">${[50, 80, 100].map((t) => `<button type="button" class="${ctx.cx("dur-chip", s.thresholds.includes(t) && "is-on")}" data-toggle aria-pressed="${s.thresholds.includes(t)}">${t}%</button>`).join("")}</div><p class="type-footnote muted">Notifikasi dari aplikasi yang sama saling menggantikan, jadi tidak menumpuk.</p></div>
            </section>
            <section>
              <h2 class="type-caption set-label">Pengingat</h2>
              <ul class="card set-list">
                <li><div class="set-row">${ctx.icon("sun-horizon")}<span class="set-name">Rencana pagi</span><button type="button" class="set-time" data-toast="Membuka pemilih jam">${s.reminders.morning}</button><button type="button" class="switch is-on" data-toggle aria-pressed="true" aria-label="Pengingat pagi"></button></div></li>
                <li><div class="set-row">${ctx.icon("moon-stars")}<span class="set-name">Rekap malam</span><button type="button" class="set-time" data-toast="Membuka pemilih jam">${s.reminders.night}</button><button type="button" class="switch is-on" data-toggle aria-pressed="true" aria-label="Pengingat malam"></button></div></li>
              </ul>
            </section>
            <section>
              <h2 class="type-caption set-label">Saldo waktu</h2>
              <ul class="card set-list">
                <li><button type="button" class="set-row" data-state="age">${ctx.icon("hourglass-medium")}<span class="set-name">Target usia</span><span class="set-val">${s.targetAge === 72 ? "72, rata-rata BPS" : `${s.targetAge} tahun`}</span>${ctx.icon("caret-right")}</button></li>
                <li><div class="set-row">${ctx.icon("eye-slash")}<span class="set-name">Sembunyikan saldo saat dibuka</span><button type="button" class="${ctx.cx("switch", s.hidden && "is-on")}" data-action="toggleBalance" aria-pressed="${s.hidden}" aria-label="Sembunyikan saldo"></button></div></li>
              </ul>
            </section>
            <section>
              <h2 class="type-caption set-label">Data dan privasi</h2>
              <ul class="card set-list">
                <li><div class="set-row is-info">${ctx.icon("shield-check")}<span class="set-name">Rekaman suara dihapus setelah rekap disimpan</span></div></li>
                <li><button type="button" class="set-row" data-toast="Ekspor dimulai. File CSV tersimpan di folder Unduhan.">${ctx.icon("download-simple")}<span class="set-name">Ekspor data</span>${ctx.icon("caret-right")}</button></li>
                <li><button type="button" class="set-row is-danger" data-toast="Akan meminta konfirmasi dulu (tidak ada di mockup)">${ctx.icon("trash")}<span class="set-name">Hapus semua data</span></button></li>
              </ul>
            </section>
          </div>${tabbar(ctx, "settings")}`;
        const age = ctx.is("age") ? sheet(ctx, `
            <h2 class="type-title">Target usia</h2>
            <p class="type-body muted">Saldo waktu dihitung sampai usia ini. Default-nya rata-rata harapan hidup Indonesia dari BPS.</p>
            <div class="age-opts" role="radiogroup" aria-label="Target usia">${[[72, "72", "Rata-rata BPS"], [75, "75", "Sedikit di atas rata-rata"], [80, "80", "Target pribadi"]].map(([v, n, l]) => `<button type="button" class="${ctx.cx("age-opt", s.targetAge === v && "is-on")}" data-toggle data-toggle-group="age" data-age="${v}" aria-pressed="${s.targetAge === v}"><span class="type-title">${n}</span><span class="type-footnote muted">${l}</span></button>`).join("")}</div>
            <button type="button" class="btn btn-primary btn-block" data-action="saveAge">Simpan</button>`, "Target usia") : "";
        return `${body}${age}</div>`;
      },
    },
  ];

  /* ---------- actions ---------- */
  const actions = {
    toggleBalance(ctx) {
      ctx.store.hidden = !ctx.store.hidden;
      if (ctx.screen === "home" && ctx.is("hidden")) { ctx.store.hidden = false; ctx.setState("default"); return; }
      ctx.rerender();
    },
    tickActivity(ctx, el) {
      const a = ctx.store.activities.find((x) => x.id === el.dataset.id);
      if (!a) return;
      if (a.done) {
        const prev = a.spent;
        a.done = false; a.spent = 0; ctx.rerender();
        ctx.toast(`${a.name} batal dicentang`, { icon: "arrow-counter-clockwise", action: "Urungkan", onAction: () => { a.done = true; a.spent = prev; ctx.rerender(); } });
        return;
      }
      ctx.store.ticking = a.id;
      ctx.setState("tick");
    },
    confirmTick(ctx, el) {
      const a = ctx.store.activities.find((x) => x.id === el.dataset.id);
      if (!a) return;
      const sheetEl = el.closest(".sheet");
      const picked = pickedMinutes(sheetEl, a.plan);
      showDurError(sheetEl, picked.error);
      if (picked.error) return;
      a.spent = picked.minutes;
      a.done = true;
      ctx.store.pop = a.id;
      ctx.setState("default");
      ctx.store.pop = null;
      const left = ctx.store.activities.filter((x) => x.star && !x.done).length;
      ctx.toast(left ? `${a.name}: ${dur(a.spent)} tercatat. ${left} bintang lagi.` : "Semua bintang selesai. Tinggal jaga batas sampai malam.", { icon: left ? "check-circle" : "fire" });
    },
    openActivity(ctx, el) {
      ctx.store.selected = el.dataset.id;
      ctx.setState("actions");
    },
    deleteActivity(ctx, el) {
      const list = ctx.store.activities;
      const i = list.findIndex((x) => x.id === el.dataset.id);
      if (i < 0) return;
      const [a] = list.splice(i, 1);
      ctx.setState("default");
      ctx.toast(`${a.name} dihapus`, { icon: "trash", action: "Urungkan", duration: 5000, onAction: () => { list.splice(i, 0, a); ctx.rerender(); } });
    },
    toggleRepeat(ctx, el) {
      el.closest("form").classList.toggle("is-repeat", el.classList.contains("is-on"));
    },
    pickRepeat(ctx, el) {
      el.closest("form").querySelector(".repeat-hint").textContent = repeatHint(el.dataset.days.split(",").map(Number));
    },
    addActivity(ctx, form) {
      const { name: raw, time } = ctx.formData(form);
      const name = String(raw || "").trim();
      if (!name) { ctx.setState("add-error"); return; }
      const picked = pickedMinutes(form, 30);
      showDurError(form, picked.error);
      if (picked.error) return;
      const repeat = form.classList.contains("is-repeat") ? REPEATS.find((r) => r.label === form.querySelector(".seg.is-on")?.textContent) || REPEATS[0] : null;
      const star = form.querySelector('.switch.is-on[aria-label="Beri bintang"]');
      if (repeat && !repeat.days.includes(isoToday())) {
        const next = repeat.days.find((d) => d > isoToday()) || repeat.days[0];
        ctx.setState("default");
        ctx.toast(`${name} jadi rutinitas ${repeat.label}. Muncul pertama hari ${DAY_NAMES[next]}.`, { icon: "repeat" });
        return;
      }
      ctx.store.activities.push({ id: "n" + Date.now(), name, icon: "sparkle", plan: picked.minutes, spent: 0, done: false, star: !!star, repeat: repeat ? repeat.label : "", time: time || "" });
      ctx.setState("default");
      ctx.toast(repeat ? `${name} ditambahkan, berulang ${repeat.label.toLowerCase()}` : `${name} ditambahkan`, { icon: "check-circle" });
    },
    savePlan(ctx) {
      ctx.setState("saved");
    },
    closePlan(ctx) {
      ctx.go("home", "default", { anim: "pop" });
      ctx.toast("3 aktivitas tersimpan. Semangat, Dimas.", { icon: "check-circle" });
    },
    saveCheckin(ctx) {
      ctx.store.activities.forEach((a) => { if (a.star && !a.done) { a.done = true; a.spent = a.id === "a3" ? 40 : a.plan; } });
      ctx.store.mood = 4;
      ctx.go("home", "done", { anim: "pop" });
    },
    saveMood(ctx, el) {
      ctx.store.mood = Number(el.dataset.mood);
      const m = MOODS.find((x) => x.n === ctx.store.mood);
      const allStars = ctx.store.activities.filter((a) => a.star).every((a) => a.done);
      if (ctx.screen !== "home") ctx.go("home", allStars ? "done" : "night"); else ctx.setState(allStars ? "done" : "night");
      ctx.toast(`Mood "${m.label}" tersimpan`, { icon: m.icon });
    },
    graceYes(ctx) {
      if (ctx.screen !== "home") ctx.go("home", "default"); else ctx.setState("default");
      ctx.toast("Baca buku tercatat untuk kemarin (30m). Streak aman.", { icon: "fire" });
    },
    graceNo(ctx) {
      ctx.store.freezeLeft = 0;
      if (ctx.screen !== "home") ctx.go("home", "default"); else ctx.setState("default");
      ctx.toast(`Oke. Freeze minggu ini dipakai, streak tetap ${ctx.store.streak} hari.`, { icon: "snowflake" });
    },
    submitLife(ctx, form) {
      const f = ctx.formData(form);
      const y = Number(f.yyyy), m = Number(f.mm), d = Number(f.dd);
      if (!y || !m || !d || y > new Date().getFullYear() || m > 12 || d > 31) { ctx.setState("error"); return; }
      ctx.store.user.birth = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      ctx.go("reveal");
    },
    togglePassword(ctx, el) {
      const input = el.parentElement.querySelector("input");
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      el.setAttribute("aria-pressed", String(show));
      el.setAttribute("aria-label", show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
      el.innerHTML = ctx.icon(show ? "eye-slash" : "eye");
    },
    submitSignup(ctx, form) {
      const f = ctx.formData(form);
      if (String(f.password || "").length < 8) { ctx.setState("password-short"); return; }
      if (f.name) ctx.store.user.name = String(f.name).trim();
      ctx.setState("loading");
      setTimeout(() => {
        ctx.go("permissions");
        ctx.toast(`Akun dibuat. Halo, ${ctx.store.user.name}.`, { icon: "check-circle" });
      }, 800);
    },
    submitSignin(ctx, form) {
      const f = ctx.formData(form);
      if (!f.email || !f.password) { ctx.setState("error"); return; }
      ctx.setState("loading");
      setTimeout(() => {
        ctx.go("home", "default", { anim: "fade" });
        ctx.toast(`Selamat datang kembali, ${ctx.store.user.name}.`, { icon: "hand-waving" });
      }, 800);
    },
    signOut(ctx) {
      ctx.go("welcome", null, { anim: "fade" });
      ctx.toast("Kamu sudah keluar. Datamu tetap aman di akun.", { icon: "sign-out" });
    },
    saveAge(ctx, el) {
      const pick = el.closest(".sheet").querySelector(".age-opt.is-on");
      if (pick) ctx.store.targetAge = Number(pick.dataset.age);
      ctx.setState("default");
      ctx.toast(`Saldo waktu dihitung sampai usia ${ctx.store.targetAge}`, { icon: "hourglass-medium" });
    },
  };

  /* ---------- config ---------- */
  return {
    meta: { name: "Luang", tagline: "Lihat ke mana waktumu pergi, dan berapa yang tersisa", platform: "mobile", device: "android", currency: "IDR", locale: "id-ID", theme: "light", startView: "overview" },
    fonts: ["https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400..900&family=Plus+Jakarta+Sans:wght@400..800&display=swap"],
    brief: {
      summary: "Luang treats time like money: the home screen shows your remaining awake hours as a balance, today's app limits as spending bars, and the day's activities you plan and recap by voice. The design is a confident banking app for your time: one big number, honest bars, a clear finish line each night.",
      audience: "Indonesian students and early-career workers, 18 to 35, who lose hours to TikTok, Instagram and YouTube. They glance at Luang several times a day one-handed, plan in the morning in 20 seconds and recap at night in 30.",
      personality: ["Confident", "Honest", "A little playful"],
      principles: [
        { title: "One balance, read in a second", body: "The remaining awake hours are the hero, like a bank balance, with an eye to hide it. Everything else on Home supports that number." },
        { title: "Honest, never shaming", body: "Phone data wins over memory, and the gap is explained kindly. Over-limit is coral with a word and an icon, never a red alarm or a guilt notification." },
        { title: "Talk, then confirm", body: "Voice removes effort, a review screen keeps control. AI never saves anything the user has not seen." },
        { title: "Lime means good time", body: "Lime marks the primary action and time spent on purpose (done ticks, activity bars, kept days). Limit states use their own teal, amber and coral." },
        { title: "A day has an end", body: "The day closes at 03.00, the streak settles at 12.00, and 'Hari ini beres' tells you to put the phone down." },
      ],
      loop: [
        { title: "Cue", body: "A morning reminder at the user's time asks what today is for, with a Rencanakan button right in the notification.", screen: "notifs", state: "reminders" },
        { title: "Action", body: "Say the plan in 20 seconds; AI builds timed activities and asks for a quick confirm.", screen: "voice-plan", state: "review" },
        { title: "Reward", body: "Ticking logs real time in one tap, the spend bar fills with lime, and the night ends with 'Hari ini beres' and streak +1.", screen: "home", state: "done" },
        { title: "Investment", body: "Recurring activities, moods and journal entries build a history calendar that makes tomorrow's plan faster.", screen: "history", state: "default" },
      ],
      references: [
        { name: "Cash App", file: "designs/cashapp.design.md", borrowed: "The huge tabular balance with tight tracking and high contrast. Shifted from money green to lime on ink, with an open font (Schibsted Grotesk) instead of Cash Sans." },
        { name: "Duolingo", file: "designs/duolingo.design.md", borrowed: "Streak chip in the header, freeze as a safety net and one short celebration at the finish line. Toned down: no XP, no leagues, no daily fireworks." },
        { name: "Apple", file: "designs/apple.design.md", borrowed: "Grouped settings lists, generous touch targets and calm whitespace, translated to Material 3 on Android." },
        { name: "Notion", file: "designs/notion.design.md", borrowed: "Quiet list geometry for activities: icon tile, name, meta, one trailing value." },
      ],
      research: [
        { title: "Screen-time apps either nag or get ignored", body: "Opal users find gamification overcomplicated, while Android's Digital Wellbeing is easy to ignore. Luang sits between: one balance and three bars, no gems.", source: "https://makeheadway.com/blog/opal-app-review/" },
        { title: "Day planners hide the gaps", body: "Structured reviewers ask to see the whole day including gaps. Luang's day view shows untracked hours openly.", source: "https://apps.apple.com/app/id1499198946" },
        { title: "Voice journaling must never lose a recording", body: "Rosebud reviews report lost recordings when transcription stalled. Luang keeps audio on the phone until the review is saved.", source: "https://www.fastcompany.com/91167593/rosebud-ai-journaling-app-writing-partner" },
        { title: "Material 3 Expressive is stable", body: "Compose Material 3 Expressive (floating FABs, wavy progress, spring motion) is stable for Android apps as of December 2026.", source: "https://www.androidheadlines.com/2026/12/compose-material-3-expressive-stable-material-2-deprecated.html" },
        { title: "BPS life expectancy is 74,47 years (2025)", body: "The PRD uses about 72. The newer BPS method reports 74,47 for 2025. Which number to show is an open question.", source: "https://ekonomi.bisnis.com/read/20251105/9/1926368/usia-harapan-hidup-warga-ri-naik-pengeluaran-per-kapita-rp128-juta" },
      ],
      hero: ["home", "voice-plan", "day"],
    },
    tokens: {
      colors: [
        { token: "background", name: "Background", group: "Surfaces", light: "#F3F3EF", dark: "#0E0F12", usage: "App canvas" },
        { token: "surface", name: "Surface", group: "Surfaces", light: "#FFFFFF", dark: "#18191D", usage: "Cards, rows, sheets, navigation bar" },
        { token: "surface-2", name: "Surface sunken", group: "Surfaces", light: "#E9E9E3", dark: "#24252B", usage: "Tracks, icon tiles, skeletons, sleep segment" },
        { token: "border", name: "Border", group: "Surfaces", light: "#DEDED7", dark: "#2E2F36", usage: "Hairlines, outlines, chip borders" },
        { token: "control", name: "Control outline", group: "Surfaces", light: "#83858C", dark: "#73767E", usage: "Unchecked check circles and switch tracks, 3:1 on surface" },
        { token: "text", name: "Text", group: "Text", light: "#15161A", dark: "#F2F2EE", usage: "Primary text and icons" },
        { token: "text-muted", name: "Text muted", group: "Text", light: "#5C5F67", dark: "#A3A6AE", usage: "Meta, captions, helper text" },
        { token: "primary", name: "Lime", group: "Brand", light: "#C6F24E", dark: "#C6F24E", usage: "Primary buttons, FAB, done checks, the balance number on ink" },
        { token: "on-primary", name: "On lime", group: "Brand", light: "#15161A", dark: "#15161A", usage: "Text and icons on lime" },
        { token: "primary-soft", name: "Lime soft", group: "Brand", light: "#EAF6CC", dark: "#283212", usage: "Selected chips, nav indicator, kept days" },
        { token: "primary-ink", name: "Lime ink", group: "Brand", light: "#4A6A00", dark: "#D2F56F", usage: "Lime as text or graphics on light surfaces: links, activity bars, stars" },
        { token: "hero", name: "Ink", group: "Brand", light: "#15161A", dark: "#1F2126", usage: "Balance card and notification shade" },
        { token: "on-hero", name: "On ink", group: "Brand", light: "#F4F5F0", dark: "#F4F5F0", usage: "Text on the balance card" },
        { token: "hero-muted", name: "On ink muted", group: "Brand", light: "#A6A9B1", dark: "#A6A9B1", usage: "Secondary text on the balance card" },
        { token: "safe", name: "Safe", group: "Limits", light: "#0B8573", dark: "#3CD3BA", usage: "Limit bar under 80%" },
        { token: "warn", name: "Warning", group: "Limits", light: "#A66700", dark: "#F3B746", usage: "Limit bar from 80%" },
        { token: "over", name: "Over", group: "Limits", light: "#C9452F", dark: "#FF8B76", usage: "Limit bar at 100% and over" },
        { token: "screen", name: "Screen time", group: "Limits", light: "#5A6372", dark: "#909AAA", usage: "Scroll time in the spend bar and day view" },
        { token: "freeze", name: "Freeze", group: "Feedback", light: "#2F6FD0", dark: "#7FB0FF", usage: "Streak freeze icon and notice only" },
        { token: "freeze-soft", name: "Freeze soft", group: "Feedback", light: "#E3EDFB", dark: "#1A2638", usage: "Freeze notice background" },
        { token: "danger", name: "Danger", group: "Feedback", light: "#B3352B", dark: "#FF7D6E", usage: "Field errors and destructive actions" },
      ],
      contrast: [
        ["text", "background"], ["text-muted", "background"], ["text-muted", "surface"], ["on-primary", "primary"],
        ["primary-ink", "surface"], ["on-hero", "hero"], ["hero-muted", "hero"], ["primary", "hero", "large"],
        ["control", "surface", "ui"], ["safe", "surface", "ui"], ["warn", "surface", "ui"], ["over", "surface", "ui"],
        ["screen", "surface", "ui"], ["freeze", "freeze-soft", "ui"], ["text", "freeze-soft"], ["danger", "surface"], ["text", "primary-soft"],
      ],
      fonts: {
        display: '"Schibsted Grotesk", "Plus Jakarta Sans", system-ui, sans-serif',
        body: '"Plus Jakarta Sans", system-ui, "Segoe UI", Roboto, sans-serif',
      },
      type: [
        { token: "balance", font: "display", size: 52, weight: 800, line: 1, tracking: -0.04, features: '"tnum"', usage: "The awake-hours balance", sample: "270.284" },
        { token: "display", font: "display", size: 32, weight: 800, line: 1.08, tracking: -0.03, usage: "Onboarding headlines" },
        { token: "title", font: "display", size: 24, weight: 750, line: 1.15, tracking: -0.02, usage: "Screen and sheet titles" },
        { token: "metric", font: "display", size: 28, weight: 800, line: 1, tracking: -0.03, features: '"tnum"', usage: "Stat numbers in Riwayat", sample: "19" },
        { token: "headline", font: "body", size: 17, weight: 700, line: 1.3, tracking: -0.01, usage: "Section and card titles" },
        { token: "body", font: "body", size: 16, weight: 450, line: 1.5, usage: "Reading text, transcripts, journal" },
        { token: "callout", font: "body", size: 15, weight: 600, line: 1.35, usage: "Rows, buttons, chips" },
        { token: "footnote", font: "body", size: 13, weight: 500, line: 1.4, usage: "Meta, helper and error text" },
        { token: "caption", font: "body", size: 11, weight: 700, line: 1.2, tracking: 0.06, transform: "uppercase", usage: "Overlines and nav labels" },
      ],
      space: [4, 8, 12, 16, 20, 24, 32, 40, 48],
      radius: [
        { token: "xs", value: 4, usage: "Bars, calendar cells inner, skeleton lines" },
        { token: "sm", value: 12, usage: "Icon tiles, calendar cells, inputs" },
        { token: "md", value: 20, usage: "Cards, FAB, notifications" },
        { token: "lg", value: 28, usage: "Balance card and bottom sheets" },
        { token: "pill", value: 999, usage: "Buttons, chips, checks, switches, nav indicator" },
      ],
      shadow: [
        { token: "card", light: "0 1px 2px rgba(21, 22, 26, 0.05), 0 4px 14px rgba(21, 22, 26, 0.04)", dark: "0 0 0 1px rgba(255, 255, 255, 0.05)", usage: "Resting cards and rows" },
        { token: "float", light: "0 10px 28px -6px rgba(21, 22, 26, 0.22)", dark: "0 12px 32px -6px rgba(0, 0, 0, 0.7)", usage: "FAB, sheets, toasts" },
      ],
      motion: [
        { token: "fast", duration: 120, easing: "cubic-bezier(0.2, 0, 0, 1)", usage: "Press states, toggles, chips" },
        { token: "base", duration: 280, easing: "cubic-bezier(0.05, 0.7, 0.1, 1)", usage: "Sheets, screen transitions (M3 emphasized decelerate)" },
        { token: "celebrate", duration: 640, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", usage: "Tick pop and finish line, once per action" },
        { token: "listen", duration: 1600, easing: "linear", usage: "Wavy listening line and mic pulse while recording" },
      ],
    },
    data,
    screens,
    flows: [
      { id: "first-run", title: "Pertama kali", description: "Install to the aha (the balance reveal) in under a minute, an account to keep it, then real limits from real usage, then the first plan.", steps: ["welcome", { screen: "life", state: "filled" }, "reveal", { screen: "signup", state: "filled" }, { screen: "permissions", state: "granted" }, "limits", { screen: "home", state: "plan" }] },
      { id: "returning", title: "Masuk lagi", description: "A returning user on a new phone: sign in from the welcome screen, recover from a wrong password, land on Home. Signing out from Atur goes back to the welcome screen.", steps: ["welcome", { screen: "signin", state: "filled" }, { screen: "signin", state: "error" }, { screen: "signin", state: "loading" }, "home", "settings"] },
      { id: "voice-plan", title: "Rencana lewat suara", description: "One planning conversation: you talk, Luang asks about routines, you answer, confirm the draft, and the voice screen closes.", steps: ["home", { screen: "voice-plan", state: "listening" }, { screen: "voice-plan", state: "thinking" }, { screen: "voice-plan", state: "asking" }, { screen: "voice-plan", state: "answering" }, { screen: "voice-plan", state: "drafting" }, { screen: "voice-plan", state: "review" }, { screen: "voice-plan", state: "saved" }, "home"] },
      { id: "daily", title: "Satu hari", description: "Morning cue, voice plan, a tick during the day, a limit alert, the night recap and the finish line.", steps: [{ screen: "notifs", state: "reminders" }, { screen: "voice-plan", state: "listening" }, { screen: "voice-plan", state: "review" }, "home", { screen: "home", state: "tick" }, { screen: "notifs", state: "limits" }, { screen: "home", state: "night" }, { screen: "checkin", state: "listening" }, { screen: "checkin", state: "review" }, { screen: "home", state: "done" }] },
      { id: "safety", title: "Lupa dan bangkit", description: "The safety nets: grace window, freeze, one-tap mood, history and a fresh start.", steps: [{ screen: "notifs", state: "grace" }, { screen: "home", state: "grace" }, { screen: "home", state: "over" }, { screen: "home", state: "mood" }, "history", "day", { screen: "home", state: "welcome-back" }] },
    ],
    actions,
    components: [
      { name: "Balance card", description: "Ink card with the lime balance, the eye toggle and today's spend bar. Same in light and dark (ink lifts slightly in dark).", stageStyle: "display:block", html: (ctx) => `<div style="max-width:380px">${balanceCard(ctx, { awake: 470, acts: 215, screen: 77, live: false })}</div>`, notes: ["The number uses tabular figures so it does not jitter as it updates.", "Hidden state replaces digits with dots and keeps the unit, like a bank app."] },
      { name: "Limit bar", description: "One row per limited app. Teal under 80%, amber from 80%, coral at 100%, always with an icon and a word.", stageStyle: "display:block", html: (ctx) => `<ul class="limits" style="max-width:380px">${limitRow(ctx, { name: "YouTube", icon: "youtube-logo", used: 22, limit: 60 })}${limitRow(ctx, { name: "TikTok", icon: "tiktok-logo", used: 24, limit: 30 })}${limitRow(ctx, { name: "Instagram", icon: "instagram-logo", used: 49, limit: 45 })}</ul>` },
      { name: "Activity row", description: "Check on the left (48 dp), icon tile, name with star, meta, trailing time. Done rows show logged time.", stageStyle: "display:block", html: (ctx) => `<ul class="acts" style="max-width:380px">${actRow(ctx, data.activities[1], false)}${actRow(ctx, data.activities[0], false)}${actRow(ctx, data.activities[4], false)}</ul>` },
      { name: "Duration chips", description: "Opened by every tick. Pre-selected with the planned or last-used time.", stageStyle: "display:block", html: (ctx) => `<div style="max-width:380px">${durChips(ctx, 30, "demo")}</div>` },
      { name: "Streak and goal", description: "Streak chip in the header; the two streak conditions as pills; the freeze notice.", stageStyle: "display:block", html: (ctx) => `<div class="stack" style="max-width:380px">${streakChip(ctx, 12, false)}${goalStrip(ctx, data.activities, withUsage(ctx, "day"))}<section class="notice is-freeze">${ctx.icon("snowflake", "fill")}<div><p class="type-callout">1 freeze tersisa minggu ini</p><p class="type-footnote muted">Dipakai otomatis kalau harimu kurang baik.</p></div></section></div>` },
      { name: "Voice", description: "Idle and listening orb, the wavy line, and the extended FAB that changes label by time of day.", html: (ctx) => `${voiceOrb(ctx, { listening: false, size: "md" })}${voiceOrb(ctx, { listening: true, size: "md" })}<span class="fab is-static">${ctx.icon("microphone", "fill")}<span>Rencanakan hari</span></span><span class="fab is-static is-night">${ctx.icon("waveform", "fill")}<span>Cerita hari ini</span></span>` },
      { name: "Text field", description: "Label above, 52 dp input, help or error below. Password fields get an eye toggle. Errors add a danger border, an icon and a sentence that says what to do.", stageStyle: "display:block", html: (ctx) => `<div class="stack" style="max-width:380px">${textField(ctx, { name: "demo-email", label: "Email", type: "email", placeholder: "nama@email.com" })}${textField(ctx, { name: "demo-pw", label: "Kata sandi", type: "password", value: "waktuku2026", help: "Minimal 8 karakter." })}${textField(ctx, { name: "demo-err", label: "Kata sandi", type: "password", value: "luang", error: "Kurang 3 karakter lagi. Minimal 8 karakter." })}</div>` },
      { name: "Mood picker", description: "Five faces with words, so mood is never read from color or face alone.", stageStyle: "display:block", html: (ctx) => `<div style="max-width:380px">${moodPicker(ctx, 4, false)}</div>` },
      { name: "Buttons", description: "Pill, 52 dp. Lime primary (one per screen), tonal, outline and ghost.", html: (ctx) => `<button type="button" class="btn btn-primary">Simpan rekap</button><button type="button" class="btn btn-tonal">Lanjut</button><button type="button" class="btn btn-outline">${ctx.icon("arrow-counter-clockwise")}Ulangi</button><button type="button" class="btn btn-ghost">${ctx.icon("keyboard")}Ketik saja</button>` },
      { name: "Year grid", description: "One square per year to the target age. Used in the reveal only, never on Home.", stageStyle: "display:block", html: (ctx) => `<div style="max-width:340px">${lifeGrid(ctx, 25, 72, false)}</div>` },
    ],
  };
})();
