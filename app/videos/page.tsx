import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { VideosBoard } from "@/components/videos-board";

export const metadata: Metadata = {
  title: "Videoserie",
  description: "Themen der bildungsdoc-Videoserie. Die Wochentage benennen Video-Themen, keine Beratungstage.",
};

export default function VideosPage() {
  return (
    <PageFrame>
      <div className="section-wrap min-w-0 break-words py-10 text-[#111111] sm:py-14">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs tracking-[0.14em] text-[#525252]">VIDEOSERIE</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,7vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.03em]">
            Themen der Videos.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-snug sm:text-base">
            Acht Videos vom Kanal, eingebettet. Titel ohne Personennamen. Die Serie ist keine Terminliste.
          </p>
        </header>
        <div className="mt-8">
          <VideosBoard />
        </div>
      </div>
    </PageFrame>
  );
}
