import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ReactNode } from "react";
import { loadPage } from "@/lib/loadData";
import Markdown from "./Markdown";

interface TextPageProps {
  page: string; // name of a markdown file in src/data/generated
  breadcrumb: string;
  title: string;
  children?: ReactNode;
}

export default function TextPage({ page, breadcrumb, title, children }: TextPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-700">{breadcrumb}</span>
        </nav>

        <h1 className="text-4xl font-bold text-gray-900 mb-8">{title}</h1>
        <Markdown inline={false} className="text-gray-700 leading-relaxed">
          {loadPage(page)}
        </Markdown>
        {children}
      </main>
    </div>
  );
}
