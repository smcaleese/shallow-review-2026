import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { Category, FlattenedAgenda, Section } from "./types";

const DATA = path.join(process.cwd(), "src/data");

function loadYaml<T>(file: string): T {
  return yaml.load(fs.readFileSync(path.join(DATA, file), "utf8")) as T;
}

/** The review's sections, in order, with their agendas */
export function loadSections(): Section[] {
  const sections = loadYaml<Omit<Section, "agendas">[]>("generated/sections.yaml");
  return sections.map((s) => ({ ...s, agendas: s.groups.flatMap((g) => g.agendas) }));
}

export function loadBroadApproaches(): Category[] {
  return loadYaml<{ approaches: Category[] }>("reference/broadApproaches.yaml").approaches;
}

export function loadTargetCases(): Category[] {
  return loadYaml<{ cases: Category[] }>("reference/targetCases.yaml").cases;
}

export function getCategory(categories: Category[], id: string): Category {
  const category = categories.find((c) => c.id === id);
  if (!category) throw new Error(`Unknown category "${id}": add it to src/data/reference`);
  return category;
}

/** Every agenda with its section and categories, in order */
export function loadFlattenedAgendas(): FlattenedAgenda[] {
  const approaches = loadBroadApproaches();
  const cases = loadTargetCases();
  return loadSections().flatMap((section) =>
    section.agendas.map((agenda) => ({
      ...agenda,
      sectionId: section.id,
      sectionName: section.name,
      resolvedApproach: getCategory(approaches, agenda.approach),
      resolvedTargetCase: getCategory(cases, agenda.targetCase),
    }))
  );
}

/** Name and URL of every section, area and agenda, by id */
export function loadLinks(): Map<string, { name: string; url: string }> {
  const links = new Map<string, { name: string; url: string }>();
  for (const section of loadSections()) {
    links.set(section.id, { name: section.name, url: `/${section.id}` });
    for (const { area, agendas } of section.groups) {
      if (area) links.set(area.id, { name: area.name, url: `/${section.id}#${area.id}` });
      for (const a of agendas) links.set(a.id, { name: a.name, url: `/${section.id}/${a.id}` });
    }
  }
  return links;
}

/** A text page (about, editorial, methods, inactive) as markdown */
export function loadPage(name: string): string {
  return fs.readFileSync(path.join(DATA, `generated/${name}.md`), "utf8");
}
