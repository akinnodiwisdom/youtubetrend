
const $ = (id) => document.getElementById(id);

let generationCount = 0;
let lastTopics = [];

const FREE_LIMIT = 2;
const PLUS_LIMIT = 7;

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

function setupSelectors() {
  const countrySelect = $("countrySelect");
  const nicheSelect = $("nicheSelect");

  if (countrySelect) {
    countrySelect.innerHTML = countries.map(country =>
      `<option value="${country}">${country}</option>`
    ).join("");
    countrySelect.value = "Nigeria";
  }

  if (nicheSelect) {
    nicheSelect.innerHTML = niches.map(niche =>
      `<option value="${niche}">${niche}</option>`
    ).join("");
  }

  const countrySearch = $("countrySearch");

  if (countrySearch && countrySelect) {
    countrySearch.addEventListener("input", () => {
      const term = countrySearch.value.toLowerCase();

      const filtered = countries.filter(c =>
        c.toLowerCase().includes(term)
      );

      countrySelect.innerHTML = filtered.map(c =>
        `<option value="${c}">${c}</option>`
      ).join("");
    });
  }
}

function getLimit() {
  return localStorage.getItem("trendtubePlan") === "plus"
    ? PLUS_LIMIT : FREE_LIMIT;
}

function updateCounter() {
  const counter = $("usageCounter");
  if (!counter) return;

  const remaining = Math.max(0, getLimit() - generationCount);
  counter.textContent = `${remaining} generations remaining today`;
}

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

  return Array.from({length: amount}, (_, i) => ({
    title: ideas[(generationCount * 2 + i) % ideas.length],
    hook: [
      "Wait until you hear what happened next.",
      "Almost nobody noticed this detail.",
      "This changes the whole story.",
      "Here is what you need to know.",
      "The ending might surprise you.",
      "People are divided over this.",
      "Let's break it down."
    ][i % 7],
    caption: `Let's talk about ${subject}. What do you think?`,
    hashtags: `#${subject.replace(/[^a-z0-9]/gi,"")} #YouTube #${country.replace(/\s/g,"")}`
  }));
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
      <button class="copy-btn" onclick="copyTopic(${index})">Copy topic</button>
    </article>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[char]));
}

function generateTopics() {
  const niche = $("nicheSelect")?.value || "All Niches";
  const country = $("countrySelect")?.value || "Nigeria";

  if (generationCount >= getLimit()) {
    alert("You have reached today's generation limit. Upgrade to TrendTube Plus for more generations.");
    return;
  }

  const amount = localStorage.getItem("trendtubePlan") === "plus" ? 7 : 2;

  lastTopics = makeTopics(niche, country, amount);
  generationCount++;

  renderTopics(lastTopics);
  updateCounter();

  $("results")?.scrollIntoView({
    behavior:"smooth",
    block:"start"
  });
}

function copyTopic(index) {
  const topic = lastTopics[index];
  if (!topic) return;

  const text = `${topic.title}\n\nHook: ${topic.hook}\nCaption: ${topic.caption}\nHashtags: ${topic.hashtags}`;

  navigator.clipboard.writeText(text)
    .then(() => alert("Topic copied!"))
    .catch(() => alert("Copy is unavailable in this browser."));
}

function regenerateTopics() {
  if (!lastTopics.length) {
    generateTopics();
    return;
  }

  const niche = $("nicheSelect")?.value || "All Niches";
  const country = $("countrySelect")?.value || "Nigeria";
  const amount = lastTopics.length;

  lastTopics = makeTopics(niche, country, amount);
  renderTopics(lastTopics);
}

function openModal(id) {
  $(id)?.classList.remove("hidden");
}

function closeModal(id) {
  $(id)?.classList.add("hidden");
}

function showPlan() {
  alert("TrendTube Plus account features will be connected when accounts and payments are added.");
}

/* CUSTOMER SERVICE */

function setupCustomerService() {
  const form = $("supportForm");
  const status = $("supportStatus");

  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = $("supportName")?.value.trim();
    const email = $("supportEmail")?.value.trim();
    const subject = $("supportSubject")?.value.trim();
    const message = $("supportMessage")?.value.trim();

    if (!name || !email || !subject || !message) {
      if (status) status.textContent = "Please complete all fields.";
      return;
    }

    const recipient = "trendtubeyoutube@gmail.com";

    const emailBody =
      `Customer Service Message\n\n` +
      `Name: ${name}\n` +
      `Email: ${email}\n\n` +
      `Message:\n${message}`;

    const mailtoLink =
      `mailto:${recipient}` +
      `?subject=${encodeURIComponent("TrendTube Support: " + subject)}` +
      `&body=${encodeURIComponent(emailBody)}`;

    if (status) {
      status.textContent = "Opening your email app. Please send the prepared message there.";
    }

    window.location.href = mailtoLink;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupSelectors();
  updateCounter();
  setupCustomerService();

  $("generateBtn")?.addEventListener("click", generateTopics);
  $("regenerateBtn")?.addEventListener("click", regenerateTopics);

  document.querySelectorAll("[data-open-modal]").forEach(button => {
    button.addEventListener("click", () =>
      openModal(button.dataset.openModal)
    );
  });

  document.querySelectorAll("[data-close-modal]").forEach(button => {
    button.addEventListener("click", () =>
      closeModal(button.dataset.closeModal)
    );
  });
});

window.copyTopic = copyTopic;
window.generateTopics = generateTopics;
window.regenerateTopics = regenerateTopics;
window.showPlan = showPlan;
window.openModal = openModal;
window.closeModal = closeModal;
