import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { VideosBoard } from "@/components/videos-board";

export const metadata: Metadata = {
  title: "Videos",
  description: "Videos vom bildungsdoc-Kanal zu High School, Work & Travel, Sprachreisen, Kurzprogrammen und Orientierung.",
};

export default function VideosPage() {
  return (
    <PageFrame>
      <div className="section-wrap min-w-0 py-10 text-[#111111] sm:py-14">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs tracking-[0.14em] text-[#525252]">VIDEOS</p>
          <h1 className="mt-3 text-balance font-display text-[clamp(2.2rem,7vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.03em]">
            Themen der Videos.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-snug sm:text-base">
            Tippe ein Video an, dann startet der Player.
          </p>
        </header>
        <div className="mt-8">
          <VideosBoard />
        </div>
      </div>
    </PageFrame>
  );
}
