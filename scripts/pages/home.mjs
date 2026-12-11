import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { escapeHtml, safeUrl } from "../markdown.mjs";
import { outDir, projects, roles, lately } from "../content.mjs";
import { icon, projectRow, roleDates } from "../layout.mjs";

export const HOME_PROJECTS = 3;
export const HOME_ROLES = 2;
const homeRole = (role) => `
          <li class="home-role">
            <span class="home-role-text">
              <span class="home-role-title">${escapeHtml(role.role)}</span>
              <span class="home-role-org">${escapeHtml(role.company)}</span>
            </span>
            <span class="role-dates">${escapeHtml(roleDates(role, false))}</span>
          </li>`;

const moreLink = (href, what) => `<a class="more" href="${href}">
            more<span class="visually-hidden"> ${what}</span>
            <svg class="icon" aria-hidden="true"><use href="icons/icons.svg#arrow-right"></use></svg>
          </a>`;

const PROJECTS_NOTE = `<span class="annotation hand-note hand-note-projects" aria-hidden="true"><svg class="scribble" viewBox="0 0 26 18"><path class="stroke" d="M24.5 4.5c-3.2-1-7.6-.6-11 1.6-3.1 2-5.6 5.3-7.9 8.6"/><path class="head" d="M10.2 12.5 5.6 14.7 6 9.6"/></svg>the ones i'd show you first</span>`;

export const homeProjects = () => {
  const pinned = projects.filter((project) => project.pinned).slice(0, HOME_PROJECTS);
  if (!pinned.length) return `<section class="projects" data-build="projects" hidden></section>`;
  return `
      <section class="projects" data-build="projects" aria-labelledby="projects-title">
        <div class="section-head">
          <h2 id="projects-title" class="label">
            ${icon("", "folder-open")}
            projects
          </h2>
          ${PROJECTS_NOTE}
          ${moreLink("projects/", "projects")}
        </div>
        <ul class="project-list">${pinned.map((project) => projectRow("", project, { limit: 3 })).join("")}
        </ul>
      </section>
`;
};

export const homeExperience = () => {
  const latest = roles.filter((role) => role.category === "work").slice(0, HOME_ROLES);
  const body = latest.length
    ? `<ul class="home-roles">${latest.map(homeRole).join("")}
        </ul>`
    : `<p class="empty-row">work history coming soon.</p>`;
  return `
      <section class="experience" data-build="experience" aria-labelledby="experience-title">
        <div class="section-head">
          <h2 id="experience-title" class="label">
            ${icon("", "briefcase-business")}
            experience
          </h2>
          ${moreLink("experience/", "experience")}
        </div>
        ${body}
      </section>
`;
};

const str = (v, max = 200) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

export const readingRow = () => {
  const title = str(lately.title);
  const author = str(lately.author);
  const url = /^https:\/\//i.test(safeUrl(str(lately.url, 500), { allowRelative: false, allowMailto: false })) ? str(lately.url, 500) : "";
  const cover = (() => {
    const path = str(lately.cover).replace(/^\/+/, "");
    if (!/^[\w./-]+\.(jpe?g|png|webp|gif|avif)$/i.test(path) || path.includes("..") || !existsSync(join(outDir, path))) return "";
    return `${path}?v=${createHash("sha256").update(readFileSync(join(outDir, path))).digest("hex").slice(0, 8)}`;
  })();
  const text = title
    ? `${url ? `
                  <a class="lately-title" href="${escapeHtml(url)}" rel="noreferrer">${escapeHtml(title)}</a>` : `
                  <span class="lately-title">${escapeHtml(title)}</span>`}${author ? `
                  <span class="lately-sub">${escapeHtml(author)}</span>` : ""}`
    : `
                  <span class="lately-none">nothing right now</span>`;
  return `
            <li class="reading" data-build="reading">
              ${icon("", "book-open")}
              <span class="lately-kind">reading</span>
              <span class="lately-entry">${cover ? `
                <img class="lately-art" src="${escapeHtml(cover)}" alt="" width="32" height="32">` : ""}
                <span class="lately-text">${text}
                </span>
              </span>
            </li>`;
};
