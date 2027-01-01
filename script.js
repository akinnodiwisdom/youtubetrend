
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

/* FIREBASE CONFIGURATION */

const firebaseConfig = {
  apiKey: "AIzaSyBOHx5DqJT2Ga0EX3hsZpADi_QZUkdyO9A",
  authDomain: "trendtube-55055.firebaseapp.com",
  projectId: "trendtube-55055",
  storageBucket: "trendtube-55055.firebasestorage.app",
  messagingSenderId: "557568839697",
  appId: "1:557568839697:web:b2f80070d09e09ed2de1b0"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);

const $ = (id) => document.getElementById(id);

let generationCount = 0;
let lastTopics = [];
let selectedVideoIdea = "";

const FREE_LIMIT = 2;
const PLUS_LIMIT = 7;
const SUPPORT_EMAIL = "trendtubeyoutube@gmail.com";

const countries = [
"Afghanistan","Albania","Algeria","Andorra","Angola","Argentina",
"Armenia","Australia","Austria","Azerbaijan","Bahamas","Bahrain",
"Bangladesh","Barbados","Belgium","Benin","Bolivia","Botswana",
"Brazil","Bulgaria","Burkina Faso","Burundi","Cambodia","Cameroon",
"Canada","Chile","China","Colombia","Costa Rica","Croatia","Cuba",
"Cyprus","Czechia","Denmark","Dominican Republic","Ecuador","Egypt",
"Ethiopia","Finland","France","Gabon","Gambia","Georgia","Germany",
"Ghana","Greece","Guinea","Guyana","Haiti","Hungary","Iceland",
"India","Indonesia","Iran","Iraq","Ireland","Israel","Italy",
"Ivory Coast","Jamaica","Japan","Jordan","Kazakhstan","Kenya",
"Kuwait","Lebanon","Liberia","Libya","Madagascar","Malawi",
"Malaysia","Mali","Malta","Mauritania","Mauritius","Mexico",
"Morocco","Mozambique","Namibia","Nepal","Netherlands","New Zealand",
"Niger","Nigeria","North Korea","North Macedonia","Norway","Oman",
"Pakistan","Panama","Peru","Philippines","Poland","Portugal",
"Qatar","Romania","Russia","Rwanda","Saudi Arabia","Senegal",
"Serbia","Sierra Leone","Singapore","Slovakia","Slovenia","Somalia",
"South Africa","South Korea","South Sudan","Spain","Sri Lanka",
"Sudan","Sweden","Switzerland","Syria","Taiwan","Tanzania",
"Thailand","Togo","Trinidad and Tobago","Tunisia","Turkey","Uganda",
"Ukraine","United Arab Emirates","United Kingdom","United States",
"Uruguay","Uzbekistan","Venezuela","Vietnam","Yemen","Zambia",
"Zimbabwe","Antigua and Barbuda","Belarus","Belize","Bhutan",
"Bosnia and Herzegovina","Brunei","Cabo Verde","Central African Republic",
"Chad","Comoros","Democratic Republic of the Congo","Djibouti",
"Dominica","El Salvador","Equatorial Guinea","Eritrea","Estonia",
"Eswatini","Fiji","Grenada","Guatemala","Honduras","Kiribati",
"Kyrgyzstan","Laos","Latvia","Lesotho","Liechtenstein","Lithuania",
"Luxembourg","Maldives","Marshall Islands","Micronesia","Moldova",
"Monaco","Mongolia","Montenegro","Myanmar","Nauru","Palau",
"Palestine","Papua New Guinea","Paraguay","Samoa","San Marino",
"Sao Tome and Principe","Seychelles","Solomon Islands","Suriname",
"Tajikistan","Timor-Leste","Tonga","Turkmenistan","Tuvalu",
"Vanuatu","Vatican City"
];

const niches = [
"All Niches","Football","Basketball","Tennis","Boxing","UFC and MMA",
"Cricket","Athletics","Formula 1","WWE","Sports News",
"Football Transfers","Football Analysis","Gaming","Mobile Gaming",
"PC Gaming","Console Gaming","Minecraft","Roblox","GTA","Fortnite",
"eSports","Gaming News","Comedy","Memes","Entertainment",
"Celebrity News","Celebrity Gossip","Movies","TV Shows","Nollywood",
"Hollywood","Music","Music News","Reality Shows","Pop Culture",
"Influencer News","Celebrity Lifestyle","Artificial Intelligence",
"AI Tools","AI News","Robotics","Technology","Tech Reviews",
"Gadgets","Smartphones","Apps","Software","Programming",
"Cybersecurity","Science and Innovation","Business","Entrepreneurship",
"Startups","Online Business","Digital Marketing","Making Money",
"Personal Finance","Investing","Cryptocurrency","E-commerce",
"Side Hustles","Career Development","Education","History","Geography",
"Science","Mathematics","Psychology","Philosophy","General Knowledge",
"Interesting Facts","Documentaries","Space and Astronomy",
"Language Learning","Study Tips","Biography","Content Creation",
"YouTube Growth","YouTube Tutorials","Video Editing","Graphic Design",
"Photography","Animation","Filmmaking","Storytelling","Podcasting",
"Social Media","Website Development","Fashion","Beauty","Skincare",
"Food","Cooking","Travel","Fitness","Personal Development",
"Productivity","Motivation","Relationships","Luxury Lifestyle",
"Cars","Motorcycles","Real Estate","Architecture","Animals",
"Wildlife","Nature","Environment","Religion","Culture",
"Politics and Current Affairs","News","True Crime","Mystery",
"Horror","Survival","DIY and Crafts","Gardening","Agriculture",
"Product Reviews","ASMR","Kids and Family","Other / Custom Niche"
];

/* GENERAL HELPERS */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[char]));
}

function setStatus(message) {
  const status = $("accountStatus");
  if (status) status.textContent = message;
}

function getFirebaseError(error) {
  const messages = {
    "auth/email-already-in-use": "This email already has an account. Please log in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Your password must contain at least 6 characters.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/user-not-found": "No account was found with this email.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/network-request-failed": "Network error. Check your internet connection.",
    "auth/user-disabled": "This account has been disabled.",
    "auth/missing-email": "Please enter your email address first."
  };

  return messages[error.code] || error.message || "Something went wrong. Please try again.";
}

function copyText(text) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => alert("Copied successfully!"))
      .catch(() => alert("Copy is unavailable in this browser."));
  } else {
    alert("Copy is unavailable in this browser.");
  }
}

/* COUNTRY AND NICHE SELECTORS */

function setupSelectors() {
  const countrySelect = $("countrySelect");
  const nicheSelect = $("nicheSelect");

  if (countrySelect) {
    countrySelect.innerHTML = countries.map(country =>
      `<option value="${escapeHTML(country)}">${escapeHTML(country)}</option>`
    ).join("");

    countrySelect.value = "Nigeria";
  }

  if (nicheSelect) {
    nicheSelect.innerHTML = niches.map(niche =>
      `<option value="${escapeHTML(niche)}">${escapeHTML(niche)}</option>`
    ).join("");
  }

  const countrySearch = $("countrySearch");

  countrySearch?.addEventListener("input", () => {
    if (!countrySelect) return;

    const term = countrySearch.value.toLowerCase();
    const current = countrySelect.value;

    const filtered = countries.filter(country =>
      country.toLowerCase().includes(term)
    );

    countrySelect.innerHTML = filtered.map(country =>
      `<option value="${escapeHTML(country)}">${escapeHTML(country)}</option>`
    ).join("");

    if (filtered.includes(current)) {
      countrySelect.value = current;
    }
  });
}

/* DAILY GENERATION LIMITS */

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadGenerationCount() {
  const savedDate = localStorage.getItem("trendtubeUsageDate");

  if (savedDate !== getTodayKey()) {
    generationCount = 0;
    localStorage.setItem("trendtubeUsageDate", getTodayKey());
    localStorage.setItem("trendtubeUsageCount", "0");
  } else {
    generationCount = Number(
      localStorage.getItem("trendtubeUsageCount") || 0
    );
  }
}

function saveGenerationCount() {
  localStorage.setItem("trendtubeUsageDate", getTodayKey());
  localStorage.setItem("trendtubeUsageCount", String(generationCount));
}

function getLimit() {
  return localStorage.getItem("trendtubePlan") === "plus"
    ? PLUS_LIMIT
    : FREE_LIMIT;
}

function getTopicAmount() {
  return localStorage.getItem("trendtubePlan") === "plus" ? 7 : 2;
}

function updateCounter() {
  const counter = $("usageCounter");
  if (!counter) return;

  const remaining = Math.max(0, getLimit() - generationCount);
  counter.textContent = `${remaining} generations remaining today`;
}

/* VIDEO IDEA GENERATOR */

function makeTopics(niche, country, amount) {
  const subject = niche === "All Niches" ? "YouTube trends" : niche;

  const ideas = [
    `The biggest ${subject} story people in ${country} are talking about`,
    `What nobody tells you about ${subject}`,
    `5 surprising facts about ${subject}`,
    `The moment that changed ${subject} forever`,
    `Why everyone is suddenly interested in ${subject}`,
    `The truth behind the latest ${subject} debate`,
    `What could happen next in ${subject}?`
  ];

  const hooks = [
    "Wait until you hear what happened next.",
    "Almost nobody noticed this detail.",
    "This changes the whole story.",
    "Here is what you need to know.",
    "The ending might surprise you.",
    "People are divided over this.",
    "Let's break it down."
  ];

  return Array.from({ length: amount }, (_, index) => {
    const ideaIndex = (generationCount * 2 + index) % ideas.length;

    return {
      title: ideas[ideaIndex],
      hook: hooks[ideaIndex],
      caption: `Let's talk about ${subject}. What do you think?`,
      hashtags: `#${subject.replace(/[^a-z0-9]/gi, "")} #YouTube #${country.replace(/\s/g, "")}`
    };
  });
}

function renderTopics(topics) {
  const results = $("results");
  if (!results) return;

  results.innerHTML = topics.map((topic, index) => `
    <article class="result-card">
      <span class="badge">TOPIC ${index + 1}</span>
      <h3>${escapeHTML(topic.title)}</h3>
      <p><strong>Hook:</strong> ${escapeHTML(topic.hook)}</p>
      <p><strong>Caption:</strong> ${escapeHTML(topic.caption)}</p>
      <p><strong>Hashtags:</strong> ${escapeHTML(topic.hashtags)}</p>

      <button class="copy-btn" data-copy-topic="${index}">
        Copy topic
      </button>

      <button class="use-idea-btn" data-use-topic="${index}">
        Use this idea for hashtags
      </button>
    </article>
  `).join("");

  results.querySelectorAll("[data-copy-topic]").forEach(button => {
    button.addEventListener("click", () => {
      copyTopic(Number(button.dataset.copyTopic));
    });
  });

  results.querySelectorAll("[data-use-topic]").forEach(button => {
    button.addEventListener("click", () => {
      useTopicForHashtags(Number(button.dataset.useTopic));
    });
  });
}

function generateTopics() {
  const niche = $("nicheSelect")?.value || "All Niches";
  const country = $("countrySelect")?.value || "Nigeria";

  if (generationCount >= getLimit()) {
    alert("You have reached today's generation limit. Upgrade to TrendTube Plus for more generations.");
    return;
  }

  lastTopics = makeTopics(niche, country, getTopicAmount());
  generationCount++;

  saveGenerationCount();
  renderTopics(lastTopics);
  updateCounter();

  $("results")?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function copyTopic(index) {
  const topic = lastTopics[index];
  if (!topic) return;

  const text =
    `${topic.title}\n\n` +
    `Hook: ${topic.hook}\n` +
    `Caption: ${topic.caption}\n` +
    `Hashtags: ${topic.hashtags}`;

  copyText(text);
}

function regenerateTopics() {
  if (!lastTopics.length) {
    generateTopics();
    return;
  }

  const niche = $("nicheSelect")?.value || "All Niches";
  const country = $("countrySelect")?.value || "Nigeria";

  lastTopics = makeTopics(niche, country, lastTopics.length);
  renderTopics(lastTopics);
}

/* HASHTAG CREATOR */

function openHashtagTool() {
  const workspace = $("hashtagWorkspace");
  if (!workspace) return;

  workspace.classList.add("active");

  if (selectedVideoIdea && $("hashtagTopic")) {
    $("hashtagTopic").value = selectedVideoIdea;
  }

  workspace.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function useTopicForHashtags(index) {
  const topic = lastTopics[index];
  if (!topic) return;

  selectedVideoIdea = topic.title;

  if ($("hashtagTopic")) {
    $("hashtagTopic").value = selectedVideoIdea;
  }

  openHashtagTool();
}

function createHashtags(topic) {
  const stopWords = new Set([
    "the","and","for","with","that","this","what","when","where",
    "why","how","are","was","were","from","about","into","people",
    "nobody","everyone","could","would","should","your","their",
    "they","them","you","its","have","has","who","will","over"
  ]);

  const words = topic
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(word =>
      word.length > 2 &&
      !stopWords.has(word) &&
      !/^\d+$/.test(word)
    );

  const uniqueWords = [...new Set(words)];

  const tags = uniqueWords
    .slice(0, 8)
    .map(word => "#" + word);

  const generalTags = [
    "#YouTube",
    "#Shorts",
    "#Trending",
    "#ContentCreator"
  ];

  return [...tags, ...generalTags].join(" ");
}

function generateHashtags() {
  const topic = $("hashtagTopic")?.value.trim();

  if (!topic) {
    alert("Please enter or select a video idea first.");
    return;
  }

  const hashtags = createHashtags(topic);
  const results = $("hashtagResults");

  if (results) {
    results.innerHTML = `
      <div class="hashtag-output">
        <h3>Your Hashtags</h3>
        <p>${escapeHTML(hashtags)}</p>
      </div>
    `;
  }
}

function copyHashtags() {
  const results = $("hashtagResults");
  if (!results) return;

  const text = results.innerText.trim();

  if (!text) {
    alert("Generate your hashtags first.");
    return;
  }

  copyText(text.replace("Your Hashtags", "").trim());
}

/* ACCOUNT MODAL */

function openModal(id) {
  $(id)?.classList.remove("hidden");
}

function closeModal(id) {
  $(id)?.classList.add("hidden");
}

function showPlan() {
  alert("TrendTube Plus features and payments are not connected yet.");
}

function showLoginForm() {
  $("loginForm")?.classList.remove("hidden");
  $("signupForm")?.classList.add("hidden");

  $("loginTab")?.classList.add("active");
  $("signupTab")?.classList.remove("active");

  setStatus("");
}

function showSignupForm() {
  $("signupForm")?.classList.remove("hidden");
  $("loginForm")?.classList.add("hidden");

  $("signupTab")?.classList.add("active");
  $("loginTab")?.classList.remove("active");

  setStatus("");
}

async function registerUser(event) {
  event.preventDefault();

  const name = $("signupName")?.value.trim();
  const email = $("signupEmail")?.value.trim();
  const password = $("signupPassword")?.value;

  if (!name || !email || !password) {
    setStatus("Please complete all registration fields.");
    return;
  }

  if (password.length < 6) {
    setStatus("Your password must contain at least 6 characters.");
    return;
  }

  const button = $("signupForm")?.querySelector('[type="submit"]');

  if (button) button.disabled = true;
  setStatus("Creating your TrendTube account...");

  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(credential.user, {
      displayName: name
    });

    setStatus("Your account has been created successfully!");

    $("signupForm")?.reset();

    setTimeout(() => closeModal("accountModal"), 1200);

  } catch (error) {
    setStatus(getFirebaseError(error));
  } finally {
    if (button) button.disabled = false;
  }
}

async function loginUser(event) {
  event.preventDefault();

  const email = $("loginEmail")?.value.trim();
  const password = $("loginPassword")?.value;

  if (!email || !password) {
    setStatus("Please enter your email and password.");
    return;
  }

  const button = $("loginForm")?.querySelector('[type="submit"]');

  if (button) button.disabled = true;
  setStatus("Logging you in...");

  try {
    await signInWithEmailAndPassword(auth, email, password);

    setStatus("Login successful! Welcome to TrendTube.");

    $("loginForm")?.reset();

    setTimeout(() => closeModal("accountModal"), 1000);

  } catch (error) {
    setStatus(getFirebaseError(error));
  } finally {
    if (button) button.disabled = false;
  }
}

async function resetPassword() {
  const email = $("loginEmail")?.value.trim();

  if (!email) {
    setStatus("Enter your email address first, then tap Forgot password.");
    return;
  }

  setStatus("Sending password reset email...");

  try {
    await sendPasswordResetEmail(auth, email);
    setStatus("Password reset email sent. Check your inbox.");
  } catch (error) {
    setStatus(getFirebaseError(error));
  }
}

async function logoutUser() {
  try {
    await signOut(auth);
    alert("You have logged out successfully.");
  } catch (error) {
    alert(getFirebaseError(error));
  }
}

function setupAccountForms() {
  $("loginTab")?.addEventListener("click", showLoginForm);
  $("signupTab")?.addEventListener("click", showSignupForm);

  $("loginForm")?.addEventListener("submit", loginUser);
  $("signupForm")?.addEventListener("submit", registerUser);

  $("resetPasswordBtn")?.addEventListener("click", resetPassword);

  document.querySelectorAll("[data-logout]").forEach(button => {
    button.addEventListener("click", logoutUser);
  });

  onAuthStateChanged(auth, user => {
    window.trendTubeUser = user || null;

    document.querySelectorAll("[data-auth-user]").forEach(element => {
      element.textContent = user
        ? (user.displayName || user.email)
        : "Guest";
    });

    document.querySelectorAll("[data-logout]").forEach(button => {
      button.style.display = user ? "" : "none";
    });

    document.querySelectorAll("[data-login-required]").forEach(element => {
      element.style.display = user ? "none" : "";
    });

    document.querySelectorAll("[data-open-modal]").forEach(button => {
      if (button.dataset.openModal === "accountModal") {
        button.style.display = user ? "none" : "";
      }
    });
  });
}

/* CUSTOMER SUPPORT */

function setupCustomerService() {
  const form = $("supportForm");
  const status = $("supportStatus");

  form?.addEventListener("submit", event => {
    event.preventDefault();

    const name = $("supportName")?.value.trim();
    const email = $("supportEmail")?.value.trim();
    const subject = $("supportSubject")?.value.trim();
    const message = $("supportMessage")?.value.trim();

    if (!name || !email || !subject || !message) {
      if (status) status.textContent = "Please complete all fields.";
      return;
    }

    const body =
      `Customer Service Message\n\n` +
      `Name: ${name}\n` +
      `Email: ${email}\n\n` +
      `Message:\n${message}`;

    const link =
      `mailto:${SUPPORT_EMAIL}` +
      `?subject=${encodeURIComponent("TrendTube Support: " + subject)}` +
      `&body=${encodeURIComponent(body)}`;

    if (status) {
      status.textContent = "Opening your email app. Please send the prepared message there.";
    }

    window.location.href = link;
  });
}

/* ADVERTISING ENQUIRY */

function setupAdvertForm() {
  const form = $("advertEnquiryForm");
  if (!form) return;

  form.addEventListener("submit", event => {
    event.preventDefault();

    const business = $("businessName")?.value.trim();
    const email = $("businessEmail")?.value.trim();
    const description = $("advertDescription")?.value.trim();
    const duration = $("advertDuration")?.value.trim();
    const link = $("advertLink")?.value.trim();

    if (!business || !email || !description) {
      alert("Please complete the required advertising fields.");
      return;
    }

    const body =
      `TrendTube Ad
