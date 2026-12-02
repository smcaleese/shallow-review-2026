import Link from 'next/link';

import AgendaLink from '@/components/AgendaLink';
import { APP_SHORT_TITLE } from '@/constants/app';
import { getSectionColors } from '@/constants/colors';
import { loadSections } from '@/lib/loadData';

export const metadata = {
  title: `Overview | ${APP_SHORT_TITLE}`,
  description: "All research agendas organized by section",
};

export default function OverviewPage() {
  return (
    <div className="min-h-screen bg-white p-6 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-12">
          <h1 className="text-3xl font-black text-slate-900 font-display mb-2">
            Agendas
          </h1>
          <p className="text-slate-500">
            (all of the below are clickable)
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {loadSections().map((section) => (
            <div
              key={section.id}
              className="flex flex-col sm:flex-row gap-4 sm:gap-6 md:gap-10 py-6 first:pt-0"
            >
              {/* Section label - fixed width on left */}
              <div className="sm:w-36 md:w-44 shrink-0">
                <Link
                  href={`/${section.id}`}
                  className={`${getSectionColors(section.id).text} font-display text-md font-black hover:underline transition-colors block leading-snug`}
                >
                  {section.name}
                </Link>
                <span className="text-xs text-slate-400 mt-1 block font-sans">
                  {section.agendas.length} agendas
                </span>
              </div>

              {/* Agendas, grouped by area */}
              <div className="flex-1 space-y-8">
                {section.groups.map(({ area, agendas }) => (
                  <div key={area?.id ?? agendas[0].id}>
                    {area && (
                      <div className="text-sm font-semibold text-slate-400 mb-1">
                        {area.name}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-x-4 gap-y-3">
                      {agendas.map((agenda) => (
                        <AgendaLink
                          key={agenda.id}
                          sectionId={section.id}
                          agendaId={agenda.id}
                          name={agenda.name}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
