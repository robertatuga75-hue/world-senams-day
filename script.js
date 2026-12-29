/* =====================================================
   SETTINGS
   WHATSAPP_NUMBER: where "Send my answers" goes.
   Use country code, no + or spaces, e.g. "233241234567".
   Leave "" and it uses her phone's share menu / copy instead.
   ===================================================== */
const WHATSAPP_NUMBER = "";
const HIS_NAME = "Robert";

/* =====================================================
   MEMORIES (photos + videos)
   stage: which stop it appears in (2, 3 or 4)
   type: "image" or "video"   |  poster: preview image for videos
   stamp: short title on the round stamp  |  place: small line under it
   caption: what she reads when she flips the card
   ===================================================== */
const memories = [
  { stage: 2, type: "image", src: "images/vc.jpg", stamp: "First video call", place: "The very first",
    caption: "Our first video call. You didn’t want to show your face here, but I was happy anyway." },
  { stage: 2, type: "image", src: "images/ice-cream.jpg", stamp: "First date", place: "Ice cream",
    caption: "Our first date. Ice cream. I’d still pick this over any fancy dinner." },
  { stage: 2, type: "image", src: "images/first-photo.jpg", stamp: "First picture", place: "Together",
    caption: "Our first picture together, and you still didn’t want to show your face 😂" },

  { stage: 3, type: "video", src: "videos/first-meal.mp4", poster: "images/first-meal-poster.jpg", loop: true,
    stamp: "First meal", place: "Cooked by Mrs",
    caption: "My first meal cooked by Mrs. I’m still not over it." },
  { stage: 3, type: "video", src: "videos/tiktok.mp4", poster: "images/tiktok-poster.jpg",
    stamp: "First trend", place: "TikTok",
    caption: "The first TikTok trend we tried." },
  { stage: 3, type: "video", src: "videos/winning.mp4", poster: "images/winning-poster.jpg",
    stamp: "She’s winning", place: "I’m not okay",
    caption: "I hated the fact that she was winning me here 😂" },
  { stage: 3, type: "video", src: "videos/no-comments.mp4", poster: "images/no-comments-poster.jpg", loop: true,
    stamp: "No comments", place: "None",
    caption: "No comments here." },

  { stage: 4, type: "image", src: "images/love-this.jpg", stamp: "Love this one", place: "So much",
    caption: "I love this picture so much." },
  { stage: 4, type: "image", src: "images/moments.jpg", stamp: "Moments like this", place: "My favourite",
    caption: "Moments like this are my favourite." }
];

/* =====================================================
   QUESTIONS (one list per stop)
   Multiple choice: { q, options:[...], answer: index of the right one (starts at 0), right, wrong }
   Open question  : { q, open: true, placeholder, right }
   Open answers are saved so she can send them to you at the end.
   Check that every "answer" is actually correct!
   ===================================================== */
const quiz = {
  1: [
    { q: "On a later movie night, what did we use to light up the wall?",
      options: ["The TV", "A projector", "Candles", "Phone flashlights"], answer: 1,
      right: "Correct. Shadows on the wall and everything 🦋", wrong: "Not quite. Think about what made the shadows." }
  ],
  2: [
    { q: "What was our first date?",
      options: ["Dinner", "A movie", "Ice cream", "A walk"], answer: 2,
      right: "Yes! Simple and perfect 🍦", wrong: "Nope. Hint: it melts." },
    { q: "In our first picture together, what did you do?",
      options: ["Posed perfectly", "Hid your face", "Closed your eyes", "Made a funny face"], answer: 1,
      right: "Guilty 🙈", wrong: "Try again. Check the picture." }
  ],
  3: [
    { q: "Who cooked my first meal?",
      options: ["Me", "You", "A restaurant", "My mum"], answer: 1,
      right: "You did, and it was amazing 😌", wrong: "Wrong, and a bit insulting 😂" },
    { q: "Who was winning that game?",
      options: ["Me", "You 😌", "Nobody", "The game was rigged"], answer: 1,
      right: "Of course it was you.", wrong: "Be honest now 😂" }
  ],
  4: [
    { q: "What’s one small moment with me that you’d keep forever?",
      open: true, placeholder: "Type your answer…",
      right: "Saved. I’ll be keeping that one too 🖤" }
  ],
  5: [
    { q: "Say anything back. One line is enough.",
      open: true, placeholder: "Type it here…",
      right: "Thank you. I’ll read it slowly 🖤" }
  ]
};

/* ================= below is the code, no need to edit ================= */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const TOTAL = 6;
const answers = [];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const stageEl = n => document.getElementById("stage" + n);
const stageTitle = n => stageEl(n).dataset.title.replace("&amp;", "&");
let unlocked = 0, done = 0;

/* ---- memory cards ---- */
memories.forEach((m, i) => {
  const host = $(`[data-media="${m.stage}"]`); if (!host) return;
  const card = el("div", "memory");
  card.style.setProperty("--tilt", ((i % 2 ? 1 : -1) * (1 + (i % 3) * 0.7)) + "deg");
  const media = m.type === "video"
    ? `<video src="${m.src}" ${m.poster ? `poster="${m.poster}"` : ""} controls playsinline preload="metadata" ${m.loop ? "loop" : ""}></video>`
    : `<img src="${m.src}" alt="${m.stamp}" loading="lazy">`;
  card.innerHTML = `
    <div class="inner">
      <div class="face front">
        <div class="photo ${m.type}">${media}<span class="missing-note">Add this file:<br>${m.src}</span></div>
        <div class="stamp"><b>${m.stamp}</b><i>${m.place}</i></div>
      </div>
      <div class="face back"><p>${m.caption}</p></div>
    </div>
    <button class="flip" type="button" aria-label="Flip memory">flip</button>`;
  card.querySelector("img, video").addEventListener("error", () => card.querySelector(".photo").classList.add("missing"), true);
  const toggle = () => card.classList.toggle("flipped");
  card.querySelector(".flip").addEventListener("click", e => { e.stopPropagation(); toggle(); });
  card.addEventListener("click", e => { if (e.target.tagName !== "VIDEO") toggle(); });
  host.appendChild(card);
});

/* ---- journey bar ---- */
const track = $("#track");
for (let n = 1; n <= TOTAL; n++) {
  const b = el("button", "dot", n); b.type = "button"; b.dataset.n = n; b.disabled = true;
  b.setAttribute("aria-label", "Stop " + n);
  b.addEventListener("click", () => go(stageEl(n)));
  track.appendChild(b);
}
function refreshBar() {
  $$(".dot").forEach(d => {
    const n = +d.dataset.n;
    d.disabled = n > unlocked;
    d.classList.toggle("done", n <= done);
    d.classList.toggle("current", n === unlocked);
    d.textContent = n <= done ? "♥" : n;
  });
  $("#where").textContent = unlocked ? `Stop ${unlocked} of ${TOTAL}: ${stageTitle(unlocked)}` : "";
}
function go(node) { node.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); }

/* ---- unlocking stops ---- */
function unlock(n) {
  const s = stageEl(n); if (!s) return;
  s.hidden = false; unlocked = n; refreshBar();
  if (n === 1) runQuiz(1); // quiz builds when stop opens
  if (n > 1) runQuiz(n);
  if (n === TOTAL) { buildPassport(); if (!reduceMotion) butterflies(14); }
  setTimeout(() => go(s), 60);
}

/* ---- questions ---- */
function runQuiz(n) {
  const host = $(`[data-quiz="${n}"]`); const list = quiz[n];
  if (!host || !list || host.dataset.started) return;
  host.dataset.started = "1";
  let i = 0;
  const show = () => {
    host.innerHTML = "";
    const item = list[i]; const card = el("div", "qcard");
    card.appendChild(el("p", "qcount", `Question ${i + 1} of ${list.length}`));
    card.appendChild(el("h3", "q", item.q));
    const msg = el("p", "msg"); msg.setAttribute("aria-live", "polite");

    const next = (given) => {
      answers.push({ stage: n, q: item.q, a: given });
      i++;
      if (i < list.length) setTimeout(show, 900); else setTimeout(() => earned(n, host), 900);
    };

    if (item.open) {
      const ta = el("textarea"); ta.rows = 3; ta.placeholder = item.placeholder || "";
      const btn = el("button", "btn small-btn", "Lock it in"); btn.type = "button";
      btn.addEventListener("click", () => {
        const v = ta.value.trim();
        if (v.length < 2) { msg.textContent = "Say a little more 😌"; return; }
        ta.disabled = btn.disabled = true; msg.textContent = item.right || "Saved."; msg.className = "msg ok"; next(v);
      });
      card.append(ta, btn, msg);
    } else {
      const wrap = el("div", "opts"); let tries = 0, finished = false;
      item.options.forEach((o, idx) => {
        const b = el("button", "opt", o); b.type = "button";
        b.addEventListener("click", () => {
          if (finished) return;
          if (idx === item.answer) {
            finished = true; b.classList.add("good"); msg.textContent = item.right; msg.className = "msg ok"; next(o);
          } else {
            tries++; b.classList.add("bad"); b.disabled = true; msg.className = "msg";
            if (tries >= 2) {
              finished = true; wrap.children[item.answer].classList.add("good");
              msg.textContent = "Okay, I’ll give you this one 😂"; msg.className = "msg ok"; next(item.options[item.answer]);
            } else msg.textContent = item.wrong;
          }
        });
        wrap.appendChild(b);
      });
      card.append(wrap, msg);
    }
    host.appendChild(card);
  };
  show();
}

function earned(n, host) {
  host.innerHTML = "";
  const box = el("div", "earned");
  const st = el("div", "bigstamp"); st.innerHTML = `<b>${stageTitle(n)}</b><i>Stamp collected</i>`;
  box.appendChild(st);
  const btn = el("button", "btn", n < TOTAL - 1 ? "Next stop" : "Go home"); btn.type = "button";
  btn.addEventListener("click", () => { btn.disabled = true; unlock(n + 1); });
  box.appendChild(btn);
  host.appendChild(box);
  done = Math.max(done, n); refreshBar();
  box.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
}

/* ---- passport on the last stop ---- */
function buildPassport() {
  const row = $("#passport"); row.innerHTML = "";
  for (let n = 1; n <= 5; n++) {
    const s = el("div", "bigstamp mini"); s.innerHTML = `<b>${stageTitle(n)}</b>`;
    s.style.setProperty("--r", ((n % 2 ? -1 : 1) * (6 + n * 2)) + "deg");
    row.appendChild(s);
  }
  done = Math.max(done, TOTAL); refreshBar();
}

/* ---- send answers ---- */
$("#sendBtn").addEventListener("click", async () => {
  const note = $("#sendNote");
  const text = "Senam’s answers 💌\n\n" + answers.map((x, i) => `${i + 1}. ${x.q}\n→ ${x.a}`).join("\n\n");
  if (WHATSAPP_NUMBER) { window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank"); return; }
  try {
    if (navigator.share) { await navigator.share({ text }); return; }
    await navigator.clipboard.writeText(text);
    note.textContent = `Copied. Paste it in your chat with ${HIS_NAME}.`;
  } catch (e) { note.textContent = "Couldn’t send. Take a screenshot of your answers instead 🖤"; }
});

/* ---- gate and start ---- */
$("#openBtn").addEventListener("click", () => {
  const gate = $("#gate");
  $("#site").hidden = false; $("#journey").hidden = false;
  gate.classList.add("leaving"); document.body.classList.remove("locked");
  window.scrollTo(0, 0);
  setTimeout(() => gate.remove(), reduceMotion ? 0 : 900);
  if (!reduceMotion) butterflies(8);
});
$("#startBtn").addEventListener("click", () => { $("#startBtn").disabled = true; unlock(1); });

/* ---- letter paragraphs appear as she reads ---- */
const paras = $$(".letter p");
if ("IntersectionObserver" in window && !reduceMotion) {
  paras.forEach(p => p.classList.add("hide"));
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.remove("hide"); io.unobserve(en.target); } }), { threshold: 0.3 });
  paras.forEach(p => io.observe(p));
}

function butterflies(n) {
  for (let i = 0; i < n; i++) {
    const b = el("span", "bfly", "🦋");
    b.style.left = Math.random() * 100 + "vw";
    b.style.fontSize = (16 + Math.random() * 18) + "px";
    b.style.animationDuration = (14 + Math.random() * 12) + "s";
    b.style.animationDelay = (Math.random() * 8) + "s";
    document.body.appendChild(b);
  }
}
