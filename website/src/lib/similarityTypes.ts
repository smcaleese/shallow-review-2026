/**
 * Types and constants for similarity calculations - safe for client-side use
 */

export interface AgendaNode {
  id: string;
  name: string;
  sectionId: string;
  sectionName: string;
  approach: string;
  approachName: string;
  targetCase: string;
  targetCaseName: string;
  paperCount: number;
}

// Weights of the similarity components. See-also links and shared people are specific to a pair
// of agendas; approach and target case have only a few values, so they count for less.
export const DEFAULT_WEIGHTS = {
  seeAlso: 0.4,
  people: 0.3,
  area: 0.1,
  approach: 0.1,
  targetCase: 0.1,
};

export type SimilarityWeights = typeof DEFAULT_WEIGHTS;

export interface SimilarityEdge {
  source: string;
  target: string;
  components: SimilarityWeights; // each from 0 to 1
}

export interface SimilarityGraphData {
  nodes: AgendaNode[];
  edges: SimilarityEdge[];
}

export function getSimilarity(edge: SimilarityEdge, weights: SimilarityWeights): number {
  return (Object.keys(weights) as (keyof SimilarityWeights)[]).reduce(
    (sum, key) => sum + weights[key] * edge.components[key],
    0
  );
}
