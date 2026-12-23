import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/page-frame";

export const metadata: Metadata = {
  title: "Seite nicht gefunden",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PageFrame>
      <div className="section-wrap py-20">
        <h1 className="font-display text-5xl tracking-[-0.03em]">Seite nicht gefunden</h1>
        <Link href="/" className="btn btn-solid mt-8">
          Zur Startseite
        </Link>
      </div>
    </PageFrame>
  );
}
