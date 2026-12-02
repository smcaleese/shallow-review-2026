"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { FlattenedAgenda } from "@/lib/types";
import { TARGET_CASE_COLORS, getSectionColors } from "@/constants/colors";
import ApproachBadge from "./ApproachBadge";
import AgendaLink from "./AgendaLink";

type SortField =
  | "name"
  | "section"
  | "papers"
  | "targetCase"
  | "approach"
  | "names";

type SortDirection = "asc" | "desc";

interface AgendaTableProps {
  agendas: FlattenedAgenda[];
  initialSortField?: SortField;
  sectionOrder: string[];
  className?: string;
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "...";
}

export default function AgendaTable({ agendas, initialSortField = "name", sectionOrder, className = "" }: AgendaTableProps) {
  const [sortField, setSortField] = useState<SortField>(initialSortField);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedAgendas = useMemo(() => {
    const sorted = [...agendas].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "section":
          // Primary sort by section order (from data), secondary sort by agenda name
          comparison = sectionOrder.indexOf(a.sectionId) - sectionOrder.indexOf(b.sectionId);
          if (comparison === 0) {
            comparison = a.name.localeCompare(b.name);
          }
          break;
        case "papers":
          comparison = (a.papers.length) - (b.papers.length);
          break;
        case "targetCase":
          comparison = a.resolvedTargetCase.name.localeCompare(b.resolvedTargetCase.name);
          break;
        case "approach":
          comparison = a.resolvedApproach.name.localeCompare(b.resolvedApproach.name);
          break;
        case "names":
          comparison = a.people.join(", ").localeCompare(b.people.join(", "));
          break;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });

    return sorted;
  }, [agendas, sortField, sortDirection, sectionOrder]);

  const SortHeader = ({
    field,
    children,
    className = "",
  }: {
    field: SortField;
    children: React.ReactNode;
    className?: string;
  }) => (
    <th
      className={`px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none ${className}`}
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {children}
        <span className="text-gray-400">
          {sortField === field ? (sortDirection === "asc" ? "▲" : "▼") : ""}
        </span>
      </div>
    </th>
  );

  return (
    <div className={`overflow-auto relative ${className} rounded-lg shadow-sm border border-gray-200 bg-white`}>
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
          <tr>
            <SortHeader field="name">Name</SortHeader>
            <SortHeader field="section">Section</SortHeader>
            <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[400px]">
              Summary
            </th>
            <SortHeader field="papers" className="text-right w-20">
              Papers
            </SortHeader>
            <SortHeader field="targetCase" className="w-32">Target Case</SortHeader>
            <SortHeader field="approach" className="w-40">Approach</SortHeader>
            <SortHeader field="names" className="min-w-[280px]">Names</SortHeader>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedAgendas.map((agenda) => (
            <tr
              key={`${agenda.sectionId}-${agenda.id}`}
              className="hover:bg-slate-50"
            >
              {/* Name */}
              <td className="px-4 py-4 min-w-[200px] max-w-[280px]">
                <AgendaLink
                  sectionId={agenda.sectionId}
                  agendaId={agenda.id}
                  name={agenda.name}
                  className="font-bold"
                />
              </td>

              {/* Section */}
              <td className="px-4 py-4 whitespace-nowrap">
                <Link
                  href={`/${agenda.sectionId}`}
                  className="flex items-center gap-2 hover:opacity-70 transition-opacity"
                >
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${getSectionColors(agenda.sectionId).dot}`} />
                  <span className="text-sm font-display font-bold text-slate-700">
                    {agenda.sectionName}
                  </span>
                </Link>
              </td>

              {/* Summary */}
              <td
                className="px-4 py-4 text-sm text-slate-600 font-serif"
                title={agenda.summary}
              >
                {truncate(agenda.summary, 200)}
              </td>

              {/* Papers */}
              <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-600">
                {agenda.papers.length}
              </td>

              {/* Target Case */}
              <td className="px-4 py-4 whitespace-nowrap">
                <Link
                  href={`/target-cases#case-${agenda.targetCase}`}
                  className={`inline-block text-xs px-2 py-1 rounded border ${TARGET_CASE_COLORS}`}
                  title={agenda.resolvedTargetCase.description}
                >
                  {agenda.resolvedTargetCase.name}
                </Link>
              </td>

              {/* Approach */}
              <td className="px-4 py-4">
                <ApproachBadge approach={agenda.resolvedApproach} />
              </td>

              {/* Some Names */}
              <td className="px-4 py-4 text-sm text-gray-600" title={agenda.people.join(", ")}>
                {truncate(agenda.people.join(", "), 100)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
