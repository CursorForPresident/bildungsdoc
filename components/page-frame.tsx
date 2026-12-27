import { PageBlocks } from "@/components/cms/page-blocks";
import { PageFreeButtons } from "@/components/page-free-buttons";
import { Header } from "@/components/header";
import { FooterSection } from "@/components/sections/footer-section";

export function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="inhalt" className="pt-[calc(4.25rem+env(safe-area-inset-top))]">
        {children}
        <PageBlocks />
        <PageFreeButtons />
      </main>
      <FooterSection />
    </>
  );
}
