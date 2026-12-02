/**
 * Server-side similarity calculation
 */
import { FlattenedAgenda, Section } from "./types";
import { SimilarityEdge, SimilarityGraphData } from "./similarityTypes";

/** Size of the intersection over size of the union */
function jaccardSimilarity(a: string[], b: string[]): number {
  const shared = a.filter((x) => b.includes(x)).length;
  return shared / new Set([...a, ...b]).size;
}

/** Every agenda, and every pair of agendas that has anything in common */
export function generateSimilarityGraph(agendas: FlattenedAgenda[], sections: Section[]): SimilarityGraphData {
  const areaOf = new Map(
    sections.flatMap((s) => s.groups.flatMap((g) => g.agendas.map((a) => [a.id, g.area?.id ?? s.id] as const)))
  );

  const edges: SimilarityEdge[] = [];
  agendas.forEach((a, i) => {
    for (const b of agendas.slice(i + 1)) {
      const components = {
        seeAlso: a.seeAlso.includes(b.id) || b.seeAlso.includes(a.id) ? 1 : 0,
        people: jaccardSimilarity(a.people, b.people),
        area: areaOf.get(a.id) === areaOf.get(b.id) ? 1 : 0,
        approach: a.approach === b.approach ? 1 : 0,
        targetCase: a.targetCase === b.targetCase ? 1 : 0,
      };
      if (Object.values(components).some((c) => c > 0)) {
        edges.push({ source: a.id, target: b.id, components });
      }
    }
  });

  const nodes = agendas.map((a) => ({
    id: a.id,
    name: a.name,
    sectionId: a.sectionId,
    sectionName: a.sectionName,
    approach: a.approach,
    approachName: a.resolvedApproach.name,
    targetCase: a.targetCase,
    targetCaseName: a.resolvedTargetCase.name,
    paperCount: a.papers.length,
  }));

  return { nodes, edges };
}
