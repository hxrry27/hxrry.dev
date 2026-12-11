import { escapeHtml, markdown } from "../markdown.mjs";
import { config, roles } from "../content.mjs";
import { icon, badges, roleDates, page } from "../layout.mjs";

const timelineEntry = (p, role) => {
  const meta = [roleDates(role, true), role.type].filter(Boolean).map(escapeHtml).join(` <span aria-hidden="true">·</span> `);
  const head = `
                <span class="entry-title">${escapeHtml(role.role)}</span>${meta ? `
                <span class="entry-meta">${meta}</span>` : ""}`;
  const detail = [role.summary ? `<p>${escapeHtml(role.summary)}</p>` : "", markdown(role.body)].filter(Boolean).join("\n");
  const tags = badges(role, { enabled: config.badges.experience });
  const main = detail
    ? `
              <details class="entry-details">
                <summary>
                  <span class="entry-head">${head}
                  </span>
                  ${icon(p, "chevron-down", "icon chev")}
                </summary>
                <div class="entry-more">
                  ${detail}
                </div>
              </details>`
    : `
              <div class="entry-head">${head}
              </div>`;
  return `
            <li class="entry">
              <span class="entry-icon" aria-hidden="true">${icon(p, role.icon)}</span>
              <div class="entry-body">${main}${tags ? `
                ${tags}` : ""}
              </div>
            </li>`;
};

const CATEGORIES = [
  { key: "work", heading: "work", icon: "briefcase-business" },
  { key: "education", heading: "education", icon: "graduation-cap" },
];

export const experiencePage = () => {
  let n = 0;
  const sections = CATEGORIES.map(({ key, heading, icon: iconId }) => {
    const groups = [];
    for (const role of roles.filter((r) => r.category === key)) {
      let group = groups.find((g) => g.company.toLowerCase() === role.company.toLowerCase());
      if (!group) groups.push((group = { company: role.company, logo: "", roles: [] }));
      if (role.logo && !group.logo) group.logo = role.logo;
      group.roles.push(role);
    }
    if (!groups.length) return "";
    const mark = (group) => group.logo
      ? `<img class="org-mark" src="../${escapeHtml(group.logo)}" alt="" width="28" height="28">`
      : `<span class="org-mark" aria-hidden="true">${escapeHtml([...group.company][0].toUpperCase())}</span>`;
    return `
    <section class="history" aria-labelledby="history-${key}">
      <h2 class="label" id="history-${key}">${icon("../", iconId)}${heading}</h2>${groups.map((group) => `
      <section class="employer" aria-labelledby="employer-${++n}">
        <div class="employer-head">
          ${mark(group)}
          <h3 class="employer-name" id="employer-${n}">${escapeHtml(group.company)}</h3>
        </div>
        <ol class="timeline">${group.roles.map((role) => timelineEntry("../", role)).join("")}
        </ol>
      </section>`).join("")}
    </section>`;
  }).filter(Boolean).join("\n");
  return page({
    depth: 1,
    title: "experience · hxrry.dev",
    description: "where harry has worked and studied.",
    current: "experience",
    mainClass: "experience-page",
    main: `    <header class="case-head">
      <h1>experience</h1>
      <p class="lede">where i've worked, and what i've studied.</p>
    </header>
${sections || `    <p class="coming-soon">the full history is being written up and will appear here soon.</p>`}`,
  });
};
