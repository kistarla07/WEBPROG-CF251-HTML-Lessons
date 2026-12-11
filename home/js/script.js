const { createApp } = Vue;

const ICON_BASE = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/";

const SkillsComponent = {
  data() {
    return {
      selectedCategory: "All",
      categories: [
        { name: "All", icon: "layers" },
        { name: "Frontend", icon: "code" },
        { name: "Backend", icon: "cpu" },
        { name: "Tools", icon: "wrench" }
      ],
      skills: [
        { name: "HTML", category: "Frontend", icon: "html5/html5-original", label: "HL", color: "#e34f26" },
        { name: "CSS", category: "Frontend", icon: "css3/css3-original", label: "CSS", color: "#1572b6" },
        { name: "JavaScript", category: "Frontend", icon: "javascript/javascript-original", label: "JS", color: "#f7df1e" },
        { name: "Vue.js", category: "Frontend", icon: "vuejs/vuejs-original", label: "Vue", color: "#42b883" },
        { name: "Python", category: "Backend", icon: "python/python-original", label: "Py", color: "#3776ab" },
        { name: "GitHub", category: "Tools", icon: "github/github-original", label: "GH", color: "#24292e" },
        { name: "MySQL", category: "Backend", icon: "mysql/mysql-original", label: "My", color: "#4479a1" },
        { name: "C++", category: "Backend", icon: "cplusplus/cplusplus-original", label: "C++", color: "#00599c" }
      ],
      brokenIcons: {}
    };
  },
  computed: {
    filteredSkills() {
      if (this.selectedCategory === "All") {
        return this.skills;
      }
      return this.skills.filter((skill) => skill.category === this.selectedCategory);
    }
  },
  methods: {
    iconUrl(iconPath) {
      return `${ICON_BASE}${iconPath}.svg`;
    },
    handleImgError(skillName) {
      this.brokenIcons[skillName] = true;
    }
  },
  template: `
    <div>
      <div class="skills-filter-bar" role="group" aria-label="Filter skills by category">
        <button
          v-for="cat in categories"
          :key="cat.name"
          type="button"
          class="skill-filter-btn"
          :class="{ active: selectedCategory === cat.name }"
          @click="selectedCategory = cat.name">
          <svg v-if="cat.icon === 'layers'" class="skill-filter-icon" viewBox="0 0 24 24" aria-hidden="true">
            <polygon points="12 2 2 7 12 12 22 7 12 2"/>
            <polyline points="2 17 12 22 22 17"/>
            <polyline points="2 12 12 17 22 12"/>
          </svg>
          <svg v-else-if="cat.icon === 'code'" class="skill-filter-icon" viewBox="0 0 24 24" aria-hidden="true">
            <polyline points="16 18 22 12 16 6"/>
            <polyline points="8 6 2 12 8 18"/>
          </svg>
          <svg v-else-if="cat.icon === 'cpu'" class="skill-filter-icon" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="4" width="16" height="16" rx="2"/>
            <rect x="9" y="9" width="6" height="6"/>
            <line x1="9" y1="1" x2="9" y2="4"/>
            <line x1="15" y1="1" x2="15" y2="4"/>
            <line x1="9" y1="20" x2="9" y2="23"/>
            <line x1="15" y1="20" x2="15" y2="23"/>
            <line x1="20" y1="9" x2="23" y2="9"/>
            <line x1="20" y1="14" x2="23" y2="14"/>
            <line x1="1" y1="9" x2="4" y2="9"/>
            <line x1="1" y1="14" x2="4" y2="14"/>
          </svg>
          <svg v-else class="skill-filter-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
          </svg>
          <span>{{ cat.name }}</span>
        </button>
      </div>

      <div class="skills-grid">
        <article v-for="skill in filteredSkills" :key="skill.name" class="skill-card">
          <div class="skill-logo">
            <img
              v-if="!brokenIcons[skill.name]"
              :src="iconUrl(skill.icon)"
              :alt="skill.name + ' logo'"
              @error="handleImgError(skill.name)">
            <span
              v-else
              class="skill-fallback"
              :style="{ backgroundColor: skill.color }">
              {{ skill.label }}
            </span>
          </div>
          <h3 class="skill-name">{{ skill.name }}</h3>
        </article>
      </div>
    </div>
  `
};

const GalleryComponent = {
  props: {
    items: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      selectedCategory: "All"
    };
  },
  computed: {
    categories() {
      const unique = new Set(this.items.map((item) => item.category));
      return ["All", ...unique];
    },
    filteredItems() {
      if (this.selectedCategory === "All") {
        return this.items;
      }
      return this.items.filter((item) => item.category === this.selectedCategory);
    }
  },
  template: `
    <div>
      <div class="filter-bar" role="group" aria-label="Filter gallery items">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="filter-btn"
          :class="{ active: selectedCategory === cat }"
          @click="selectedCategory = cat">
          {{ cat }}
        </button>
      </div>

      <div class="gallery-grid">
        <article v-for="item in filteredItems" :key="item.id" class="gallery-card">
          <div class="gallery-swatch" :style="{ backgroundColor: item.bg }">
            <img
                v-if="item.image"
                :src="item.image"
                :alt="item.title"
                class="gallery-img">
            <span v-else aria-hidden="true">{{ item.symbol }}</span>
          </div>
          <div class="gallery-body">
            <span class="year-pill">{{ item.category }}</span>
            <h3>{{ item.title }}</h3>
            <p>{{ item.caption }}</p>
          </div>
        </article>
      </div>
    </div>
  `
};

const GuestbookComponent = {
  data() {
    return {
      visitorName: "",
      topic: "Design & Theme",
      message: "",
      errorMsg: "",
      entries: [
        {
          id: 1,
          name: "Char C.",
          topic: "Design & Theme",
          message: "It's giving cafe vibes! I love the warm pastel color palette and the subtle animations. The layout is clean and easy to navigate.",
          date: "Dec 2026"
        },
        {
          id: 2,
          name: "Theon V.",
          topic: "Projects",
          message: "Keep up the good work! Looking forward to seeing more of your work in the future.",
          date: "Dec 2026"
        }
      ]
    };
  },
  methods: {
    submitEntry() {
      const cleanName = this.visitorName.trim();
      const cleanMessage = this.message.trim();

      if (!cleanName || !cleanMessage) {
        this.errorMsg = "Please enter both your name and a comment before submitting.";
        return;
      }

      this.entries.unshift({
        id: Date.now(),
        name: cleanName,
        topic: this.topic,
        message: cleanMessage,
        date: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" })
      });

      this.visitorName = "";
      this.topic = "Design & Theme";
      this.message = "";
      this.errorMsg = "";
    }
  },
  template: `
    <div class="guestbook-layout">
      <form class="card" @submit.prevent="submitEntry" novalidate>
        <h3>Leave a Note</h3>
        <div class="form-group">
          <label for="visitor-name">Your Name</label>
          <input id="visitor-name" v-model="visitorName" type="text" placeholder="e.g., Juan Dela Cruz">
        </div>

        <div class="form-group">
          <label for="feedback-topic">Feedback Category</label>
          <select id="feedback-topic" v-model="topic">
            <option value="Design & Theme">Design &amp; Theme</option>
            <option value="Projects">Projects &amp; Experience</option>
            <option value="Recommendation">Recommendation</option>
            <option value="General Greeting">General Greeting</option>
          </select>
        </div>

        <div class="form-group">
          <label for="visitor-message">Thoughts or Suggestions</label>
          <textarea id="visitor-message" v-model="message" rows="4" placeholder="Write your message here..."></textarea>
        </div>

        <p v-if="errorMsg" class="form-error">{{ errorMsg }}</p>
        <button type="submit" class="btn btn-primary">Post Comment</button>
      </form>

      <div class="entries-list">
        <article v-for="entry in entries" :key="entry.id" class="card">
          <div class="entry-header">
            <strong>{{ entry.name }}</strong>
            <span class="year-pill">{{ entry.topic }} &bull; {{ entry.date }}</span>
          </div>
          <p>{{ entry.message }}</p>
        </article>
      </div>
    </div>
  `
};

createApp({
  components: {
    "skills-component": SkillsComponent,
    "gallery-component": GalleryComponent,
    "guestbook-component": GuestbookComponent
  },
  data() {
    return {
      mobileMenuOpen: false,
      selectedExperienceCategory: "All",
      experienceCategories: ["All", "Experience", "Projects"],
      galleryItems: [
        {
            id: 1,
            title: "Family Picture",
            category: "Family",
            caption: "Dinner with parents, brother, sister-in-law, and niece",
            image: "images/family.jpg",
        },
        {
          id: 2,
            title: "My cat Theon",
            category: "Pet",
            caption: "He is a British Shorthair",
            image: "images/theon.jpg",
            bg: "#EAB8C3",
            symbol: "\u273F"
        },
        {
          id: 3,
          title: "Xmas Party",
          category: "Friends",
          caption: "Christmas party with classmates and adviser at APC during Senior High School",
          image: "images/shs.jpg",
        },
        {
          id: 4,
          title: "Gang",
          category: "Friends",
          caption: "Insert Richard and Baste",
          image: "images/gang.jpg",
        },
        {
            id: 5,
            title: "Gym",
            category: "Hobbies",
            caption: "Picture with coach friend at the gym",
            image: "images/gym.jpg",
        },
        {
            id: 6,
            title: "Theon again",
            category: "Pet",
            caption: "Sleepy cat",
            image: "images/theon2.jpg",
        },
        {
            id: 7,
            title: "Theon again again",
            category: "Pet",
            caption: "Miao",
            image: "images/theon3.png",
        },
        {
            id: 8,
            title: "Me",
            category: "Selfie",
            caption: "No filter",
            image: "images/me.jpg",
        },
        {
            id: 9,
            title: "Rei Ayanami",
            category: "Anime",
            caption: "Neon Genesis Evangelion",
            image: "images/reiwebicon.png",
        }
      ]
    };
  }
}).mount("#app");