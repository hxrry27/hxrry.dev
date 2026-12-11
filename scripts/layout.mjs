import { escapeHtml } from "./markdown.mjs";
import { config, monthYear } from "./content.mjs";

export const GENERATED = '<meta name="generator" content="scripts/build.mjs">';
const YEAR = new Date().getFullYear();

export const icon = (p, id, cls = "icon") => `<svg class="${cls}" aria-hidden="true"><use href="${p}icons/icons.svg#${id}"></use></svg>`;

export const badges = (item, { limit = null, enabled = true } = {}) => {
  if (!enabled) return "";
  const all = [...item.tools.map((name) => ({ name, kind: "tool" })), ...item.skills.map((name) => ({ name, kind: "skill" }))];
  if (!all.length) return "";
  const shown = limit ? all.slice(0, limit) : all;
  const label = item.tools.length && item.skills.length ? "tools and skills" : item.tools.length ? "tools" : "skills";
  return `<ul class="badges" aria-label="${label}">${shown.map((b) => `<li class="badge badge-${b.kind}">${escapeHtml(b.name)}</li>`).join("")}</ul>`;
};

export const projectRow = (p, project, { limit = null } = {}) => {
  const tags = badges(project, { limit, enabled: config.badges.projects });
  return `
          <li>
            <a href="${p}projects/${project.slug}/">
              <span class="project-text">
                <span class="project-name">${escapeHtml(project.title)}</span>${project.summary ? `
                <span class="project-summary">${escapeHtml(project.summary)}</span>` : ""}
              </span>${project.date ? `
              <span class="project-meta">${project.date.year}</span>` : ""}
              ${icon(p, "arrow-right", "icon go")}
            </a>${tags ? `
            ${tags}` : ""}
          </li>`;
};

export const roleDates = (role, long) => {
  const show = long ? monthYear : (d) => `${d.year}`;
  const start = role.start ? show(role.start) : "";
  const end = role.current ? "now" : role.end ? show(role.end) : "";
  if (!long && start && start === end) return start;
  return [start, end].filter(Boolean).join(" - ");
};

export const page = ({ depth, base: p = "../".repeat(depth), title, description, current, mainClass, main }) => {
  const nav = (href, label, key) => `<a href="${p}${href}"${current === key ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<!doctype html>
<html lang="en-GB" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${GENERATED}
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">

  <script>
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
    } catch (e) {}
  </script>

  <link rel="preload" href="${p}fonts/jost-latin-wght.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${p}css/style.css">
  <link rel="icon" href="${p}favicon.png" type="image/png">
  <script src="${p}js/site.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">skip to content</a>

  <header class="site-header">
    <a class="wordmark" href="${p || "./"}">h<span class="x">x</span>rry<span class="tld">.dev</span></a>
    <nav aria-label="Main">
      ${nav("", "home", "home")}
      ${nav("projects/", "projects", "projects")}
    </nav>
    <button class="theme-toggle" type="button" aria-label="Switch to light theme" hidden>
      ${icon(p, "sun", "icon icon-sun")}
      ${icon(p, "moon", "icon icon-moon")}
    </button>
  </header>

  <main id="main" class="page ${mainClass}">
${main}
  </main>

  <footer class="site-footer">
    <p>© ${YEAR} harry · <a href="https://github.com/hxrry27/hxrry.dev" rel="noreferrer">source on GitHub</a></p>
  </footer>
</body>
</html>
`;
};
