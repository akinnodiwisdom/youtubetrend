
const $ = (id) => document.getElementById(id);

const nicheEl = $("niche");
const topicEl = $("topic");
const generateBtn = $("generate");
const resultsEl = $("results");
const cardsEl = $("resultCards");
const loadingEl = $("loading");

const today = new Date().toISOString().slice(0, 10);
const usageKey = "trendtube_usage_" + today;

let usage = Number(localStorage.getItem(usageKey) || 0);

const ideaBank = {
  Football: [
    ["The football moment nobody expected", "This changed the game completely...", "football, soccer, footballnews, footballshorts"],
    ["The biggest mistake in football history", "One decision changed everything...", "footballfacts, soccer, footballstories"],
    ["When an underdog shocked the world", "Nobody thought they could win...", "footballhistory, underdog, soccer"],
    ["The match that fans will never forget", "This game had everything...", "football, matchday, footballshorts"],
    ["A football record that sounds impossible", "You probably didn't know this...", "footballrecords, footballfacts, soccer"]
  ],
  Gaming: [
    ["The gaming secret most players miss", "Wait until you discover this...", "gaming, gamingshorts, gamer"],
    ["The game challenge that seems impossible", "Almost nobody can complete this...", "gamingchallenge, gameplay, gaming"],
    ["A gaming moment that shocked everyone", "Nobody expected this to happen...", "gamingmoments, gamer, shorts"]
  ],
  Comedy: [
    ["The most unexpected everyday situation", "You won't see the ending coming...", "comedy, funnyvideos, shorts"],
    ["When everything goes completely wrong", "This is too relatable...", "funny, comedyshorts, relatable"],
    ["Things that only happen to you", "Why does this always happen?", "comedy, relatable, funny"]
  ],
  General: [
    ["A surprising fact most people don't know", "You might find this hard to believe...", "facts, interestingfacts, shorts"],
    ["The mystery that still confuses people", "The answer is stranger than you think...", "mystery, facts, curiosity"],
    ["Something ordinary with an unusual story", "There is more to this than you think...", "didyouknow, facts, learning"]
  ]
};

function getPlan() {
  const selector = $("plan") || document.querySelector('[name="plan"]');
  return selector && selector.value.toLowerCase().includes("plus")
    ? "plus"
    : "free";
}

function getLimit() {
  return getPlan() === "plus" ? 5 : 2;
}

function getIdeasPerGeneration() {
  return getPlan() === "plus" ? 7 : 2;
}

function updateUsage() {
  let usageDisplay = $("usageDisplay");

  if (!usageDisplay) {
    usageDisplay = document.createElement("p");
    usageDisplay.id = "usageDisplay";
    usageDisplay.style.cssText =
      "text-align:center;color:#f4c542;font-size:14px;margin:14px 0;";
    generateBtn.insertAdjacentElement("afterend", usageDisplay);
  }

  usageDisplay.textContent =
    `${usage} of ${getLimit()} generations used today`;
}

function makeIdeas(count) {
  const niche = nicheEl?.value || "General";
  const bank = ideaBank[niche] || ideaBank.General;
  const requestedTopic = topicEl?.value.trim();

  const shuffled = [...bank].sort(() => Math.random() - 0.5);
  const ideas = [];

  for (let i = 0; i < count; i++) {
    const item = shuffled[i % shuffled.length];
    const topic = requestedTopic
      ? `${requestedTopic}: ${item[0]}`
      : item[0];

    ideas.push({
      topic,
      hook: item[1],
      caption: `${topic}. Watch till the end and tell us what you think!`,
      hashtags: "#" + item[2].split(",").join(" #")
    });
  }

  return ideas;
}

function renderIdeas(ideas) {
  cardsEl.innerHTML = "";

  ideas.forEach((idea, index) => {
    const card = document.createElement("article");
    card.style.cssText =
      "background:#171717;border:1px solid #383838;border-radius:14px;padding:17px;margin:14px 0;";

    const heading = document.createElement("h3");
    heading.textContent = `IDEA ${index + 1}: ${idea.topic}`;
    heading.style.color = "#ffca28";

    const content = document.createElement("div");
    content.style.cssText = "color:white;line-height:1.6;";

    const hook = document.createElement("p");
    hook.innerHTML = "<strong>HOOK</strong><br>";
    hook.append(document.createTextNode(idea.hook));

    const caption = document.createElement("p");
    caption.innerHTML = "<strong>CAPTION</strong><br>";
    caption.append(document.createTextNode(idea.caption));

    const hashtags = document.createElement("p");
    hashtags.innerHTML = "<strong>HASHTAGS</strong><br>";
    hashtags.append(document.createTextNode(idea.hashtags));

    content.append(hook, caption, hashtags);

    const copyBtn = document.createElement("button");
    copyBtn.textContent = "Copy this idea";
    copyBtn.style.cssText =
      "background:#ffca28;color:#111;border:0;border-radius:8px;padding:11px 15px;font-weight:bold;margin-top:8px;";

    copyBtn.addEventListener("click", async () => {
      const text = `${idea.topic}\n\nHOOK:\n${idea.hook}\n\nCAPTION:\n${idea.caption}\n\nHASHTAGS:\n${idea.hashtags}`;
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = "Copied!";
      } catch {
        copyBtn.textContent = "Copy unavailable";
      }
    });

    card.append(heading, content, copyBtn);
    cardsEl.appendChild(card);
  });

  if (resultsEl) resultsEl.style.display = "block";
}

generateBtn.addEventListener("click", () => {
  updateUsage();

  if (usage >= getLimit()) {
    alert(
      getPlan() === "plus"
        ? "You've used all your generations for today. Your limit resets tomorrow."
        : "You've used your 2 free generations for today. TrendTube Plus offers 5 generations daily."
    );
    return;
  }

  if (loadingEl) loadingEl.style.display = "block";
  generateBtn.disabled = true;

  setTimeout(() => {
    const ideas = makeIdeas(getIdeasPerGeneration());

    usage++;
    localStorage.setItem(usageKey, String(usage));

    renderIdeas(ideas);
    updateUsage();

    if (loadingEl) loadingEl.style.display = "none";
    generateBtn.disabled = false;
  }, 900);
});

updateUsage();
