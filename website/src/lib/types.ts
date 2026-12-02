export interface Paper {
  title: string;
  url: string;
  authors: string;
  date: string; // YYYY-MM-DD, or less precise
}

export interface Agenda {
  id: string;
  name: string;
  summary: string;
  theoryOfChange: string;
  seeAlso: string[]; // ids of agendas, areas or sections
  approach: string; // id in broadApproaches.yaml
  targetCase: string; // id in targetCases.yaml
  people: string[];
  critiques: string; // markdown
  papers: Paper[];
}

export interface Area {
  id: string;
  name: string;
  description: string;
}

// An area's agendas, or a run of agendas that sit directly under the section
export interface AgendaGroup {
  area?: Area;
  agendas: Agenda[];
}

// A top-level part of the review
export interface Section {
  id: string;
  name: string;
  description: string;
  groups: AgendaGroup[];
  agendas: Agenda[]; // all the groups' agendas, in order
}

// Used for both broad approaches and target cases
export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface FlattenedAgenda extends Agenda {
  sectionId: string;
  sectionName: string;
  resolvedApproach: Category;
  resolvedTargetCase: Category;
}
