// name, petal color, center color, size (vw), left %, top %, rotation
const FLOWERS = [
  ["Sky",      "#9fbcd8","#e2cba0",11,  8, 12, -10],
  ["Navy",     "#3b4c8d","#e5cd88",13, 28,  3,  20],
  ["Maroon",   "#862a1e","#a65548",12.5,60, 8,   8],
  ["Butter",   "#f7e8b0","#f3d15c",13, 79,  9, -15],
  ["Red",      "#be343b","#c17b36",12, 19, 36,  15],
  ["Slate",    "#566181","#b8c9de",12, 67, 40, -20],
  ["Cloud",    "#f1eeeb","#e2cba0",11,  6, 55,  10],
  ["Clay",     "#d6977a","#ffffff",12.5,27, 72, -5],
  ["Lavender", "#ad9bc8","#f1d9b3",13, 59, 74,  12],
  ["Rose",     "#e5a0b0","#f8e79a",12, 81, 58, -8]
];

// Draws one flower with its own petal and center colors
function bloom(c, k){
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g fill="${c}">
      <ellipse cx="50" cy="24" rx="16" ry="23"/>
      <ellipse cx="50" cy="26" rx="18" ry="22" transform="rotate(74 50 50)"/>
      <ellipse cx="50" cy="23" rx="15" ry="24" transform="rotate(146 50 50)"/>
      <ellipse cx="50" cy="25" rx="17" ry="22" transform="rotate(213 50 50)"/>
      <ellipse cx="50" cy="24" rx="16" ry="23" transform="rotate(290 50 50)"/>
      <circle cx="50" cy="50" r="22"/>
    </g>
    <circle cx="50" cy="50" r="14" fill="${k}"/>
  </svg>`;
}

const hero = document.getElementById("top");
FLOWERS.forEach(([name,c,k,s,l,t,r]) => {
  const b = document.createElement("button");
  b.className = "flower";
  b.setAttribute("aria-label", name + " flower: click to spin");
  b.style.cssText = `--c:${c};--k:${k};--s:${s}vw;--s0:${s}vw;--r:${r}deg;left:${l}%;top:${t}%`;
  b.innerHTML = bloom(c, k);
  b.addEventListener("click", () => {
    b.classList.add("spin");
    setTimeout(() => b.classList.remove("spin"), 650);
  });
  hero.appendChild(b);
});

// gallery: your photos + lightbox
// Each photo can be written two ways:
//   short: ["images/gallery/a.jpg", "Caption"]
//   full:  { src, caption, pos, size, back, backPos, backCaption }
//     pos / backPos : which part of the photo stays visible, e.g. "center top", "center 20%", "70% 30%"
//     size          : "wide" (2 across), "tall" (2 down) or "big" (2 x 2). Leave it out for a normal tile.
//     back          : a second photo. Clicking the tile flips it to show this one (the easter egg).
const PHOTOS = [
  ["images/family.jpg", "Family photo with parents, brother, sister-in-law, and niece."],
  { src: "images/theon.jpg", caption: "My cat Theon", pos: "center", back: "images/baby.jpg", backCaption: "hihihi💗" },
  ["images/shs.jpg", "Christmas party with classmates and adviser during Senior High School at APC."],
  ["images/gang.jpg", "Graduation photoshoot with friends (insert Baste and Richard)."],
  ["images/gym.jpg", "In the gym with our coach friend."],
  ["images/me.jpg", "Me, no filter."]
];
const ITEMS = PHOTOS.map(p => Array.isArray(p) ? { src: p[0], caption: p[1] || "" } : p);

const grid = document.getElementById("galleryGrid");
const lb = document.getElementById("lightbox");
const caption = document.getElementById("caption");
const lbImg = document.getElementById("lbFlower");
let lastFocus = null, photoIdx = 0, lbBack = false;

function navBtn(cls, label, text, step){
  const b = document.createElement("button");
  b.type = "button";
  b.className = "lb-nav " + cls;
  b.setAttribute("aria-label", label);
  b.textContent = text;
  b.addEventListener("click", e => { e.stopPropagation(); showPhoto(photoIdx + step); });
  return b;
}
const prevBtn = navBtn("prev", "Previous photo", "‹", -1);
const nextBtn = navBtn("next", "Next photo", "›", 1);

// shows a photo in the large view; clicking it flips to the hidden photo (if it has a "back")
function showPhoto(i, back, flipIn){
  photoIdx = (i + ITEMS.length) % ITEMS.length;
  const p = ITEMS[photoIdx];
  lbBack = !!(back && p.back);
  const text = (lbBack ? (p.backCaption || p.caption) : p.caption) || "";
  const im = new Image();
  im.src = lbBack ? p.back : p.src;
  im.alt = text;
  if(p.back){
    im.style.cursor = "pointer";
    im.title = "Click to flip";
    im.addEventListener("click", () => {
      im.style.transition = "transform .18s ease-in";
      im.style.transform = "rotateY(90deg)";
      setTimeout(() => showPhoto(photoIdx, !lbBack, true), 180);
    });
  }
  if(flipIn){
    im.style.transform = "rotateY(-90deg)";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      im.style.transition = "transform .18s ease-out";
      im.style.transform = "none";
    }));
  }
  lbImg.innerHTML = "";
  lbImg.appendChild(im);
  if(ITEMS.length > 1) lbImg.append(prevBtn, nextBtn);
  caption.textContent = text + (text ? "  " : "") + "(" + (photoIdx + 1) + " of " + ITEMS.length + ")";
}

function openPhoto(i, returnFocusTo){
  lastFocus = returnFocusTo;
  showPhoto(i, false);
  lb.classList.add("open");
  document.getElementById("closeLb").focus();
}

function faceImg(src, alt, cls, pos){
  const im = new Image();
  im.className = "face " + cls;
  im.src = src;
  im.alt = alt || "";
  im.loading = "lazy";
  im.draggable = false;
  if(pos) im.style.objectPosition = pos;
  return im;
}

ITEMS.forEach((p, i) => {
  const t = document.createElement("figure");
  t.className = "tile photo" + (p.size ? " " + p.size : "");
  t.style.rotate = (Math.random() * 4 - 2).toFixed(1) + "deg"; // slight scrapbook tilt

  const flip = document.createElement("div");
  flip.className = "flip";
  const front = faceImg(p.src, p.caption, "front", p.pos);
  front.onerror = () => t.remove(); // hides the tile if the file isn't found
  flip.appendChild(front);
  t.appendChild(flip);

  // load the hidden photo ahead of time so the flip in the large view is instant
  if(p.back){
    const pre = new Image();
    pre.onerror = () => { console.warn("Hidden photo not found:", p.back); p.back = null; };
    pre.src = p.back;
  }

  if(p.caption){
    const cap = document.createElement("figcaption");
    cap.textContent = p.caption;
    t.appendChild(cap);
  }

  const hit = document.createElement("button");
  hit.type = "button";
  hit.className = "hit";
  hit.setAttribute("aria-label", "Open photo: " + (p.caption || ""));
  hit.addEventListener("click", () => openPhoto(i, hit));
  t.appendChild(hit);

  grid.appendChild(t);
});

function closeLb(){ lb.classList.remove("open"); if(lastFocus) lastFocus.focus(); }
document.getElementById("closeLb").addEventListener("click", closeLb);
lb.addEventListener("click", e => { if(e.target === lb) closeLb(); });
document.addEventListener("keydown", e => {
  if(!lb.classList.contains("open")) return;
  if(e.key === "Escape") closeLb();
  if(e.key === "ArrowLeft") showPhoto(photoIdx - 1);
  if(e.key === "ArrowRight") showPhoto(photoIdx + 1);
});

// nav: mobile menu, smooth scroll, active link
const burger = document.querySelector(".burger");
const menu = document.getElementById("menu");
function setMenu(open){
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
const links = [...menu.querySelectorAll("a")];
links.forEach(a => a.addEventListener("click", e => {
  e.preventDefault();
  const id = a.getAttribute("href").slice(1);
  document.getElementById(id).scrollIntoView();
  try { history.replaceState(null, "", "#" + id); } catch(_) {}
  setMenu(false);
}));
document.querySelector("[data-go=top]").addEventListener("click", () => {
  window.scrollTo({top:0, behavior:"smooth"});
  try { history.replaceState(null, "", location.pathname + location.search); } catch(_) {}
  setMenu(false);
});
const obs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if(en.isIntersecting){
      links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    }
  });
}, {rootMargin:"-45% 0px -50% 0px"});
document.querySelectorAll("section.page").forEach(s => obs.observe(s));
new IntersectionObserver(en => { if(en[0].isIntersecting) links.forEach(a => a.classList.remove("active")); }, {threshold:.5}).observe(hero);


// experience filter
document.querySelectorAll(".chip").forEach(chip => chip.addEventListener("click", () => {
  document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c === chip));
  const f = chip.dataset.filter;
  document.querySelectorAll("#experience .card").forEach(card => { card.hidden = !(f === "all" || card.dataset.type === f); });
}));

// dark / light mode toggle (remembers your choice, otherwise follows your device)
const root = document.documentElement;
const themeBtn = document.getElementById("themeBtn");
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function currentTheme(){ return root.dataset.theme || (darkQuery.matches ? "dark" : "light"); }
function showTheme(){
  const dark = currentTheme() === "dark";
  themeBtn.innerHTML = dark ? SUN : MOON;
  themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}
try { const saved = localStorage.getItem("theme"); if(saved) root.dataset.theme = saved; } catch(_) {}
showTheme();
themeBtn.addEventListener("click", () => {
  root.dataset.theme = currentTheme() === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch(_) {}
  showTheme();
});
darkQuery.addEventListener("change", showTheme);

// ---------- Spotify songs ----------
// Songs shown to every visitor. Paste Spotify links here (Share > Copy link), one per line, in quotes.
const SONGS = [
  "https://open.spotify.com/track/7pv80uUHfocFqfTytu1MVi?si=8352f3b1707b4d18",
  "https://open.spotify.com/track/5idk5AbAoxCCx3nnRe4Ehy?si=79f9efd6f8a84a21",
  "https://open.spotify.com/track/3SktMqZmo3M9zbB7oKMIF7?si=f07578d360224463",
  "https://open.spotify.com/track/2LlQb7Uoj1kKyGhlkBf9aC?si=ddbdf347a63848d1",
  "https://open.spotify.com/track/0UjiWRUOleDjLVc3YQkDdh?si=33204e0559014195",
  "https://open.spotify.com/track/3EG9FJ0ToLfgnc1IG2Z1wz?si=d15abbcfce934052",
  "https://open.spotify.com/track/5tqZJUHEuqdN12RZVq2l9p?si=5193bc4ef5244bab",
  "https://open.spotify.com/track/7vpkmzisaB8R47XlxyTcfs?si=04006e5ec1ba4aeb"
];

// Reads a Spotify link or URI and returns {type, id}, or null if it isn't one
function parseSpotify(text){
  const m = String(text).trim().match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?|spotify:)(track|album|playlist|episode|show)[\/:]([A-Za-z0-9]{10,30})/);
  return m ? { type: m[1], id: m[2] } : null;
}

function songCard(s){
  const el = document.createElement("article");
  el.className = "song";

  // Spotify's own player card (same as Spotify's Share > Embed snippet)
  const f = document.createElement("iframe");
  f.src = "https://open.spotify.com/embed/" + s.type + "/" + s.id + "?utm_source=generator";
  f.height = s.type === "track" || s.type === "episode" ? "152" : "352";
  f.loading = "lazy";
  f.title = "Spotify player";
  f.allowFullscreen = true;
  f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  el.appendChild(f);

  const row = document.createElement("div");
  row.className = "song-links";
  const a = document.createElement("a");
  a.href = "https://open.spotify.com/" + s.type + "/" + s.id;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  row.appendChild(a);
  el.appendChild(row);
  return el;
}

const songList = document.getElementById("songList");
const seen = new Set();
SONGS.map(parseSpotify).filter(Boolean).forEach(s => {
  if(seen.has(s.id)) return;
  seen.add(s.id);
  songList.appendChild(songCard(s));
});

// ---------- Skills ----------
// Edit this list to match your own skills: [name, category, icon, short label, color, invert in dark mode]
// Categories: Frontend, Backend, Tools. Icons come from the free Devicon set;
// if an icon can't load, a colored label tile is shown instead.
const ICON_BASE = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/";
const SKILLS = [
  ["HTML",        "Frontend",   "html5/html5-original",           "HL",  "#e34f26"],
  ["CSS",         "Frontend",   "css3/css3-original",             "CSS", "#1572b6"],
  ["JavaScript",   "Frontend",   "javascript/javascript-original", "JS",  "#f7df1e"],
  ["Vue.js",       "Frontend",   "vuejs/vuejs-original",           "Vue", "#42b883"],
  ["Python",       "Backend",    "python/python-original",         "Py",  "#3776ab"],
  ["GitHub",       "Tools",      "github/github-original",         "GH",  "#24292e", true],
  ["MySQL",        "Backend",    "mysql/mysql-original",           "My",  "#4479a1"],
  ["C++",          "Backend",    "cplusplus/cplusplus-original",   "C++", "#00599c"]
];

const PILL_ICONS = {
  All:        '<path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  Frontend:   '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
  Backend:    '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  Tools:      '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'
};

function textOn(hex){
  const n = parseInt(hex.slice(1), 16);
  const lum = (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
  return lum > 150 ? "#111" : "#fff";
}

const skillGrid = document.getElementById("skillGrid");
const skillFilters = document.getElementById("skillFilters");

SKILLS.forEach(([name, cat, path, abbr, color, inv]) => {
  const card = document.createElement("article");
  card.className = "skill";
  card.dataset.cat = cat;

  const ic = document.createElement("div");
  ic.className = "s-icon" + (inv ? " inv" : "");
  const img = new Image();
  img.alt = "";
  img.width = 64;
  img.height = 64;
  img.loading = "lazy";
  img.onerror = () => {
    img.remove();
    ic.classList.add("fallback");
    ic.classList.remove("inv");
    ic.textContent = abbr;
    ic.style.background = color;
    ic.style.color = textOn(color);
  };
  img.src = ICON_BASE + path + ".svg";
  ic.appendChild(img);

  const h = document.createElement("h3");
  h.className = "s-name";
  h.textContent = name;
  card.append(ic, h);
  skillGrid.appendChild(card);
});

["All", "Frontend", "Backend", "Tools"].forEach((cat, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "pill";
  b.dataset.cat = cat;
  b.setAttribute("aria-pressed", i === 0);
  b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">' + PILL_ICONS[cat] + '</svg><span>' + cat + '</span>';
  b.addEventListener("click", () => {
    skillFilters.querySelectorAll(".pill").forEach(x => x.setAttribute("aria-pressed", x === b));
    skillGrid.querySelectorAll(".skill").forEach(c => { c.hidden = !(cat === "All" || c.dataset.cat === cat); });
  });
  skillFilters.appendChild(b);
});

// ---------- Random fact about me ----------
// Edit these facts so they’re true and fun for you. Add or remove lines freely.
const FACTS = [
  'I have a cat named Theon, he is a British Shorthair.',
  'I want to try producing music, writing songs, and rapping.',
  'I am interested in exercise science, kinesiology, nutrition, and biomechanics.',
  'I dream of becoming a lawyer but I think I cannot handle the stress of the field.',
  'I like to listen or watch video essays that deep dives on any topic.',
  'I would pursue a degree in Philosophy if not for practical career paths.',
  'I geek out on anime especially the Neon Genesis Evangelion series.',
  'I become too reserved and quiet which has affected my connections with people.',
  'The Kester in my name means "Christ-bearer" or "one who carries Christ".',
  'Marcos-Duterte, walang pinag-iba. Parehong tuta, diktador-pasista.'
];

const factText = document.getElementById("factText");
const factBtn = document.getElementById("factBtn");
const factFlower = document.getElementById("factFlower");
const factCount = document.getElementById("factCount");
let factBag = [], lastFact = -1, spin = 0;

// Shuffled deck: every fact shows once before any repeats, and never twice in a row
function nextFact(){
  if(!factBag.length){
    factBag = FACTS.map((_, i) => i);
    for(let i = factBag.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [factBag[i], factBag[j]] = [factBag[j], factBag[i]];
    }
    if(factBag.length > 1 && factBag[factBag.length - 1] === lastFact){
      [factBag[0], factBag[factBag.length - 1]] = [factBag[factBag.length - 1], factBag[0]];
    }
  }
  lastFact = factBag.pop();
  return lastFact;
}

factBtn.addEventListener("click", () => {
  const i = nextFact();
  factText.textContent = FACTS[i];
  factText.classList.remove("swap");
  void factText.offsetWidth; // restart the animation
  factText.classList.add("swap");

  const [, c, k] = FLOWERS[Math.floor(Math.random() * FLOWERS.length)];
  factFlower.innerHTML = bloom(c, k);
  spin += 360;
  factFlower.style.transform = "rotate(" + spin + "deg)";

  const seen = FACTS.length - factBag.length;
  factCount.textContent = factBag.length ? "Fact " + seen + " of " + FACTS.length : "That’s all " + FACTS.length + ". Press again to shuffle.";
  factBtn.textContent = "Another one";
});


// ================= Life & motion =================
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

// petal burst (used by flowers, the fact button and the email card)
function burst(x, y, color){
  if(reduced) return;
  for(let i = 0; i < 10; i++){
    const p = document.createElement("span");
    p.className = "petal";
    p.style.cssText = "left:" + x + "px;top:" + y + "px;background:" + color;
    document.body.appendChild(p);
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 80;
    p.animate([
      { transform: "translate(-50%,-50%) scale(1) rotate(0deg)", opacity: 1 },
      { transform: "translate(calc(-50% + " + Math.cos(a) * d + "px),calc(-50% + " + (Math.sin(a) * d + 30) + "px)) scale(.3) rotate(" + Math.random() * 360 + "deg)", opacity: 0 }
    ], { duration: 900 + Math.random() * 400, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => p.remove();
  }
}

// hero: staggered bloom-in, floating offsets, mouse parallax, petals on click
const heroFlowers = [...document.querySelectorAll(".flower")];
heroFlowers.forEach((f, i) => {
  f.style.setProperty("--i", i);
  f.style.setProperty("--d", (i * -0.8) + "s");
  f.addEventListener("click", () => {
    const r = f.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, f.style.getPropertyValue("--c").trim());
  });
});
if(finePointer && !reduced){
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width - .5, my = (e.clientY - r.top) / r.height - .5;
    heroFlowers.forEach((f, i) => {
      const d = (i % 3 + 1) * 14;
      f.style.setProperty("--px", (mx * d).toFixed(1) + "px");
      f.style.setProperty("--py", (my * d).toFixed(1) + "px");
    });
  });
  hero.addEventListener("pointerleave", () => heroFlowers.forEach(f => { f.style.setProperty("--px", "0px"); f.style.setProperty("--py", "0px"); }));
}

// hero: rotating tagline
const tagline = document.getElementById("tagline");
const PHRASES = ["Computer Science student", "Cybersecurity & Forensics", "Music lover", "Cat dad to Theon"];
let phraseIdx = 0;
tagline.textContent = PHRASES[0];
if(!reduced) setInterval(() => {
  tagline.classList.add("out");
  setTimeout(() => { phraseIdx = (phraseIdx + 1) % PHRASES.length; tagline.textContent = PHRASES[phraseIdx]; tagline.classList.remove("out"); }, 350);
}, 2800);

// scroll progress bar, shrinking header, back-to-top flower
const progressBar = document.getElementById("progress");
const toTop = document.getElementById("toTop");
const headerEl = document.querySelector("header");
toTop.innerHTML = bloom("#e5a0b0", "#f8e79a");
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
let scrollTick = false;
function onScroll(){
  if(scrollTick) return;
  scrollTick = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
    headerEl.classList.toggle("scrolled", window.scrollY > 40);
    toTop.classList.toggle("show", window.scrollY > 700);
    scrollTick = false;
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// reveal on scroll
if(!reduced){
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if(!en.isIntersecting) return;
    const el = en.target;
    el.classList.add("in");
    setTimeout(() => { el.style.transitionDelay = ""; }, 1200);
    io.unobserve(el);
  }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll("section.page h2, .lead, .fact-box, .pills, .chips, .timeline li, .skill, .card, .song, .tile").forEach((el, i) => {
    el.classList.add("reveal");
    el.style.transitionDelay = ((i % 5) * 70) + "ms";
    io.observe(el);
  });
}

// 3D tilt on cards
if(finePointer && !reduced){
  document.querySelectorAll(".skill, .card, .tile").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = "perspective(700px) rotateX(" + (-y * 10).toFixed(1) + "deg) rotateY(" + (x * 10).toFixed(1) + "deg) translateY(-5px)";
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}

// big faded flowers drifting behind some sections
[["about", 1, 1], ["skills", 4, 0], ["music", 8, 1], ["contact", 9, 0]].forEach(([id, fi, right]) => {
  const s = document.getElementById(id);
  if(!s) return;
  const d = document.createElement("div");
  d.className = "deco " + (right ? "r" : "l");
  d.setAttribute("aria-hidden", "true");
  d.innerHTML = bloom(FLOWERS[fi][1], FLOWERS[fi][2]);
  s.appendChild(d);
});

// petals when you press the fact button
factBtn.addEventListener("click", () => {
  const r = factBtn.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top, FLOWERS[Math.floor(Math.random() * FLOWERS.length)][1]);
});

// contact: click the email card to copy it
document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", async () => {
  const p = b.querySelector("p"), old = p.textContent;
  try { await navigator.clipboard.writeText(b.dataset.copy); p.textContent = "Copied!"; }
  catch(_) { p.textContent = "Couldn’t copy. Select it manually."; }
  const r = b.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, "#e5a0b0");
  setTimeout(() => { p.textContent = old; }, 1600);
}));

// photo halo: a slowly turning flower behind your About photo
document.getElementById("photoHalo").innerHTML = bloom("#e5a0b0", "#f8e79a");

// easter egg: click your hero photo to flip it and show another picture
const heroFlip = document.getElementById("heroFlip");
heroFlip.addEventListener("click", () => {
  const on = heroFlip.classList.toggle("flipped");
  heroFlip.setAttribute("aria-pressed", on);
  if(typeof burst === "function"){
    const r = heroFlip.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, FLOWERS[Math.floor(Math.random() * FLOWERS.length)][1]);
  }
});