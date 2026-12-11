import { page } from "../layout.mjs";

const DEATHS = [
  "fell out of the world",
  "fell from a high place",
  "hit the ground too hard",
  "experienced kinetic energy",
  "tried to swim in lava",
  "discovered the floor was lava",
  "went up in flames",
  "burned to death",
  "drowned",
  "froze to death",
  "starved to death",
  "withered away",
  "suffocated in a wall",
  "left the confines of this world",
  "were blown up by a creeper",
  "were slain by a zombie",
  "were shot by a skeleton",
  "were fireballed by a ghast",
  "were stung to death",
  "were pricked to death",
  "were poked to death by a sweet berry bush",
  "were struck by lightning",
  "were squashed by a falling anvil",
  "were impaled on a stalagmite",
  "were skewered by a falling stalactite",
  "were roasted in dragon's breath",
  "were obliterated by a sonically-charged shriek",
  "were killed by [intentional game design]",
];

// Cloudflare serves this at whatever address was missing, so relative links would break
export const lostPage = () => page({
  base: "/",
  title: "404 · hxrry.dev",
  description: "this page doesn't exist.",
  mainClass: "lost-page",
  main: `    <h1>you died!</h1>
    <p class="lede">you <span class="death">${DEATHS[0]}</span> while looking for a page that isn't here.</p>
    <script>
      const deaths = ${JSON.stringify(DEATHS)};
      document.querySelector(".death").textContent = deaths[Math.floor(Math.random() * deaths.length)];
    </script>
    <p class="score">score: <b>404</b></p>
    <div class="lost-links">
      <a href="/">respawn</a>
      <a href="/projects/">spectate my projects</a>
    </div>`,
});
