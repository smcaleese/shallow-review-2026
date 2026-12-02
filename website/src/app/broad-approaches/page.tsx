import { loadBroadApproaches, loadFlattenedAgendas } from "@/lib/loadData";
import Link from "next/link";
import { Metadata } from "next";
import { APP_SHORT_TITLE } from "@/constants/app";
import { ChevronRight } from "lucide-react";
import AgendaLink from "@/components/AgendaLink";
import { APPROACH_ICONS } from "@/components/ApproachBadge";

export const metadata: Metadata = {
  title: `Broad Approaches | ${APP_SHORT_TITLE}`,
  description:
    "Alignment engineering and misalignment science: the kind of work each agenda mainly does",
};

export default function BroadApproachesPage() {
  const approaches = loadBroadApproaches();
  const allAgendas = loadFlattenedAgendas();

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-700">Broad Approaches</span>
        </nav>

        <h1 className="text-4xl font-bold text-gray-900 mb-2 pb-4">Broad Approaches</h1>
        <p className="text-gray-600 text-lg mb-4">
          What kind of work each agenda mainly does.
        </p>
        <p className="text-gray-500 text-sm mb-8 pb-8">
          Following Edward James Young&apos;s split:{" "}
          <a
            href="https://www.lesswrong.com/posts/FogmcDHA6AdMGukum/alignment-engineering-vs-misalignment-science"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Alignment Engineering vs. Misalignment Science
          </a>
        </p>
        <div className="space-y-8">
          {approaches.map((approach) => {
            const agendas = allAgendas.filter((a) => a.approach === approach.id);
            const Icon = APPROACH_ICONS[approach.id];
            return (
              <section
                key={approach.id}
                id={`approach-${approach.id}`}
                className="border-b border-gray-200 pb-8 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                    {Icon && <Icon className="w-5 h-5" />}
                    {approach.name}
                  </h2>
                  <span className="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                    {agendas.length} agenda{agendas.length !== 1 ? "s" : ""}
                  </span>
                </div>

                <p className="text-gray-600 mt-2">{approach.description}</p>

                {agendas.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                      Agendas using this approach
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {agendas.map((agenda) => (
                        <AgendaLink
                          key={agenda.id}
                          sectionId={agenda.sectionId}
                          agendaId={agenda.id}
                          name={agenda.name}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
