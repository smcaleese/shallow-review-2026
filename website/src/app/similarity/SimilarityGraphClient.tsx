"use client";

import { useState, useEffect, useRef } from "react";
import SimilarityGraph from "@/components/SimilarityGraph";
import { SimilarityGraphData } from "@/lib/similarityTypes";

interface Props {
  data: SimilarityGraphData;
}

export default function SimilarityGraphClient({ data }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);

  // Fit the graph to the space next to the sidebar
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setDimensions({
        width: Math.min(entry.contentRect.width, 900),
        height: Math.max(500, Math.min(700, window.innerHeight - 300)),
      });
    });
    observer.observe(containerRef.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="min-h-[500px]">
      {dimensions && <SimilarityGraph data={data} {...dimensions} />}
    </div>
  );
}
