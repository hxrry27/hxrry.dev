import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { safeUrl } from "./markdown.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = join(root, "content");
export const outDir = join(root, "public");

export const warnings = [];
export const warn = (file, message) => warnings.push(`  ${file}: ${message}`);

const scalar = (raw) => {
  const value = raw.trim();
  if (/^".*"$/.test(value) || /^'.*'$/.test(value)) return value.slice(1, -1);
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
};

const readEntry = (path, label) => {
  const raw = readFileSync(path, "utf8").replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const match = raw.match(/^---\n(?:([\s\S]*?)\n)?---[ \t]*(?:\n|$)([\s\S]*)$/);
  if (!match) {
    warn(label, "no frontmatter (the --- block at the top); skipped");
    return null;
  }
  const data = {};
  let listKey = null;
  for (const line of (match[1] ?? "").split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const item = line.match(/^\s*-\s+(.*)$/);
    if (item && listKey) {
      if (!Array.isArray(data[listKey])) data[listKey] = [];
      data[listKey].push(scalar(item[1]));
      continue;
    }
    const pair = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (!pair) {
      warn(label, `couldn't read the line "${line.trim()}"`);
      continue;
    }
    const [, key, value] = pair;
    listKey = key;
    if (/^\[.*\]$/.test(value.trim())) {
      data[key] = value.trim().slice(1, -1).split(",").map(scalar).filter((v) => v !== "");
    } else {
      data[key] = value.trim() === "" ? "" : scalar(value);
    }
  }
  return { data, body: match[2] };
};

const readFolder = (folder) => {
  const dir = join(contentDir, folder);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => ({ file: `${folder}/${name}`, name, ...readEntry(join(dir, name), `${folder}/${name}`) }))
    .filter((entry) => entry.data);
};

const text = (value) => (typeof value === "string" ? value.trim() : value == null ? "" : String(value).trim());
const isTrue = (value) => value === true || value === "true";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const readDate = (value, file, field) => {
  const raw = text(value);
  if (!raw) return null;
  const m = raw.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/);
  if (!m || (m[2] && (+m[2] < 1 || +m[2] > 12)) || (m[3] && (+m[3] < 1 || +m[3] > 31))) {
    warn(file, `${field} "${raw}" isn't a date like 2025, 2025-03 or 2025-03-14; ignored`);
    return null;
  }
  const [year, month, day] = [+m[1], m[2] ? +m[2] : 0, m[3] ? +m[3] : 0];
  return { year, month, day, key: year * 10000 + month * 100 + day };
};
export const monthYear = (date) => (date.month ? `${MONTHS[date.month - 1]} ${date.year}` : `${date.year}`);

export const config = (() => {
  const defaults = { badges: { projects: true, experience: true } };
  const file = join(root, "site.config.json");
  if (!existsSync(file)) return defaults;
  try {
    const c = JSON.parse(readFileSync(file, "utf8"));
    return { badges: { ...defaults.badges, ...(c && typeof c.badges === "object" ? c.badges : {}) } };
  } catch {
    warn("site.config.json", "isn't valid JSON; used the defaults");
    return defaults;
  }
})();

const list = (value) => (Array.isArray(value) ? value : text(value) ? text(value).split(",") : []).map(text).filter(Boolean);
const lucide = (value) => (/^[a-z0-9-]{1,40}$/.test(text(value)) ? text(value) : "");

const slugify = (value) => text(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const projects = [];
for (const entry of readFolder("projects")) {
  const d = entry.data;
  if (isTrue(d.draft)) continue;
  const title = text(d.title) || (warn(entry.file, "no title; used the file name"), entry.name.replace(/\.md$/, ""));
  const slug = slugify(d.slug || entry.name.replace(/\.md$/, ""));
  if (!slug) { warn(entry.file, "no usable slug; skipped"); continue; }
  if (projects.some((p) => p.slug === slug)) { warn(entry.file, `slug "${slug}" is already used; skipped`); continue; }
  const url = safeUrl(text(d.url), { allowRelative: false, allowMailto: false });
  if (text(d.url) && !url) warn(entry.file, `url "${text(d.url)}" isn't an http(s) address; ignored`);
  projects.push({
    title, slug, url,
    tools: [...list(d.tools), ...list(d.tags)],
    skills: list(d.skills),
    summary: text(d.summary),
    status: text(d.status),
    date: readDate(d.date, entry.file, "date"),
    pinned: isTrue(d.pinned),
    body: entry.body,
    file: entry.file,
  });
}
const byDate = (a, b) => (b.date?.key ?? -1) - (a.date?.key ?? -1) || a.title.localeCompare(b.title);
projects.sort(byDate);

export const roles = [];
for (const entry of readFolder("experience")) {
  const d = entry.data;
  if (isTrue(d.draft)) continue;
  const category = text(d.category).toLowerCase() || "work";
  if (category !== "work" && category !== "education") {
    warn(entry.file, `category "${text(d.category)}" should be work or education; skipped`);
    continue;
  }
  const company = text(d.company) || text(d.institution) || text(d.organisation);
  const role = text(d.role) || text(d.course) || text(d.title);
  if (!company || !role) { warn(entry.file, "needs an employer (or institution) and a role (or course); skipped"); continue; }
  const start = readDate(d.start, entry.file, "start");
  if (!start) warn(entry.file, "no start date, so it's sorted last");
  const endRaw = text(d.end).toLowerCase();
  const ongoing = isTrue(d.current) || endRaw === "now" || endRaw === "present";
  const end = ongoing || endRaw === "" ? null : readDate(d.end, entry.file, "end");
  const order = text(d.order) === "" ? null : Number(d.order);
  const logo = safeUrl(text(d.logo), { allowMailto: false });
  if (text(d.logo) && (!logo || /^https?:/i.test(logo))) warn(entry.file, `logo "${text(d.logo)}" should be a path inside public/; ignored`);
  roles.push({
    category, company, role, start, end,
    current: ongoing,
    type: text(d.type),
    summary: text(d.summary),
    order: Number.isFinite(order) ? order : null,
    body: entry.body,
    tools: list(d.tools),
    skills: list(d.skills),
    icon: lucide(d.icon) || (category === "education" ? "graduation-cap" : "briefcase-business"),
    logo: logo && !/^https?:/i.test(logo) ? logo.replace(/^\/+/, "") : "",
  });
}
roles.sort((a, b) =>
  (b.start?.key ?? -1) - (a.start?.key ?? -1) ||
  (a.order ?? Infinity) - (b.order ?? Infinity) ||
  (b.end?.key ?? Infinity) - (a.end?.key ?? Infinity));

export const lately = (() => {
  const file = join(contentDir, "lately.md");
  return existsSync(file) ? (readEntry(file, "lately.md") || { data: {} }).data : {};
})();
