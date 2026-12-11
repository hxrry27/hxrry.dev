import { escapeHtml, markdown } from "../markdown.mjs";
import { config, monthYear, projects } from "../content.mjs";
import { icon, badges, projectRow, page } from "../layout.mjs";

export const projectsPage = () => page({
  depth: 1,
  title: "projects · hxrry.dev",
  description: "things harry has worked on.",
  current: "projects",
  mainClass: "projects-page",
  main: `    <header class="case-head">
      <h1>projects</h1>
      <p class="lede">things i've built, run or tinkered with.</p>
    </header>
${projects.length
    ? `    <ul class="project-list">${projects.map((project) => projectRow("../", project)).join("")}
    </ul>`
    : `    <p class="coming-soon">nothing here yet.</p>`}`,
});

export const casePage = (project) => {
  const site = project.url
    ? `<a href="${escapeHtml(project.url)}" rel="noreferrer">${escapeHtml(project.url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""))}${icon("../../", "arrow-up-right")}</a>`
    : "";
  const facts = [
    ["status", project.status ? escapeHtml(project.status) : ""],
    ["year", project.date ? escapeHtml(monthYear(project.date)) : ""],
    ["site", site],
    ["tools", config.badges.projects ? badges({ tools: project.tools, skills: [] }) : ""],
    ["skills", config.badges.projects ? badges({ tools: [], skills: project.skills }) : ""],
  ].filter(([, value]) => value);
  const body = markdown(project.body);
  const others = projects.filter((p) => p.slug !== project.slug);
  return page({
    depth: 2,
    title: `${project.title} · hxrry.dev`,
    description: project.summary || `${project.title}, a project by harry.`,
    current: "projects",
    mainClass: "case-study",
    main: `    <p class="back"><a href="../">${icon("../../", "arrow-left")}projects</a></p>
    <header class="case-head">
      <h1>${escapeHtml(project.title)}</h1>${project.summary ? `
      <p class="lede">${escapeHtml(project.summary)}</p>` : ""}${facts.length ? `
      <dl class="facts-row">${facts.map(([label, value]) => `
        <div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}
      </dl>` : ""}
    </header>
${body ? `    <div class="prose">
${body}
    </div>` : `    <p class="coming-soon">a proper write-up is coming soon.</p>`}${others.length ? `

    <nav class="more-projects" aria-labelledby="more-projects-title">
      <h2 id="more-projects-title" class="label">${icon("../../", "folder-open")}more projects</h2>
      <ul class="project-list">${others.map((p) => projectRow("../../", p)).join("")}
      </ul>
    </nav>` : ""}`,
  });
};
