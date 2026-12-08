// name, petal color, center color, size (vw), left %, top %, rotation
const FLOWERS = [
  ["Sky",      "#9fbcd8","#e2cba0",11,  8, 12, -10],
  ["Navy",     "#3b4c8d","#e5cd88",13, 28,  3,  20],
  ["Maroon",   "#862a1e","#a65548",12.5,60, 8,   8],
  ["Butter",   "#f7e8b0","#f3d15c",13, 79,  9, -15],
  ["Red",      "#be343b","#c17b36",12, 19, 36,  15],
  ["Slate",    "#566181","#b8c9de",12, 67, 40, -20],
  ["Cloud",    "#f1eeeb","#e2cba0",11,  6, 55,  10],
  ["Clay",     "#d6977a","#ffffff",12.5,27, 65, -5],
  ["Lavender", "#ad9bc8","#f1d9b3",13, 59, 69,  12],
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

// gallery tiles + lightbox
const grid = document.getElementById("galleryGrid");
const lb = document.getElementById("lightbox");
const panel = document.getElementById("panel");
const caption = document.getElementById("caption");
let lastFocus = null;
FLOWERS.forEach(([name,c,k]) => {
  const t = document.createElement("button");
  t.className = "tile";
  t.style.cssText = `--c:${c};--k:${k}`;
  t.setAttribute("aria-label", "Open " + name);
  t.innerHTML = bloom(c, k);
  t.addEventListener("click", () => {
    lastFocus = t;
    panel.style.cssText = `--c:${c};--k:${k}`;
    caption.textContent = name;
    document.getElementById("lbFlower").innerHTML = bloom(c, k);
    lb.classList.add("open");
    document.getElementById("closeLb").focus();
  });
  grid.appendChild(t);
});
function closeLb(){ lb.classList.remove("open"); if(lastFocus) lastFocus.focus(); }
document.getElementById("closeLb").addEventListener("click", closeLb);
lb.addEventListener("click", e => { if(e.target === lb) closeLb(); });
document.addEventListener("keydown", e => { if(e.key === "Escape" && lb.classList.contains("open")) closeLb(); });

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
  a.textContent = "Open in Spotify";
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
  'I dream of becoming a lawyer but I think I can’t handle the stress of the field.',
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
  factCount.textContent = factBag.length ? "Fact " + seen + " of " + FACTS.length : "That’s all " + FACTS.length + "! Press again to shuffle.";
  factBtn.textContent = "Another one";
});
