import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { createHash } from "node:crypto";
import { outDir, warnings, warn, projects, roles } from "./content.mjs";
import { GENERATED } from "./layout.mjs";
import { HOME_PROJECTS, HOME_ROLES, homeProjects, homeExperience, readingRow } from "./pages/home.mjs";
import { projectsPage, casePage } from "./pages/projects.mjs";
import { experiencePage } from "./pages/experience.mjs";
import { lostPage } from "./pages/404.mjs";

const ASSETS = ["icons/icons.svg", "css/style.css", "js/site.js"];
const versions = Object.fromEntries(ASSETS.map((asset) => {
  const file = join(outDir, asset);
  return [asset, existsSync(file) ? createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 8) : ""];
}));

const stamp = (html) => ASSETS.reduce((out, asset) => {
  if (!versions[asset]) return out;
  const pattern = new RegExp(`(${asset.replace(/[./]/g, "\\$&")})(\\?v=[0-9a-f]*)?(?=[#"])`, "g");
  return out.replace(pattern, `$1?v=${versions[asset]}`);
}, html);

const write = (path, html) => {
  if (existsSync(path) && !readFileSync(path, "utf8").includes(GENERATED)) {
    warn(path.replace(outDir, "public"), "wasn't made by the build (no generator tag), so it was left alone. Move its content into content/, or delete the page so the build can recreate it");
    return;
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, stamp(html));
};

const replaceBuilt = (html, name, fresh) => {
  const open = new RegExp(`<(\\w+)\\b[^>]*\\sdata-build="${name}"[^>]*>`).exec(html);
  if (!open) throw new Error(`public/index.html has no element with data-build="${name}"`);
  const tags = new RegExp(`<(/?)${open[1]}\\b[^>]*>`, "g");
  tags.lastIndex = open.index + open[0].length;
  for (let depth = 1, m; (m = tags.exec(html));) {
    depth += m[1] ? -1 : 1;
    if (!depth) return html.slice(0, open.index) + fresh.trim() + html.slice(m.index + m[0].length);
  }
  throw new Error(`public/index.html: the data-build="${name}" element isn't closed`);
};

const homePath = join(outDir, "index.html");
let home = readFileSync(homePath, "utf8");
const newline = home.includes("\r\n") ? "\r\n" : "\n";
home = home.replace(/\r\n/g, "\n");
const sections = [["projects", homeProjects()], ["experience", homeExperience()], ["reading", readingRow()]];
for (const [name, html] of sections) home = replaceBuilt(home, name, html);
const updatedHome = stamp(home).replace(/\n/g, newline);
if (updatedHome !== readFileSync(homePath, "utf8")) writeFileSync(homePath, updatedHome);

write(join(outDir, "projects/index.html"), projectsPage());
for (const project of projects) write(join(outDir, "projects", project.slug, "index.html"), casePage(project));
write(join(outDir, "experience/index.html"), experiencePage());
write(join(outDir, "404.html"), lostPage());

for (const name of readdirSync(join(outDir, "projects"))) {
  const dir = join(outDir, "projects", name);
  if (!statSync(dir).isDirectory() || projects.some((p) => p.slug === name)) continue;
  const index = join(dir, "index.html");
  if (existsSync(index) && readFileSync(index, "utf8").includes(GENERATED)) {
    rmSync(dir, { recursive: true });
    console.log(`removed old page projects/${name}/`);
  }
}

const pinnedCount = Math.min(projects.filter((p) => p.pinned).length, HOME_PROJECTS);
console.log(`built: ${projects.length} project(s) (${pinnedCount} on the homepage), ${roles.length} role(s) (${Math.min(roles.filter((r) => r.category === "work").length, HOME_ROLES)} on the homepage)`);
if (warnings.length) console.log(`warnings:\n${warnings.join("\n")}`);
