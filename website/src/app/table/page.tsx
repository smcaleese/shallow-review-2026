import AgendaTable from "@/components/AgendaTable";
import { APP_SHORT_TITLE } from "@/constants/app";
import { loadFlattenedAgendas, loadSections } from "@/lib/loadData";

export const metadata = {
  title: `Table | ${APP_SHORT_TITLE}`,
  description: "All research agendas in a sortable table",
};

export default function TablePage() {
  return (
    <div className="fixed top-16 md:top-0 left-0 md:left-80 xl:left-96 right-0 bottom-0 flex flex-col bg-slate-50 p-6">
      <AgendaTable
        agendas={loadFlattenedAgendas()}
        initialSortField="section"
        sectionOrder={loadSections().map((s) => s.id)}
        className="flex-1 min-h-0"
      />
    </div>
  );
}
