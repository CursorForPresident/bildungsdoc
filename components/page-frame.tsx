import { PageBlocks } from "@/components/cms/page-blocks";
import { Header } from "@/components/header";
import { PageFreeButtons } from "@/components/page-free-buttons";
import { FooterSection } from "@/components/sections/footer-section";

export function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="inhalt" className="pt-[calc(4.25rem+env(safe-area-inset-top))]">
        {children}
        <PageFreeButtons />
        <PageBlocks />
      </main>
      <FooterSection />
    </>
  );
}
