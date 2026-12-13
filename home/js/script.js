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
  ["Lavender", "#ad9bc8","#f1d9b3",13, 59, 72,  12],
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
  ["images/family.jpg", "Family photo with parents, brother, sister-in-law, and niece"],
  { src: "images/theon.jpg", caption: "My cat Theon", pos: "center", back: "images/baby.jpg", backCaption: "hihihi💗" },
  ["images/shs.jpg", "Christmas party with classmates and adviser during Senior High School at APC"],
  ["images/gang.jpg", "Graduation photoshoot with friends (insert Baste and Richard)"],
  ["images/gym.jpg", "In the gym with our coach friend"],
  ["images/me.jpg", "Me"]
];
const ITEMS = PHOTOS.map(p => Array.isArray(p) ? { src: p[0], caption: p[1] || "" } : p);

const BORDER_COLORS = [
  "#ad9bc8",  // 1. Lavender / soft purple
  "#7ec8d6", // 2. Sky / aqua blue
  "#f3b8c2", // 3. Pastel pink
  "#dfb14c", // 4. Warm gold / mustard
  "#c6e2c2",  // 5. Soft mint / sage green
  "#a65548", // 6. Clay / earthy brown
];

// The gallery and the guestbook are Vue.js 3 components (Vue is loaded from the CDN in index.html)
if (window.Vue) {
  const { createApp, nextTick } = Vue;
  const motionOff = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- one photo tile in the grid ----
  const GalleryTile = {
    name: "GalleryTile",
    props: { item: { type: Object, required: true }, index: Number, color: String, tilt: String },
    emits: ["open"],
    data() { return { broken: false }; },
    template: `
      <figure v-if="!broken" class="tile photo" :class="item.size" :style="{ rotate: tilt, borderColor: color }">
        <div class="flip">
          <img class="face front" :src="item.src" :alt="item.caption || ''" :style="{ objectPosition: item.pos }" loading="lazy" draggable="false" @error="broken = true">
        </div>
        <figcaption v-if="item.caption">{{ item.caption }}</figcaption>
        <button type="button" class="hit" :aria-label="'Open photo: ' + (item.caption || '')" @click="$emit('open', index, $event.currentTarget)"></button>
      </figure>`
  };

  // ---- the large photo view (pops out of the tile you click) ----
  const GalleryLightbox = {
    name: "GalleryLightbox",
    props: { items: { type: Array, required: true } },
    data() {
      return { isOpen: false, closing: false, index: 0, showBack: false, dir: 0, flipIn: false,
               phase: "idle", imgKey: 0, origin: "50% 50%", lastFocus: null, touchX: null };
    },
    computed: {
      item() { return this.items[this.index] || {}; },
      src() { return this.showBack && this.item.back ? this.item.back : this.item.src; },
      text() {
        const p = this.item;
        return ((this.showBack && p.back ? (p.backCaption || p.caption) : p.caption) || "");
      },
      captionLine() { return this.text + (this.text ? "  " : "") + "(" + (this.index + 1) + " of " + this.items.length + ")"; },
      imgClass() { return this.flipIn ? "" : (this.dir > 0 ? "lb-in-right" : (this.dir < 0 ? "lb-in-left" : "")); },
      imgStyle() {
        const s = {};
        if (this.item.back) s.cursor = "pointer";
        if (this.phase === "out") { s.transition = "transform .18s ease-in"; s.transform = "rotateY(90deg)"; }
        else if (this.phase === "start") { s.transform = "rotateY(-90deg)"; }
        else if (this.phase === "in") { s.transition = "transform .18s ease-out"; s.transform = "none"; }
        return s;
      }
    },
    methods: {
      // dir (-1 / 1) slides the photo in from that side; flipIn turns it over to the hidden photo
      show(i, back, flipIn, dir) {
        const n = this.items.length;
        this.index = (i + n) % n;
        this.showBack = !!(back && this.items[this.index].back);
        this.dir = dir || 0;
        this.flipIn = !!flipIn;
        this.imgKey++;
        if (flipIn) {
          this.phase = "start";
          requestAnimationFrame(() => requestAnimationFrame(() => { this.phase = "in"; }));
        } else {
          this.phase = "idle";
        }
      },
      async open(i, trigger) {
        this.lastFocus = trigger || null;
        this.closing = false;
        this.show(i, false);
        this.isOpen = true;
        await nextTick();
        // the box pops out from the photo you clicked
        if (trigger && trigger.getBoundingClientRect) {
          const panel = this.$refs.panel, t = trigger.getBoundingClientRect();
          const ox = panel.offsetWidth / 2 + (t.left + t.width / 2 - window.innerWidth / 2);
          const oy = panel.offsetHeight / 2 + (t.top + t.height / 2 - window.innerHeight / 2);
          this.origin = ox + "px " + oy + "px";
        }
        this.$refs.closeBtn.focus();
      },
      flip() {
        if (!this.item.back || this.phase === "out") return;
        this.phase = "out";
        setTimeout(() => this.show(this.index, !this.showBack, true), 180);
      },
      step(d) { this.show(this.index + d, false, false, d); },
      close() {
        if (!this.isOpen || this.closing) return;
        const done = () => { this.isOpen = false; this.closing = false; if (this.lastFocus && this.lastFocus.focus) this.lastFocus.focus(); };
        if (motionOff()) { done(); return; }
        this.closing = true;
        setTimeout(done, 200);
      },
      onKey(e) {
        if (!this.isOpen || this.closing) return;
        if (e.key === "Escape") this.close();
        if (e.key === "ArrowLeft") this.step(-1);
        if (e.key === "ArrowRight") this.step(1);
      },
      touchStart(e) { this.touchX = e.touches[0].clientX; },
      touchEnd(e) {
        if (this.touchX === null) return;
        const dx = e.changedTouches[0].clientX - this.touchX;
        this.touchX = null;
        if (Math.abs(dx) > 50) this.step(dx < 0 ? 1 : -1);
      }
    },
    mounted() { document.addEventListener("keydown", this.onKey); },
    beforeUnmount() { document.removeEventListener("keydown", this.onKey); },
    template: `
      <div class="lightbox" id="lightbox" :class="{ open: isOpen, closing: closing }" role="dialog" aria-modal="true" aria-label="Gallery preview" @click.self="close">
        <div class="panel" id="panel" ref="panel" :style="{ transformOrigin: origin }">
          <div id="lbFlower" @touchstart.passive="touchStart" @touchend.passive="touchEnd">
            <img v-if="item.src" :key="imgKey" :src="src" :alt="text" :class="imgClass" :style="imgStyle" :title="item.back ? 'Click to flip' : null" @click="flip">
          </div>
          <p id="caption" class="cap-in" :key="imgKey">{{ captionLine }}</p>
          <div class="lb-controls">
            <button type="button" class="lb-nav prev" aria-label="Previous photo" :hidden="items.length < 2" @click.stop="step(-1)">‹</button>
            <button type="button" id="closeLb" ref="closeBtn" @click="close">Close</button>
            <button type="button" class="lb-nav next" aria-label="Next photo" :hidden="items.length < 2" @click.stop="step(1)">›</button>
          </div>
        </div>
      </div>`
  };

  // ---- the whole gallery: grid of tiles + the large view ----
  const PhotoGallery = {
    name: "PhotoGallery",
    components: { GalleryTile, GalleryLightbox },
    props: { photos: { type: Array, required: true }, colors: { type: Array, required: true } },
    data() {
      return {
        items: this.photos.map(p => Object.assign({}, p)),
        tilts: this.photos.map(() => (Math.random() * 4 - 2).toFixed(1) + "deg") // slight scrapbook tilt
      };
    },
    methods: { openPhoto(i, el) { this.$refs.lightbox.open(i, el); } },
    mounted() {
      // load the hidden photos ahead of time so the flip in the large view is instant
      this.items.forEach(p => {
        if (!p.back) return;
        const pre = new Image();
        pre.onerror = () => { console.warn("Hidden photo not found:", p.back); p.back = null; };
        pre.src = p.back;
      });
    },
    template: `
      <div class="gallery" id="galleryGrid">
        <gallery-tile v-for="(p, i) in items" :key="p.src" :item="p" :index="i" :color="p.border || colors[i % colors.length]" :tilt="tilts[i]" @open="openPhoto"></gallery-tile>
        <teleport to="body"><gallery-lightbox ref="lightbox" :items="items"></gallery-lightbox></teleport>
      </div>`
  };

  // ---- guestbook + short survey (entries are saved in this browser) ----
  const GuestBook = {
    name: "GuestBook",
    data() {
      return {
        name: "", message: "", rating: "", favorite: "", status: "", error: false, entries: [],
        ratings: [
          { v: "5", e: "😍", t: "Loved it" }, { v: "4", e: "😊", t: "Liked it" },
          { v: "3", e: "🙂", t: "It's okay" }, { v: "2", e: "😕", t: "Needs work" }
        ],
        favorites: ["The hero and flowers", "About me", "Skills", "Music", "Gallery", "The easter eggs"]
      };
    },
    created() {
      try {
        const saved = JSON.parse(localStorage.getItem("guestbook") || "[]");
        if (Array.isArray(saved)) this.entries = saved.slice(0, 50);
      } catch (_) {}
    },
    methods: {
      say(text, isError) { this.status = text; this.error = !!isError; },
      save() { try { localStorage.setItem("guestbook", JSON.stringify(this.entries)); } catch (_) {} },
      submit() {
        const name = this.name.trim(), message = this.message.trim();
        if (!name || !message) { this.say("Please add your name and a message.", true); return; }
        if (!this.rating) { this.say("Please tell me how your visit was.", true); return; }
        const r = this.ratings.find(x => x.v === this.rating);
        this.entries.unshift({
          id: Date.now(), name, message, mood: r ? r.e + " " + r.t : "", favorite: this.favorite,
          date: new Date().toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
        });
        this.entries = this.entries.slice(0, 50);
        this.save();
        this.name = ""; this.message = ""; this.rating = ""; this.favorite = "";
        this.say("Thank you for signing the guestbook!", false);
      },
      remove(id) { this.entries = this.entries.filter(e => e.id !== id); this.save(); }
    },
    template: `
      <div class="guestbook">
        <form class="gb-panel" @submit.prevent="submit" novalidate>
          <h3>Sign my guestbook</h3>
          <p class="gb-hint">Leave a comment and answer a quick survey.</p>
          <label class="gb-field"><span>Name</span>
            <input type="text" v-model="name" maxlength="40" autocomplete="name" required>
          </label>
          <label class="gb-field"><span>Message</span>
            <textarea v-model="message" maxlength="280" rows="4" required></textarea>
            <small>{{ message.length }}/280</small>
          </label>
          <fieldset class="gb-rating">
            <legend>How was your visit?</legend>
            <div class="gb-opts">
              <label v-for="r in ratings" :key="r.v" class="gb-opt">
                <input type="radio" name="gbRating" :value="r.v" v-model="rating">
                <span>{{ r.e }} {{ r.t }}</span>
              </label>
            </div>
          </fieldset>
          <label class="gb-field"><span>Your favorite part of the site</span>
            <select v-model="favorite">
              <option value="">Choose one (optional)</option>
              <option v-for="f in favorites" :key="f" :value="f">{{ f }}</option>
            </select>
          </label>
          <button type="submit" class="fact-btn">Sign guestbook</button>
          <p class="gb-msg" :class="{ error: error }" role="status" aria-live="polite">{{ status }}</p>
        </form>
        <div class="gb-list">
          <h3>Messages ({{ entries.length }})</h3>
          <p v-if="!entries.length" class="gb-empty">No messages yet. Be the first to sign!</p>
          <article v-for="e in entries" :key="e.id" class="gb-entry">
            <div class="gb-head"><strong>{{ e.name }}</strong><span>{{ e.date }}</span></div>
            <p>{{ e.message }}</p>
            <small>{{ e.mood }}<template v-if="e.favorite"> · Favorite: {{ e.favorite }}</template></small>
            <div><button type="button" class="gb-del" @click="remove(e.id)">Delete</button></div>
          </article>
        </div>
      </div>`
  };

  createApp(PhotoGallery, { photos: ITEMS, colors: BORDER_COLORS }).mount("#galleryApp");
  createApp(GuestBook).mount("#guestbookApp");
} else {
  // Vue couldn't load (for example, no internet)
  ["galleryApp", "guestbookApp"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = "This section needs Vue.js, which couldn’t be loaded. Check your internet connection and refresh the page.";
  });
}

// nav: mobile menu, smooth scroll, active link
const burger = document.querySelector(".burger");
const menu = document.getElementById("menu");
function setMenu(open){
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));

const links = [...menu.querySelectorAll('a[href^="#"]')];
links.forEach(a => a.addEventListener("click", e => {
  const id = a.getAttribute("href").slice(1);
  const target = document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView();
  try { history.replaceState(null, "", "#" + id); } catch(_) {}
  setMenu(false);
}));

menu.querySelectorAll('a:not([href^="#"])').forEach(a => {
  a.addEventListener("click", () => setMenu(false));
});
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
const expPills = document.querySelectorAll("#experience .pill");
expPills.forEach(pill => pill.addEventListener("click", () => {
  expPills.forEach(p => p.setAttribute("aria-pressed", p === pill));
  const f = pill.dataset.filter;
  document.querySelectorAll("#experience .card").forEach(card => {
    card.hidden = !(f === "all" || card.dataset.type === f);
  });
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
  'I dream of starting a business to achieve financial independencee and help my family.',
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
const PHRASES = ["Computer Science Student", "Aspiring Developer", "Music Enjoyer", "Gym Enthusiast", "Pet Lover"];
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
  const p = b.querySelector(".ct-text") || b.querySelector("p"), old = p.textContent;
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

// graduation cap drawing (the page builds it from this, so index.html only needs an empty .grad-cap)
const GRAD_CAP_SVG = `
  <svg viewBox="0 0 320 280" fill="none">
            <defs>
              <linearGradient id="capTop" x1="0.1" y1="0" x2="0.9" y2="1">
                <stop offset="0" style="stop-color:color-mix(in srgb,var(--accent) 70%,#fff)"/>
                <stop offset="1" style="stop-color:color-mix(in srgb,var(--accent) 80%,#000)"/>
              </linearGradient>
              <linearGradient id="capBody" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" style="stop-color:color-mix(in srgb,var(--nav) 80%,#000)"/>
                <stop offset=".5" style="stop-color:var(--nav)"/>
                <stop offset="1" style="stop-color:color-mix(in srgb,var(--nav) 75%,#000)"/>
              </linearGradient>
              <linearGradient id="capGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#f7dd7a"/>
                <stop offset="1" stop-color="#d9a73a"/>
              </linearGradient>
            </defs>
  
            <!-- slowly turning flower behind the cap -->
            <g class="cap-bloom">
              <g transform="translate(160 150)" style="fill:var(--line)">
                <ellipse cx="0" cy="-70" rx="36" ry="52"/>
                <ellipse cx="0" cy="-70" rx="36" ry="52" transform="rotate(72)"/>
                <ellipse cx="0" cy="-70" rx="36" ry="52" transform="rotate(144)"/>
                <ellipse cx="0" cy="-70" rx="36" ry="52" transform="rotate(216)"/>
                <ellipse cx="0" cy="-70" rx="36" ry="52" transform="rotate(288)"/>
                <circle r="48"/>
              </g>
            </g>
  
            <ellipse cx="160" cy="252" rx="74" ry="9" fill="#000" opacity=".14"/>
  
            <g class="cap-float">
              <g class="cap-drop">
                <!-- skull cap -->
                <path d="M100 118V180C100 204 130 216 160 216C190 216 220 204 220 180V118Z" fill="url(#capBody)"/>
                <path d="M100 184C100 206 130 218 160 218C190 218 220 206 220 184" stroke="#f8e4c3" stroke-opacity=".2" stroke-width="2" stroke-linecap="round"/>
                <!-- board: thickness -->
                <polygon points="42,100 160,154 160,168 42,114" style="fill:color-mix(in srgb,var(--nav) 70%,#000)"/>
                <polygon points="160,154 278,100 278,114 160,168" style="fill:var(--nav)"/>
                <!-- board: top face -->
                <polygon points="160,46 278,100 160,154 42,100" fill="url(#capTop)"/>
                <path d="M101 73L219 127M219 73L101 127" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>
                <path d="M42 100L160 46L278 100" stroke="#fff" stroke-opacity=".38" stroke-width="2" stroke-linejoin="round"/>
                <!-- button + cord -->
                <circle cx="160" cy="100" r="8" fill="url(#capGold)"/>
                <circle cx="157.5" cy="97.5" r="2.5" fill="#fff" fill-opacity=".65"/>
                <path d="M160 100Q214 106 250 116" stroke="url(#capGold)" stroke-width="3.5" stroke-linecap="round"/>
                <g class="cap-tassel">
                  <path d="M250 116V150" stroke="#d9a73a" stroke-width="3.5" stroke-linecap="round"/>
                  <rect x="243" y="148" width="14" height="12" rx="4" fill="url(#capGold)"/>
                  <path d="M244 160L241 204M248 160L247 208M252 160L253 208M256 160L259 204" stroke="#e6b84a" stroke-width="3" stroke-linecap="round"/>
                </g>
              </g>
            </g>
  
            <!-- sparkles -->
            <g transform="translate(40 52)"><path class="spark s1" d="M0-11Q1.5-1.5 11 0Q1.5 1.5 0 11Q-1.5 1.5-11 0Q-1.5-1.5 0-11Z" fill="#f3d15c"/></g>
            <g transform="translate(288 56)"><path class="spark s2" d="M0-11Q1.5-1.5 11 0Q1.5 1.5 0 11Q-1.5 1.5-11 0Q-1.5-1.5 0-11Z" fill="#f8e4c3"/></g>
            <g transform="translate(70 232)"><path class="spark s3" d="M0-11Q1.5-1.5 11 0Q1.5 1.5 0 11Q-1.5 1.5-11 0Q-1.5-1.5 0-11Z" fill="#f3d15c"/></g>
            <g transform="translate(272 222)"><path class="spark s4" d="M0-11Q1.5-1.5 11 0Q1.5 1.5 0 11Q-1.5 1.5-11 0Q-1.5-1.5 0-11Z" fill="#f8e4c3"/></g>
          </svg>
`;

// graduation cap: slides in from the right when the Education section comes into view
let gradCap = document.querySelector(".grad-cap");
if (!gradCap) {
  gradCap = document.createElement("div");
  gradCap.className = "grad-cap";
  gradCap.setAttribute("aria-hidden", "true");
  const eduLayout = document.querySelector(".education-layout");
  if (eduLayout) eduLayout.appendChild(gradCap);
}
if (gradCap && gradCap.isConnected) {
  gradCap.innerHTML = GRAD_CAP_SVG;
  const eduSection = document.getElementById("education");
  if (reduced || !("IntersectionObserver" in window)) {
    gradCap.classList.add("in");
  } else {
    const capObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { gradCap.classList.add("in"); capObs.disconnect(); }
      });
    }, { threshold: 0.3 });
    capObs.observe(eduSection);
  }
  // easter egg: click the cap to toss it
  gradCap.addEventListener("click", () => {
    if (reduced || gradCap.classList.contains("toss")) return;
    gradCap.classList.add("toss");
    const r = gradCap.getBoundingClientRect();
    if (typeof burst === "function") burst(r.left + r.width / 2, r.top + r.height / 3, "#f3d15c");
    setTimeout(() => gradCap.classList.remove("toss"), 950);
  });
}


function easeInScrollTo(targetY, duration = 650) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  if (reduced || Math.abs(distance) < 2) {
    window.scrollTo(0, targetY);
    return;
  }
  let startTime = null;
  function step(now) {
    if (!startTime) startTime = now;
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = progress * progress; // quadratic ease-in
    window.scrollTo(0, startY + distance * eased);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ================= richer section backgrounds =================
// helpers that draw a leafy flower sprig (uses your FLOWERS colors)
const bgStrip = s => s.replace(/<svg[^>]*>/, "").replace("</svg>", "");
const bgLeaf = (x, y, r, s, c) => '<path transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')" d="M0 0C14-12 36-12 50 0C36 12 14 12 0 0Z" fill="' + c + '"/>';
const bgFlowerAt = (x, y, size, c, k) => '<g transform="translate(' + (x - size / 2) + ' ' + (y - size / 2) + ') scale(' + (size / 100) + ')">' + bgStrip(bloom(c, k)) + '</g>';
function bgSprig(i, j, n){
  const A = FLOWERS[i], B = FLOWERS[j], C = FLOWERS[n];
  return '<svg viewBox="0 0 220 320" aria-hidden="true">' +
    '<g fill="none" stroke="#7a9e72" stroke-width="5" stroke-linecap="round">' +
    '<path d="M110 320C88 250 140 190 118 80"/><path d="M114 190C90 175 70 165 62 152"/><path d="M120 160C145 150 160 140 170 130"/></g>' +
    bgLeaf(104, 282, -165, .9, "#8fb286") + bgLeaf(110, 268, -15, .9, "#a9c99c") +
    bgLeaf(108, 218, -170, 1, "#a9c99c") + bgLeaf(122, 200, -12, 1, "#8fb286") +
    bgLeaf(120, 152, -160, .8, "#8fb286") + bgLeaf(131, 136, -25, .8, "#a9c99c") +
    bgFlowerAt(60, 150, 62, B[1], B[2]) + bgFlowerAt(172, 128, 56, C[1], C[2]) + bgFlowerAt(118, 62, 100, A[1], A[2]) +
    '</svg>';
}

// fixed layer: soft color glows + slowly rising petals
const ambient = document.createElement("div");
ambient.className = "ambient";
ambient.setAttribute("aria-hidden", "true");
[["#ad9bc8", 8, 6, 520, 0], ["#e5a0b0", 72, 18, 460, -8], ["#9fbcd8", 18, 52, 560, -15], ["#f7e8b0", 78, 64, 480, -4], ["#d6977a", 40, 86, 500, -11]].forEach(([c, l, t, s, d]) => {
  const o = document.createElement("div");
  o.className = "orb";
  o.style.cssText = "left:" + l + "%;top:" + t + "%;width:" + s + "px;height:" + s + "px;background:" + c + ";animation-delay:" + d + "s";
  ambient.appendChild(o);
});
if(!reduced){
  for(let i = 0; i < 16; i++){
    const m = document.createElement("span");
    const w = 7 + Math.random() * 9;
    m.className = "mote";
    m.style.cssText = "left:" + (Math.random() * 100).toFixed(1) + "%;width:" + w.toFixed(0) + "px;height:" + (w * 1.4).toFixed(0) + "px;background:" + FLOWERS[i % FLOWERS.length][1] +
      ";animation-duration:" + (22 + Math.random() * 22).toFixed(1) + "s;animation-delay:" + (-Math.random() * 30).toFixed(1) + "s;--sx:" + (Math.random() * 160 - 80).toFixed(0) + "px;--rot:" + (Math.random() * 540 - 270).toFixed(0) + "deg";
    ambient.appendChild(m);
  }
}
document.body.prepend(ambient);
