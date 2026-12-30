"use client";

import { AdminBar } from "@/components/cms/admin-bar";
import { CanvasChrome } from "@/components/cms/canvas-chrome";
import { CommentChrome } from "@/components/cms/comment-chrome";
import { ViewportCanvas } from "@/components/cms/viewport-canvas";

export function AdminChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ViewportCanvas>
        <CanvasChrome>{children}</CanvasChrome>
      </ViewportCanvas>
      <AdminBar />
      <CommentChrome />
    </>
  );
}
