import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  FileText,
  Lightbulb,
  LucideIcon,
  MessageSquare,
  Settings,
  Target,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import ApproachBadge from '@/components/ApproachBadge';
import Markdown from '@/components/Markdown';
import { APP_SHORT_TITLE } from '@/constants/app';
import { getSectionColors, TARGET_CASE_COLORS } from '@/constants/colors';
import { loadFlattenedAgendas, loadLinks, loadSections } from '@/lib/loadData';

// Helper component for rows with hanging icons and wrapping text
function AttributeRow({
  icon: Icon,
  label,
  children,
  className = "",
  iconColor,
}: {
  icon?: LucideIcon;
  label: string;
  children: React.ReactNode;
  className?: string;
  iconColor?: string;
}) {
  return (
    <div className={`relative pl-0 ${className}`}>
      {Icon && (
        <div
          className={`absolute -left-10 top-1.5 ${
            iconColor || "text-gray-400"
          } flex items-start justify-center w-6`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="text-gray-900 leading-relaxed font-serif text-lg">
        <span className="font-serif italic text-gray-500 mr-2 font-medium">
          {label}
        </span>
        {children}
      </div>
    </div>
  );
}

interface PageProps {
  params: Promise<{ sectionId: string; agendaId: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return loadFlattenedAgendas().map((a) => ({ sectionId: a.sectionId, agendaId: a.id }));
}

export async function generateMetadata({ params }: PageProps) {
  const { agendaId } = await params;
  const agenda = loadFlattenedAgendas().find((a) => a.id === agendaId);
  if (!agenda) return { title: "Not Found" };
  return {
    title: `${agenda.name} | ${APP_SHORT_TITLE}`,
    description: agenda.summary,
  };
}

export default async function AgendaPage({ params }: PageProps) {
  const { sectionId, agendaId } = await params;
  const allAgendas = loadFlattenedAgendas();
  const index = allAgendas.findIndex((a) => a.sectionId === sectionId && a.id === agendaId);
  const section = loadSections().find((s) => s.id === sectionId);
  if (index === -1 || !section) notFound();

  const agenda = allAgendas[index];
  const prevAgenda = allAgendas[index - 1];
  const nextAgenda = allAgendas[index + 1];
  const area = section.groups.find((g) => g.agendas.some((a) => a.id === agendaId))?.area;
  const links = loadLinks();
  const colors = getSectionColors(sectionId);

  return (
    <div className={`min-h-screen ${colors.bgLight} md:pl-8`}>
      <div className="max-w-4xl px-4 py-8 pl-14 lg:pl-16">
        {/* Breadcrumbs, Progress indicator, and Navigation */}
        <nav className="flex items-center justify-between gap-4 mb-8 font-sans">
          <div className="text-sm flex items-center flex-wrap">
            <Link
              href={`/${sectionId}`}
              className={`${colors.text} ${colors.hover} transition-colors font-medium`}
            >
              {section.name}
            </Link>
            {area && (
              <>
                <span className={`mx-2 ${colors.text} opacity-50`}>/</span>
                <Link
                  href={`/${sectionId}#${area.id}`}
                  className={`${colors.text} ${colors.hover} transition-colors opacity-70`}
                >
                  {area.name}
                </Link>
              </>
            )}
            <span className={`mx-2 ${colors.text} opacity-50`}>&gt;</span>
          </div>
          {/* Progress indicator - one bar per agenda in section */}
          <div className="hidden sm:flex gap-1 flex-1 justify-end mr-4">
            {section.agendas.map((a) => (
              <Link
                key={a.id}
                href={`/${sectionId}/${a.id}`}
                className={`h-3 w-2 rounded-full transition-all ${
                  a.id === agendaId
                    ? colors.accent
                    : `${colors.accent} opacity-20 hover:opacity-40`
                }`}
                title={a.name}
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            {prevAgenda ? (
              <Link
                href={`/${prevAgenda.sectionId}/${prevAgenda.id}`}
                className={`p-2 ${colors.text} opacity-60 hover:opacity-100 hover:bg-gray-100 rounded-lg transition-all`}
                title={prevAgenda.name}
              >
                <ChevronLeft className="w-5 h-5" />
              </Link>
            ) : (
              <span className={`p-2 ${colors.text} opacity-20 cursor-not-allowed`}>
                <ChevronLeft className="w-5 h-5" />
              </span>
            )}
            {nextAgenda ? (
              <Link
                href={`/${nextAgenda.sectionId}/${nextAgenda.id}`}
                className={`p-2 ${colors.text} opacity-60 hover:opacity-100 hover:bg-gray-100 rounded-lg transition-all`}
                title={nextAgenda.name}
              >
                <ChevronRight className="w-5 h-5" />
              </Link>
            ) : (
              <span className={`p-2 ${colors.text} opacity-20 cursor-not-allowed`}>
                <ChevronRight className="w-5 h-5" />
              </span>
            )}
          </div>
        </nav>

        {/* Title */}
        <h1
          className={`text-4xl font-bold font-serif leading-tight tracking-tight mb-4 ${colors.heading}`}
        >
          {agenda.name}
        </h1>

        {/* Summary */}
        <div className="mb-10">
          <Markdown className="text-xl text-gray-700 leading-relaxed font-serif italic">
            {agenda.summary}
          </Markdown>
        </div>

        <div className="space-y-6">
          <AttributeRow icon={Lightbulb} label="Theory of Change:">
            <Markdown inline>{agenda.theoryOfChange}</Markdown>
          </AttributeRow>

          <AttributeRow icon={Settings} label="General Approach:">
            <span className="inline-flex align-middle">
              <ApproachBadge approach={agenda.resolvedApproach} size="lg" />
            </span>
          </AttributeRow>

          <AttributeRow icon={Target} label="Target Case:">
            <Link
              href={`/target-cases#case-${agenda.targetCase}`}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-base font-medium border transition-colors ${TARGET_CASE_COLORS}`}
            >
              <Crosshair className="w-4 h-4" />
              {agenda.resolvedTargetCase.name}
            </Link>
          </AttributeRow>

          <AttributeRow icon={ArrowRight} label="See Also:">
            {agenda.seeAlso.map((id, i) => (
              <span key={id}>
                {i > 0 && <span className="text-gray-400">, </span>}
                <Link
                  href={links.get(id)!.url}
                  className="text-blue-600 hover:text-blue-800 hover:underline"
                >
                  {links.get(id)!.name}
                </Link>
              </span>
            ))}
          </AttributeRow>

          <AttributeRow icon={Users} label="Some names:">
            {agenda.people.join(", ")}
          </AttributeRow>

          <AttributeRow icon={MessageSquare} label="Critiques:">
            <Markdown inline>{agenda.critiques}</Markdown>
          </AttributeRow>

          {/* Outputs */}
          <div className="pt-4 border-t border-gray-100">
            <AttributeRow icon={FileText} label="Outputs in 2026:">
              <div className="mt-2 space-y-3">
                {agenda.papers.map((paper) => (
                  <div key={paper.url}>
                    <a
                      href={paper.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-b border-gray-300 hover:border-blue-600 hover:text-blue-800 transition-colors font-medium"
                    >
                      {paper.title}
                    </a>
                    <span className="text-gray-500 ml-2">
                      — {paper.authors}, {paper.date}
                    </span>
                  </div>
                ))}
              </div>
            </AttributeRow>
          </div>
        </div>
      </div>
    </div>
  );
}
