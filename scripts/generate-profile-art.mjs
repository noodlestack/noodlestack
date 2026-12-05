import { mkdir, writeFile } from "node:fs/promises";

const login = process.env.GITHUB_REPOSITORY_OWNER;
const token = process.env.GITHUB_TOKEN;

if (!login) throw new Error("GITHUB_REPOSITORY_OWNER is required");
if (!token) throw new Error("GITHUB_TOKEN is required");

const now = new Date();
const year = now.getUTCFullYear();
const from = `${year}-01-01T00:00:00Z`;
const query = `query {
  user(login: ${JSON.stringify(login)}) {
    login
    avatarUrl(size: 240)
    createdAt
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, first: 100) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 100, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name } }
        }
      }
    }
    contributionsCollection(from: ${JSON.stringify(from)}, to: ${JSON.stringify(now.toISOString())}) {
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "noodlestack-profile-art",
  },
  body: JSON.stringify({ query }),
});

if (!response.ok) {
  throw new Error(`GitHub GraphQL request failed (${response.status}): ${await response.text()}`);
}

const payload = await response.json();
if (payload.errors?.length) {
  throw new Error(`GitHub GraphQL query failed: ${payload.errors.map((error) => error.message).join("; ")}`);
}

const user = payload.data?.user;
if (!user) throw new Error(`GitHub user not found: ${login}`);

const avatarResponse = await fetch(user.avatarUrl, { headers: { "User-Agent": "noodlestack-profile-art" } });
if (!avatarResponse.ok) {
  throw new Error(`GitHub avatar request failed (${avatarResponse.status})`);
}
const avatarMime = (avatarResponse.headers.get("content-type") || "image/png").split(";")[0];
if (!avatarMime.startsWith("image/")) throw new Error(`Unexpected avatar content type: ${avatarMime}`);
const avatarData = `data:${avatarMime};base64,${Buffer.from(await avatarResponse.arrayBuffer()).toString("base64")}`;

const repositories = user.repositories.nodes;
const languageTotals = new Map();
for (const repository of repositories) {
  for (const edge of repository.languages.edges) {
    const name = edge.node.name;
    languageTotals.set(name, (languageTotals.get(name) || 0) + edge.size);
  }
}
const topLanguage = [...languageTotals.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
if (!topLanguage) throw new Error("No public repository language data was returned");

const calendar = user.contributionsCollection.contributionCalendar;
const days = calendar.weeks.flatMap((week) => week.contributionDays);
let bestStreak = 0;
let streak = 0;
for (const day of days) {
  streak = day.contributionCount > 0 ? streak + 1 : 0;
  bestStreak = Math.max(bestStreak, streak);
}
let lastActive = days.length - 1;
if (days[lastActive]?.date === now.toISOString().slice(0, 10) && days[lastActive].contributionCount === 0) lastActive -= 1;
let currentStreak = 0;
for (let index = lastActive; index >= 0 && days[index].contributionCount > 0; index -= 1) currentStreak += 1;

const createdAt = new Date(user.createdAt);
let accountAgeMonths = (now.getUTCFullYear() - createdAt.getUTCFullYear()) * 12 + now.getUTCMonth() - createdAt.getUTCMonth();
if (now.getUTCDate() < createdAt.getUTCDate()) accountAgeMonths -= 1;
accountAgeMonths = Math.max(0, accountAgeMonths);

const commits = user.contributionsCollection.totalCommitContributions;
const pullRequests = user.contributionsCollection.totalPullRequestContributions;
const reviews = user.contributionsCollection.totalPullRequestReviewContributions;
const followers = user.followers.totalCount;
const publicRepos = user.repositories.totalCount;
const stars = repositories.reduce((sum, repository) => sum + repository.stargazerCount, 0);
const level = Math.floor(commits / 50) + 1;
const xp = commits % 50;
const clampScore = (value) => Math.max(1, Math.min(20, Math.round(value)));
const attributes = [
  { name: "STR", score: clampScore(commits / 15), note: `${commits} commits` },
  { name: "DEX", score: clampScore(pullRequests + 1), note: `${pullRequests} pull requests` },
  { name: "INT", score: clampScore(reviews + 1), note: `${reviews} reviews` },
  { name: "WIS", score: clampScore(accountAgeMonths / 3), note: `${accountAgeMonths} months on GitHub` },
  { name: "CHA", score: clampScore(followers + 1), note: `${followers} followers` },
  { name: "CON", score: clampScore(currentStreak + 3), note: `${currentStreak}-day current streak` },
];

const xml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
}[character]));
const metricTiles = [
  ["PUBLIC REPOS", publicRepos],
  ["FOLLOWERS", followers],
  ["CONTRIBUTIONS", calendar.totalContributions],
  ["DAY STREAK", `${currentStreak}d`],
];
const tileMarkup = metricTiles.map(([label, value], index) => {
  const x = 314 + index * 145;
  return `<g>
    <rect x="${x}" y="137" width="134" height="58" rx="8" fill="#14201A" stroke="#2A4737" />
    <text x="${x + 12}" y="157" fill="#8FA99A" font-size="10" font-family="monospace" letter-spacing="1">${xml(label)}</text>
    <text x="${x + 12}" y="183" fill="#F0F7F1" font-size="22" font-weight="700" font-family="Arial, Helvetica, sans-serif">${xml(value)}</text>
  </g>`;
}).join("");
const rowMarkup = attributes.map((attribute, index) => {
  const y = 257 + index * 34;
  const cells = Array.from({ length: 20 }, (_, cell) => {
    const x = 406 + cell * 11;
    const fill = cell < attribute.score ? (cell > 14 ? "#C6EF65" : "#43D77E") : "#28342E";
    return `<rect x="${x}" y="${y - 12}" width="8" height="12" rx="2" fill="${fill}" />`;
  }).join("");
  return `<g>
    <text x="314" y="${y}" fill="#78E39A" font-size="13" font-family="monospace" font-weight="700">${attribute.name}</text>
    <text x="362" y="${y}" fill="#F0F7F1" font-size="15" font-family="monospace" font-weight="700">${attribute.score}</text>
    ${cells}
    <text x="642" y="${y}" fill="#A8B9AE" font-size="12" font-family="Arial, Helvetica, sans-serif">${xml(attribute.note)}</text>
  </g>`;
}).join("");

const characterSheet = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="520" viewBox="0 0 960 520" role="img" aria-labelledby="title desc">
  <title id="title">${xml(login)} character sheet · ${year}</title>
  <desc id="desc">A collector-style RPG profile card with a pixelated avatar, public GitHub metrics, and activity attributes.</desc>
  <defs>
    <linearGradient id="frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#50E084"/><stop offset=".52" stop-color="#43CFB0"/><stop offset="1" stop-color="#D5EF69"/></linearGradient>
    <clipPath id="avatarClip"><rect x="51" y="77" width="218" height="218" rx="7"/></clipPath>
  </defs>
  <rect x="4" y="4" width="952" height="512" rx="24" fill="#0B1110" stroke="url(#frame)" stroke-width="8"/>
  <rect x="16" y="16" width="928" height="488" rx="17" fill="#101816" stroke="#263B30" stroke-width="1"/>
  <text x="314" y="48" fill="#72E39B" font-size="12" font-family="monospace" font-weight="700" letter-spacing="2">COLLECTOR&apos;S EDITION · ${year}</text>
  <rect x="43" y="69" width="234" height="234" rx="11" fill="#0B1110" stroke="url(#frame)" stroke-width="5"/>
  <image href="${avatarData}" x="51" y="77" width="218" height="218" preserveAspectRatio="xMidYMid slice" image-rendering="pixelated" clip-path="url(#avatarClip)"/>
  <text x="43" y="340" fill="#F0F7F1" font-size="20" font-weight="700" font-family="Arial, Helvetica, sans-serif">@${xml(login)}</text>
  <text x="43" y="365" fill="#71E29A" font-size="12" font-weight="700" font-family="monospace" letter-spacing=".7">LEVEL ${level} · ${xml(topLanguage.toUpperCase())} PALADIN</text>
  <text x="43" y="389" fill="#9DB1A4" font-size="11" font-family="monospace">CLASS FROM TOP LANGUAGE</text>
  <text x="314" y="91" fill="#F3F8F3" font-size="34" font-weight="700" font-family="Arial, Helvetica, sans-serif">${xml(login)}</text>
  <text x="314" y="117" fill="#A6B7AC" font-size="14" font-family="Arial, Helvetica, sans-serif">Learning is a continuous process</text>
  ${tileMarkup}
  <text x="314" y="228" fill="#D5EF69" font-size="12" font-family="monospace" font-weight="700" letter-spacing="1.6">ATTRIBUTES · ${year} ACTIVITY</text>
  ${rowMarkup}
  <text x="314" y="485" fill="#A6B7AC" font-size="11" font-family="monospace" letter-spacing=".8">XP · LV ${level} → ${level + 1}</text>
  <text x="890" y="485" fill="#D5EF69" font-size="11" font-family="monospace" text-anchor="end">${xp} / 50 COMMITS</text>
  <rect x="314" y="493" width="576" height="7" rx="3.5" fill="#28342E"/>
  <rect x="314" y="493" width="${576 * xp / 50}" height="7" rx="3.5" fill="url(#frame)"/>
</svg>`;

const weekTotals = calendar.weeks.map((week) => week.contributionDays.reduce((sum, day) => sum + day.contributionCount, 0));
const baseY = 314;
const left = 38;
const right = 922;
const plants = weekTotals.map((count, index) => {
  const x = left + (weekTotals.length <= 1 ? 0 : (right - left) * index / (weekTotals.length - 1));
  const height = count === 0 ? 5 : Math.min(91, 13 + Math.sqrt(count) * 8);
  const top = baseY - height;
  const color = count >= 30 ? "#B8E76B" : count >= 12 ? "#70D78B" : "#4EAC70";
  const opacity = count === 0 ? ".35" : ".95";
  const direction = index % 2 === 0 ? -1 : 1;
  const branchY = top + height * .48;
  return `<g opacity="${opacity}">
    <path d="M${x.toFixed(1)} ${baseY} Q${(x + direction * 1.5).toFixed(1)} ${(baseY - height * .46).toFixed(1)} ${x.toFixed(1)} ${top.toFixed(1)}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
    ${count > 0 ? `<path d="M${x.toFixed(1)} ${branchY.toFixed(1)} q${(direction * 8).toFixed(1)} -7 ${(direction * 13).toFixed(1)} -4 q${(direction * -6).toFixed(1)} 8 ${(direction * -13).toFixed(1)} 4" fill="${color}"/>
      <path d="M${x.toFixed(1)} ${(top + height * .7).toFixed(1)} q${(direction * -7).toFixed(1)} -6 ${(direction * -12).toFixed(1)} -3 q${(direction * 5).toFixed(1)} 7 ${(direction * 12).toFixed(1)} 3" fill="${color}"/>` : ""}
  </g>`;
}).join("");
const nightStars = [
  [92, 66, 1.4], [144, 104, 1], [212, 72, 1.2], [278, 126, 1.5], [351, 84, 1],
  [417, 110, 1.2], [492, 64, 1.5], [558, 94, 1], [624, 128, 1.4], [706, 75, 1],
  [790, 106, 1.2], [862, 62, 1.5], [910, 124, 1], [535, 151, .9], [325, 154, .9],
];
const starMarkup = nightStars.map(([x, y, radius], index) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="#E5F3DD" opacity="${index % 3 === 0 ? ".9" : ".58"}"/>`).join("");
const garden = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="370" viewBox="0 0 960 370" role="img" aria-labelledby="title desc">
  <title id="title">${year} contribution garden · ${calendar.totalContributions} contributions</title>
  <desc id="desc">A night garden in Cagayan Valley with one plant for each week of GitHub activity and a small animated cat.</desc>
  <style>
    .cat { animation: stroll 34s linear infinite; }
    .legs { animation: step .32s steps(2, end) infinite; transform-box: fill-box; transform-origin: center top; }
    @keyframes stroll { 0% { transform: translateX(38px); opacity: 0; } 5% { opacity: 1; } 92% { transform: translateX(854px); opacity: 1; } 98%, 100% { transform: translateX(854px); opacity: 0; } }
    @keyframes step { 50% { transform: translateY(2px); } }
    @media (prefers-reduced-motion: reduce) { .cat, .legs { animation: none; } .cat { transform: translateX(460px); opacity: 1; } }
  </style>
  <defs>
    <linearGradient id="gardenFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#50E084"/><stop offset=".55" stop-color="#43CFB0"/><stop offset="1" stop-color="#D5EF69"/></linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11191D"/><stop offset="1" stop-color="#182820"/></linearGradient>
    <clipPath id="scene"><rect x="4" y="4" width="952" height="362" rx="22"/></clipPath>
  </defs>
  <rect x="4" y="4" width="952" height="362" rx="22" fill="#0B1110" stroke="url(#gardenFrame)" stroke-width="8"/>
  <g clip-path="url(#scene)">
    <rect x="8" y="8" width="944" height="354" fill="url(#sky)"/>
    ${starMarkup}
    <circle cx="435" cy="105" r="24" fill="#E7F1D6"/>
    <circle cx="447" cy="96" r="23" fill="#121C1C"/>
    <path d="M8 246 C112 204 208 206 306 232 C402 258 504 262 596 227 C698 188 796 201 952 246 V315 H8Z" fill="#263C33"/>
    <path d="M8 269 C132 240 249 244 357 266 C486 291 617 274 724 243 C812 218 881 235 952 260 V320 H8Z" fill="#1C3028"/>
    <g fill="#17231E" stroke="#17231E" stroke-width="4" stroke-linejoin="round">
      <path d="M706 240h60v34h-60z"/><path d="M698 240l38-29 38 29z"/><path d="M739 251h12v23h-12z" fill="#0C1411"/><rect x="715" y="248" width="10" height="10" fill="#D5EF69" stroke="none"/>
      <path d="M115 270v-58m0 22-18-22m18 38 17-24M185 270v-45m0 17 15-19m-15 32-16-18" fill="none" stroke="#223B2F" stroke-width="5"/>
      <path d="M862 270v-70m0 20 17-25m-17 42-16-16" fill="none" stroke="#275238" stroke-width="5"/>
    </g>
    <rect x="8" y="276" width="944" height="86" fill="#56625C"/>
    <path d="M8 276H952" stroke="#99A395" stroke-width="2" opacity=".55"/>
    <path d="M38 314H922" stroke="#273E2E" stroke-width="2" stroke-dasharray="2 13" opacity=".7"/>
    ${plants}
    <g class="cat" fill="#0B1210" stroke="#0B1210" stroke-linecap="round" stroke-linejoin="round">
      <path d="M0 292 C9 280 30 280 40 288 L45 294 C37 301 15 302 4 297Z"/>
      <circle cx="41" cy="286" r="7"/><path d="M36 281l1-8 6 6m1 1 5-6 2 9"/>
      <path d="M5 289 C-4 284 -8 276 -4 271" fill="none" stroke-width="3"/>
      <g class="legs" fill="none" stroke-width="3"><path d="M12 297v8m9-7v7m11-8v8m8-9v8"/></g>
      <circle cx="44" cy="286" r="1" fill="#D5EF69" stroke="none"/>
    </g>
    <text x="34" y="42" fill="#D5EF69" font-family="monospace" font-size="11" font-weight="700" letter-spacing="1.3">CAGAYAN VALLEY, PHILIPPINES · NIGHT GARDEN</text>
    <text x="926" y="42" fill="#EAF3E6" font-family="monospace" font-size="11" font-weight="700" letter-spacing=".7" text-anchor="end">${calendar.totalContributions} CONTRIBUTIONS · ${year}</text>
    <text x="34" y="345" fill="#EAF3E6" font-family="Arial, Helvetica, sans-serif" font-size="12">One sprout for each week of GitHub activity</text>
    <text x="926" y="345" fill="#B7C7BA" font-family="monospace" font-size="10" letter-spacing=".7" text-anchor="end">${weekTotals.length} WEEKS · ${commits} COMMITS</text>
  </g>
</svg>`;

await mkdir("dist", { recursive: true });
await writeFile("dist/character-sheet.svg", characterSheet, "utf8");
await writeFile("dist/contribution-garden.svg", garden, "utf8");
console.log(`Generated profile art for ${login}: ${calendar.totalContributions} contributions, ${publicRepos} public repos, ${weekTotals.length} weeks.`);
