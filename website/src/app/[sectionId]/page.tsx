import Link from "next/link";
import { notFound } from "next/navigation";

import { APP_SHORT_TITLE } from "@/constants/app";
import { getSectionColors } from "@/constants/colors";
import { loadSections } from "@/lib/loadData";
import { Agenda } from "@/lib/types";

interface PageProps {
  params: Promise<{ sectionId: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return loadSections().map((section) => ({ sectionId: section.id }));
}

export async function generateMetadata({ params }: PageProps) {
  const { sectionId } = await params;
  const section = loadSections().find((s) => s.id === sectionId);
  if (!section) return { title: "Not Found" };
  return {
    title: `${section.name} | ${APP_SHORT_TITLE}`,
    description: section.description,
  };
}

export default async function SectionPage({ params }: PageProps) {
  const { sectionId } = await params;
  const section = loadSections().find((s) => s.id === sectionId);
  if (!section) notFound();

  const colors = getSectionColors(sectionId);

  const agendaItem = (agenda: Agenda) => (
    <Link
      key={agenda.id}
      href={`/${sectionId}/${agenda.id}`}
      className="block py-2 hover:bg-white/50 rounded-lg px-2 transition-colors group"
    >
      <div className="flex items-baseline gap-3 flex-wrap">
        <h2 className={`text-lg font-semibold text-gray-900 ${colors.groupHover} transition-colors`}>
          {agenda.name}
        </h2>
        <span className="text-sm text-gray-400">{agenda.papers.length} papers</span>
      </div>
      <p className="text-gray-500 text-sm mt-1 line-clamp-1">{agenda.summary}</p>
    </Link>
  );

  return (
    <div className={`min-h-screen ${colors.bgLight} md:pl-8`}>
      <main className="max-w-4xl px-4 py-8 sm:pl-12 lg:pl-16">
        {/* Spacer to maintain alignment with agenda pages */}
        <div className="mb-8"></div>

        {/* Colored accent bar */}
        <div className={`w-16 h-1.5 ${colors.accent} rounded-full mb-6`}></div>

        <h1 className={`text-4xl sm:text-5xl font-bold mb-3 font-serif leading-tight tracking-tight ${colors.heading}`}>
          {section.name}
        </h1>
        <p className="text-gray-700 text-xl mb-10 font-serif italic">{section.description}</p>

        <div className="space-y-6">
          {section.groups.map(({ area, agendas }) =>
            area ? (
              <div key={area.id} id={area.id} className="space-y-2 scroll-mt-20 md:scroll-mt-8">
                <div className="text-gray-400 font-medium" title={area.description}>
                  {area.name}
                </div>
                <div className="pl-5 space-y-3 border-l-2 border-gray-200">
                  {agendas.map(agendaItem)}
                </div>
              </div>
            ) : (
              <div key={agendas[0].id} className="space-y-3 -mx-2">
                {agendas.map(agendaItem)}
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
}
