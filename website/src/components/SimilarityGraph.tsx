"use client";

import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  AgendaNode,
  SimilarityGraphData,
  DEFAULT_WEIGHTS,
  SimilarityWeights,
  getSimilarity,
} from "@/lib/similarityTypes";
import { getSectionColors } from "@/constants/colors";

// Dynamically import to avoid SSR issues
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[600px] bg-gray-100 rounded-lg">
      <span className="text-gray-500">Loading graph...</span>
    </div>
  ),
});

// RGB values (opacity applied dynamically based on paper count)
const APPROACH_COLORS: Record<string, [number, number, number]> = {
  "alignment-engineering": [59, 130, 246], // blue
  "misalignment-science": [249, 115, 22], // orange
};

const TARGET_CASE_COLORS: Record<string, [number, number, number]> = {
  "average-case": [59, 130, 246], // blue
  "pessimistic-case": [239, 68, 68], // red
  "worst-case": [139, 92, 246], // purple
};

// Calculate opacity based on paper count (0.4 to 0.9)
const getOpacityFromPaperCount = (paperCount: number) => {
  // Use sqrt scaling, cap at ~15 papers for max opacity
  const normalized = Math.min(Math.sqrt(paperCount) / Math.sqrt(15), 1);
  return 0.4 + normalized * 0.5; // 0.4 to 0.9
};

type ColorMode = "section" | "approach" | "targetCase";

// The node's color and legend label in each color mode
const getNodeGroup = (node: AgendaNode, colorMode: ColorMode): { label: string; rgb: [number, number, number] } => {
  switch (colorMode) {
    case "section":
      return { label: node.sectionName, rgb: getSectionColors(node.sectionId).rgb };
    case "approach":
      return { label: node.approachName, rgb: APPROACH_COLORS[node.approach] };
    case "targetCase":
      return { label: node.targetCaseName, rgb: TARGET_CASE_COLORS[node.targetCase] };
  }
};

// Helper functions defined outside component to avoid recreation
const getNodeColorByMode = (node: any, colorMode: ColorMode) => {
  const { rgb } = getNodeGroup(node, colorMode);
  const opacity = getOpacityFromPaperCount(node.paperCount || 1);
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${opacity})`;
};

const getNodeSize = (node: any) => {
  // Size based on paper count
  // Small nodes ~2.5 (5px diameter), large nodes ~10 (20px diameter) = 4x range
  const paperCount = node.paperCount || 1;
  const base = Math.sqrt(paperCount) * 1.5;
  return Math.max(2.5, Math.min(base, 10));
};

const getLinkColor = () => "rgba(150, 150, 150, 0.3)";
const getLinkWidth = () => 0.5;

interface SimilarityGraphProps {
  data: SimilarityGraphData;
  width?: number;
  height?: number;
}

export default function SimilarityGraph({
  data,
  width = 900,
  height = 600,
}: SimilarityGraphProps) {
  const router = useRouter();
  const graphRef = useRef<any>(null);
  const [threshold, setThreshold] = useState(0.15);
  const [maxEdgesPerNode, setMaxEdgesPerNode] = useState(5);
  const [showEdges, setShowEdges] = useState(false);
  const [colorMode, setColorMode] = useState<ColorMode>("section");
  const [weights, setWeights] = useState<SimilarityWeights>(DEFAULT_WEIGHTS);
  const [hoveredNode, setHoveredNode] = useState<AgendaNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<AgendaNode | null>(null);
  const [showControls, setShowControls] = useState(false);

  // Memoize graph data - only recompute when filters change
  const graphData = useMemo(() => {
    // Calculate all similarities
    const edgesWithSimilarity = data.edges.map((edge) => {
      return { ...edge, similarity: getSimilarity(edge, weights) };
    });

    // For each node, find its best connection (ensures connectivity)
    const bestEdgePerNode = new Map<string, { target: string; similarity: number }>();
    for (const edge of edgesWithSimilarity) {
      const currentBestSource = bestEdgePerNode.get(edge.source);
      if (!currentBestSource || edge.similarity > currentBestSource.similarity) {
        bestEdgePerNode.set(edge.source, { target: edge.target, similarity: edge.similarity });
      }
      const currentBestTarget = bestEdgePerNode.get(edge.target);
      if (!currentBestTarget || edge.similarity > currentBestTarget.similarity) {
        bestEdgePerNode.set(edge.target, { target: edge.source, similarity: edge.similarity });
      }
    }

    // Build edge set: best edge per node + top edges by similarity
    const edgeSet = new Set<string>();
    const selectedEdges: typeof edgesWithSimilarity = [];

    // Add best edge for each node
    for (const [nodeId, best] of bestEdgePerNode) {
      const key = [nodeId, best.target].sort().join('|');
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        const edge = edgesWithSimilarity.find(
          (e) => (e.source === nodeId && e.target === best.target) ||
                 (e.target === nodeId && e.source === best.target)
        );
        if (edge) selectedEdges.push(edge);
      }
    }

    // Add additional top edges up to limit
    const additionalEdges = edgesWithSimilarity
      .filter((e) => e.similarity >= threshold)
      .sort((a, b) => b.similarity - a.similarity);

    for (const edge of additionalEdges) {
      if (selectedEdges.length >= maxEdgesPerNode * data.nodes.length / 2) break;
      const key = [edge.source, edge.target].sort().join('|');
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        selectedEdges.push(edge);
      }
    }

    return {
      nodes: data.nodes.map((n) => ({
        ...n,
        color: getNodeColorByMode(n, colorMode)
      })),
      links: selectedEdges.map((e) => ({
        source: e.source,
        target: e.target,
        similarity: e.similarity,
      })),
    };
  }, [data, threshold, maxEdgesPerNode, weights, colorMode]);

  // Flag to track if we've done initial zoom
  const hasZoomedRef = useRef(false);

  // Set initial zoom on mount
  useEffect(() => {
    if (graphRef.current) {
      graphRef.current.zoom(0.7);
    }
  }, []);

  // Zoom to fit when simulation stops
  const handleEngineStop = useCallback(() => {
    if (graphRef.current && !hasZoomedRef.current) {
      hasZoomedRef.current = true;
      graphRef.current.zoomToFit(400, 50);
    }
  }, []);

  const handleNodeClick = useCallback((node: any, event: MouseEvent) => {
    const url = `/${node.sectionId}/${node.id}`;
    // Middle click, ctrl+click, or cmd+click opens in new tab
    if (event.button === 1 || event.ctrlKey || event.metaKey) {
      window.open(url, '_blank');
    } else {
      router.push(url);
    }
  }, [router]);

  const handleNodeHover = useCallback((node: any) => {
    setHoveredNode(node || null);
  }, []);

  const WeightSlider = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: number;
    onChange: (v: number) => void;
  }) => (
    <div className="flex items-center gap-2">
      <label className="text-xs text-gray-600 w-28">{label}</label>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-24 h-1"
      />
      <span className="text-xs text-gray-500 w-8">{value.toFixed(2)}</span>
    </div>
  );

  const displayNode = selectedNode || hoveredNode;

  // Legend for the current color mode, in node order
  const currentLegend = useMemo(() => {
    const legend = new Map<string, string>();
    for (const node of data.nodes) {
      const { label, rgb } = getNodeGroup(node, colorMode);
      legend.set(label, `rgba(${rgb.join(", ")}, 0.9)`);
    }
    return [...legend];
  }, [data, colorMode]);

  return (
    <div className="relative">
      {/* Color mode toggle */}
      <div className="mb-3 flex items-center gap-2">
        <span className="text-sm text-gray-600">Color by:</span>
        <div className="flex gap-1">
          {[
            { value: "section", label: "Section" },
            { value: "approach", label: "Approach" },
            { value: "targetCase", label: "Target Case" },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setColorMode(option.value as ColorMode)}
              className={`px-3 py-1 text-sm rounded ${
                colorMode === option.value
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls toggle */}
      <button
        onClick={() => setShowControls(!showControls)}
        className="absolute top-2 right-2 z-10 bg-white px-3 py-1 rounded shadow text-sm hover:bg-gray-50"
      >
        {showControls ? "Hide Controls" : "Show Controls"}
      </button>

      {/* Controls panel */}
      {showControls && (
        <div className="absolute top-10 right-2 z-10 bg-white p-4 rounded-lg shadow-lg w-72">
          <h3 className="font-medium text-sm mb-3">Graph Controls</h3>

          <div className="mb-4">
            <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={showEdges}
                onChange={(e) => setShowEdges(e.target.checked)}
                className="rounded"
              />
              Show edges
            </label>
          </div>

          <div className="mb-4">
            <label className="text-xs text-gray-600 block mb-1">
              Similarity Threshold: {threshold.toFixed(2)}
            </label>
            <input
              type="range"
              min="0.1"
              max="0.6"
              step="0.01"
              value={threshold}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
              className="w-full h-1"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>More edges</span>
              <span>Fewer edges</span>
            </div>
          </div>

          <div className="mb-4">
            <label className="text-xs text-gray-600 block mb-1">
              Max edges per node: {maxEdgesPerNode}
            </label>
            <input
              type="range"
              min="1"
              max="30"
              step="1"
              value={maxEdgesPerNode}
              onChange={(e) => setMaxEdgesPerNode(parseInt(e.target.value))}
              className="w-full h-1"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>Sparser</span>
              <span>Denser</span>
            </div>
          </div>

          <div className="border-t pt-3">
            <h4 className="text-xs font-medium text-gray-700 mb-2">Weights</h4>
            <div className="space-y-2">
              <WeightSlider
                label="See also"
                value={weights.seeAlso}
                onChange={(v) => setWeights({ ...weights, seeAlso: v })}
              />
              <WeightSlider
                label="People"
                value={weights.people}
                onChange={(v) => setWeights({ ...weights, people: v })}
              />
              <WeightSlider
                label="Area"
                value={weights.area}
                onChange={(v) => setWeights({ ...weights, area: v })}
              />
              <WeightSlider
                label="Approach"
                value={weights.approach}
                onChange={(v) => setWeights({ ...weights, approach: v })}
              />
              <WeightSlider
                label="Target case"
                value={weights.targetCase}
                onChange={(v) => setWeights({ ...weights, targetCase: v })}
              />
            </div>
            <button
              onClick={() => setWeights(DEFAULT_WEIGHTS)}
              className="mt-2 text-xs text-blue-600 hover:underline"
            >
              Reset to defaults
            </button>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-2 left-2 z-10 bg-white/90 p-2 rounded text-xs">
        <div className="font-medium mb-1 capitalize">{colorMode === "targetCase" ? "Target Case" : colorMode}</div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1">
          {currentLegend.map(([key, color]) => (
            <div key={key} className="flex items-center gap-1">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-[10px]">{key}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 text-gray-500">
          {graphData.nodes.length} nodes, {graphData.links.length} edges
        </div>
      </div>

      {/* Info panel for selected/hovered node */}
      {displayNode && (
        <div className="absolute top-14 left-2 z-10 bg-white p-3 rounded-lg shadow-lg max-w-xs">
          <h4 className="font-medium text-sm">{displayNode.name}</h4>
          <p className="text-xs text-gray-500 mt-1">
            Section: {displayNode.sectionName}
          </p>
          <p className="text-xs text-gray-500">
            Papers: {displayNode.paperCount}
          </p>
          <p className="text-xs text-gray-500">
            Approach: {displayNode.approachName}
          </p>
          <p className="text-xs text-gray-500">
            Target case: {displayNode.targetCaseName}
          </p>
          {selectedNode && (
            <button
              onClick={() => setSelectedNode(null)}
              className="mt-2 text-xs text-blue-600 hover:underline"
            >
              Clear selection
            </button>
          )}
        </div>
      )}

      {/* Graph */}
      <div className="border rounded-lg overflow-hidden bg-gray-50">
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          width={width}
          height={height}
          nodeId="id"
          nodeLabel="name"
          nodeColor="color"
          nodeVal={getNodeSize}
          nodeRelSize={3}
          linkColor={showEdges ? getLinkColor : () => "rgba(0,0,0,0)"}
          linkWidth={showEdges ? getLinkWidth : () => 0}
          onNodeClick={handleNodeClick}
          onNodeHover={handleNodeHover}
          onEngineStop={handleEngineStop}
          cooldownTicks={100}
          warmupTicks={50}
          d3AlphaDecay={0.05}
          d3VelocityDecay={0.3}
          minZoom={0.3}
          maxZoom={10}
          enableNodeDrag={true}
          enableZoomInteraction={true}
          enablePanInteraction={true}
        />
      </div>
    </div>
  );
}
