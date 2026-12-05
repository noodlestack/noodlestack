import { mkdir, writeFile } from "node:fs/promises";

const login = process.env.GITHUB_REPOSITORY_OWNER;
const token = process.env.GITHUB_TOKEN;

if (!login) throw new Error("GITHUB_REPOSITORY_OWNER is required");
if (!token) throw new Error("GITHUB_TOKEN is required");

const now = new Date();
const year = now.getUTCFullYear();
const query = `query {
  user(login: ${JSON.stringify(login)}) {
    contributionsCollection(from: "${year}-01-01T00:00:00Z", to: ${JSON.stringify(now.toISOString())}) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { contributionCount } }
      }
    }
  }
}`;

const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "noodlestack-contribution-garden",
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

const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;
if (!calendar) throw new Error(`Contribution calendar unavailable for ${login}`);

const xml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
}[character]));

const weekTotals = calendar.weeks.map((week) =>
  week.contributionDays.reduce((sum, day) => sum + day.contributionCount, 0),
);
const baseline = 278;
const flowers = weekTotals.map((count, index) => {
  const x = 70 + index * (820 / Math.max(weekTotals.length - 1, 1));
  const height = count === 0 ? 5 : Math.min(78, 13 + Math.sqrt(count) * 7);
  const top = baseline - height;
  const color = count >= 30 ? "#F6C95F" : count >= 10 ? "#F2694E" : count > 0 ? "#8F9CF3" : "#56516F";
  const opacity = count === 0 ? ".54" : "1";
  return `<g opacity="${opacity}">
    <path d="M${x.toFixed(1)} ${baseline}v-${height.toFixed(1)}" fill="none" stroke="#F7F0DD" stroke-width="2"/>
    ${count > 0 ? `<path d="M${x.toFixed(1)} ${(top + 14).toFixed(1)}q-8-7-12-2 2 9 12 9m0 8q8-7 12-2-2 9-12 9" fill="${color}" stroke="#26233D" stroke-width="1.4"/>
      <circle cx="${x.toFixed(1)}" cy="${top.toFixed(1)}" r="4" fill="${color}" stroke="#26233D" stroke-width="1.4"/>` : ""}
  </g>`;
}).join("");

const skyDots = [
  [88, 82], [142, 113], [221, 68], [278, 95], [347, 74], [417, 119], [504, 82],
  [572, 61], [649, 104], [728, 74], [812, 113], [884, 69], [926, 131], [385, 151],
].map(([x, y], index) =>
  `<circle cx="${x}" cy="${y}" r="${index % 4 === 0 ? 2 : 1.4}" fill="#F7F0DD" opacity="${index % 3 === 0 ? ".88" : ".5"}"/>`,
).join("");

const garden = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="340" viewBox="0 0 960 340" role="img" aria-labelledby="title desc">
  <title id="title">${year} contribution garden · ${calendar.totalContributions} contributions</title>
  <desc id="desc">A night garden in Cagayan Valley, with one flower for each week of GitHub activity and a small pixel cat walking along the path.</desc>
  <style>
    .cat { animation: stroll 32s linear infinite; }
    .legs { animation: step .32s steps(2, end) infinite; transform-box: fill-box; transform-origin: center top; }
    @keyframes stroll { 0% { transform: translateX(32px); opacity: 0; } 5% { opacity: 1; } 92% { transform: translateX(842px); opacity: 1; } 98%, 100% { transform: translateX(842px); opacity: 0; } }
    @keyframes step { 50% { transform: translateY(2px); } }
    @media (prefers-reduced-motion: reduce) { .cat, .legs { animation: none; } .cat { transform: translateX(438px); opacity: 1; } }
  </style>
  <defs>
    <pattern id="print" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#F7F0DD" opacity=".14"/></pattern>
    <clipPath id="scene"><rect x="7" y="7" width="946" height="326" rx="8"/></clipPath>
  </defs>
  <rect x="3" y="3" width="954" height="334" rx="11" fill="#F7F0DD" stroke="#26233D" stroke-width="6"/>
  <g clip-path="url(#scene)">
    <rect x="10" y="10" width="940" height="320" fill="#26233D"/>
    <rect x="10" y="10" width="940" height="320" fill="url(#print)"/>
    ${skyDots}
    <circle cx="793" cy="90" r="23" fill="#F6C95F"/>
    <circle cx="804" cy="81" r="22" fill="#26233D"/>
    <path d="M10 230 95 185l40 23 73-64 71 77 89-92 82 92 83-70 76 74 87-92 87 85 77-37v90H10z" fill="#384DC5"/>
    <path d="M10 248h75v-47h43v47h63v-65h48v65h70v-38h55v38h66v-57h46v57h57v-72h49v72h60v-45h48v45h73v-58h57v58h50v54H10z" fill="#312C50"/>
    <path d="M10 278h940v52H10z" fill="#F2694E"/>
    <path d="M10 278h940" stroke="#F7F0DD" stroke-width="2"/>
    <path d="M35 305h890" stroke="#F6C95F" stroke-width="2" stroke-dasharray="3 14"/>
    ${flowers}
    <g class="cat">
      <path d="M0 276h10v-10h9v-13h10v10h10v13h9v16H0z" fill="#F6C95F" stroke="#26233D" stroke-width="3" stroke-linejoin="miter"/>
      <path d="M17 266h5v5h-5zm13 0h5v5h-5z" fill="#26233D"/>
      <path d="M18 281h11" stroke="#F2694E" stroke-width="2"/>
      <g class="legs" fill="#26233D"><path d="M8 289h8v7H8zm25 0h8v7h-8z"/></g>
      <path d="M2 273h-6v-8h6" fill="none" stroke="#26233D" stroke-width="3"/>
    </g>
    <text x="34" y="43" fill="#F7F0DD" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="700" letter-spacing="2">CAGAYAN VALLEY  /  NIGHT GARDEN</text>
    <text x="926" y="43" fill="#F6C95F" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="700" letter-spacing="1.2" text-anchor="end">${calendar.totalContributions} CONTRIBUTIONS · ${year}</text>
    <text x="34" y="319" fill="#26233D" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="700" letter-spacing="1">ONE FLOWER FOR EACH WEEK OF WORK</text>
    <text x="926" y="319" fill="#26233D" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="700" letter-spacing="1" text-anchor="end">UPDATED DAILY</text>
  </g>
</svg>`;

await mkdir("dist", { recursive: true });
await writeFile("dist/contribution-garden-print.svg", garden, "utf8");
console.log(`Generated ${year} contribution garden for ${login}: ${calendar.totalContributions} contributions across ${weekTotals.length} weeks.`);
