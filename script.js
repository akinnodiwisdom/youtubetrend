
const trendingTopics = [
  "Why football clubs are changing their tactics",
  "The gaming challenge taking over the internet",
  "AI tools changing how people work",
  "The biggest football rivalries explained",
  "Why this comedy trend is going viral",
  "The future of smartphones",
  "How creators grow on YouTube",
  "The music artists dominating the charts",
  "Unexpected football moments",
  "The technology that could change gaming"
];

const demoPackages = {
  Football: {
    titles: [
      "Football Just Changed Forever",
      "Nobody Expected This From Football",
      "The Truth Behind Modern Football",
      "This Is Why Fans Are Shocked",
      "Football's Biggest Turning Point"
    ],
    thumbnail: "THE GAME CHANGED",
    image: "A dramatic football stadium, a player in silhouette, bright red lighting and yellow headline text.",
    colors: "Red, yellow and black",
    hook: "Everyone thought they knew how football worked. Then something happened that changed the conversation.",
    outline: [
      "Introduce the big football question.",
      "Explain the background and key events.",
      "Show the most surprising moment.",
      "Explain why fans are talking about it.",
      "End with a strong question for viewers."
    ],
    description: "Football is always changing. In this video, we explore the story, the key moments and why fans are paying attention.",
    hashtags: "#Football #Soccer #FootballNews #YouTube",
    pinned: "What do you think? Tell us your opinion below.",
    shorts: "Turn the most surprising moment into a 30-second fast-paced story."
  },
  Gaming: {
    titles: [
      "This Gaming Challenge Is Insane",
      "Gamers Were Not Ready For This",
      "The Gaming World Is Changing",
      "Nobody Saw This Coming",
      "This Could Change Gaming Forever"
    ],
    thumbnail: "GAMING GOT CRAZY",
    image: "A dramatic gaming setup with a glowing screen, red neon lights and yellow text.",
    colors: "Red, yellow and dark purple",
    hook: "Imagine entering a game thinking it will be easy, only to discover something nobody prepared you for.",
    outline: [
      "Introduce the game or challenge.",
      "Explain the rules and expectations.",
      "Reveal the unexpected twist.",
      "Show the biggest moment.",
      "Finish with a viewer question."
    ],
    description: "Today we're exploring a gaming challenge and the unexpected moments that make gaming entertaining.",
    hashtags: "#Gaming #Gamer #GamingCommunity #YouTube",
    pinned: "Would you attempt this challenge? Let us know!",
    shorts: "Cut the biggest unexpected moment into a quick 30-second Short."
  }
};

const fallbackPackage = {
  titles: [
    "Nobody Expected This",
    "The Truth Everyone Missed",
    "This Changes Everything",
    "You Need To See This",
    "The Story Behind The Trend"
  ],
  thumbnail: "WHAT HAPPENED?",
  image: "A bold close-up image related to the selected topic with dramatic lighting.",
  colors: "Red, yellow and black",
  hook: "What if everything you thought you knew about this topic was wrong? Here's what happened.",
  outline: [
    "Introduce the topic.",
    "Explain the background.",
    "Reveal the main discovery.",
    "Explore why it matters.",
    "End with a question."
  ],
  description: "Discover the story behind this topic, the important details and why people are talking about it.",
  hashtags: "#Trending #YouTube #Creator #Explore",
  pinned: "What is your opinion? Share it in the comments.",
  shorts: "Create a quick version highlighting the biggest surprise."
};

const $ = id => document.getElementById(id);

const results = $("results");
const loading = $("loading");
const packageContent = $("packageContent");
const resultCards = $("resultCards");
const topicInput = $("topic");
const generateButton = $("generate");

document.querySelectorAll('input[name="topicMode"]').forEach(input => {
  input.addEventListener("change", () => {
    const ownTopic = document.querySelector(
      'input[name="topicMode"]:checked'
    ).value === "own";

    topicInput.hidden = !ownTopic;
    topicInput.required = ownTopic;

    if (ownTopic) topicInput.focus();
  });
});

function createPackage(topic, niche, country) {
  const source = demoPackages[niche] || fallbackPackage;

  const titles = source.titles.map((title, index) =>
    `${title} — ${[94, 91, 88, 85, 82][index]}/100`
  );

  return {
    topic,
    niche,
    country,
    score: 87,
    titles,
    thumbnail: source.thumbnail,
    image: source.image,
    colors: source.colors,
    hook: source.hook,
    outline: source.outline,
    description: source.description,
    hashtags: source.hashtags,
    pinned: source.pinned,
    shorts: source.shorts
  };
}

function renderCard(title, content, id) {
  const card = document.createElement("article");
  card.className = "result-card";

  const heading = document.createElement("h3");
  heading.textContent = title;

  const body = document.createElement("div");

  if (Array.isArray(content)) {
    const list = document.createElement("ol");
    content.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    });
    body.appendChild(list);
  } else {
    const paragraph = document.createElement("p");
    paragraph.textContent = content;
    body.appendChild(paragraph);
  }

  const button = document.createElement("button");
  button.textContent = "Copy";

  button.addEventListener("click", async () => {
    await copyText(contentToText(content));
    button.textContent = "Copied!";
    setTimeout(() => button.textContent = "Copy", 1500);
  });

  card.append(heading, body, button);
  return card;
}

function contentToText(content) {
  return Array.isArray(content)
    ? content.map((item, index) => `${index + 1}. ${item}`).join("\n")
    : content;
}

function renderPackage(data) {
  $("score").textContent = data.score;
  resultCards.replaceChildren();

  const cards = [
    ["5 VIRAL TITLES", data.titles],
    ["THUMBNAIL IDEA", `${data.thumbnail}\n\n${data.image}\n\nColours: ${data.colors}`],
    ["HOOK — FIRST 5 SECONDS", data.hook],
    ["SCRIPT OUTLINE", data.outline],
    ["DESCRIPTION", data.description],
    ["HASHTAGS", data.hashtags],
    ["PINNED COMMENT", data.pinned],
    ["SHORTS VERSION", data.shorts]
  ];

  cards.forEach(([title, content]) => {
    resultCards.appendChild(renderCard(title, content));
  });

  $("copyAll").onclick = async () => {
    const all = [
      `TOPIC: ${data.topic}`,
      `NICHE: ${data.niche}`,
      `COUNTRY: ${data.country}`,
      `TREND SCORE: ${data.score}/100`,
      ...cards.map(([title, content]) =>
        `\n${title}\n${contentToText(content)}`
      )
    ].join("\n");

    await copyText(all);
    $("copyAll").textContent = "Copied successfully!";
    setTimeout(() => {
      $("copyAll").textContent = "Copy All Package";
    }, 1800);
  };
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

async function generatePackage() {
  const niche = $("niche").value;
  const country = $("country").value;
  const mode = document.querySelector(
    'input[name="topicMode"]:checked'
  ).value;

  const topic = mode === "own"
    ? topicInput.value.trim()
    : trendingTopics[Math.floor(Math.random() * trendingTopics.length)];

  if (mode === "own" && !topic) {
    alert("Please enter your video topic first.");
    return;
  }

  results.hidden = false;
  loading.hidden = false;
  packageContent.hidden = true;
  generateButton.disabled = true;
  generateButton.textContent = "Generating...";

  results.scrollIntoView({ behavior: "smooth" });

  try {
    // DEMO MODE:
    // Replace this mock with fetch("/api/generate") later.
    await new Promise(resolve => setTimeout(resolve, 1800));

    const data = createPackage(topic, niche, country);

    renderPackage(data);
    loading.hidden = true;
    packageContent.hidden = false;
  } catch (error) {
    loading.hidden = true;
    alert("Something went wrong. Please try again.");
  } finally {
    generateButton.disabled = false;
    generateButton.innerHTML = 'Generate My Package <span>→</span>';
  }
}

generateButton.addEventListener("click", generatePackage);

trendingTopics.forEach((topic, index) => {
  const item = document.createElement("article");
  item.className = "trend-item";

  const rank = document.createElement("span");
  rank.className = "rank";
  rank.textContent = String(index + 1).padStart(2, "0");

  const text = document.createElement("p");
  text.textContent = topic;

  item.append(rank, text);
  $("trendingList").appendChild(item);
});
