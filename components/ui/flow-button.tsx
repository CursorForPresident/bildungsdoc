"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Tone = "default" | "inverse";

type FlowButtonProps = {
  text: string;
  tone?: Tone;
  className?: string;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
};

function FlowFace({ text }: { text: string }) {
  return (
    <>
      <ArrowRight className="flow-arrow flow-arrow-in" aria-hidden />
      <span className="flow-label">{text}</span>
      <span className="flow-blob" aria-hidden />
      <ArrowRight className="flow-arrow flow-arrow-out" aria-hidden />
    </>
  );
}

export function FlowButton({
  text,
  tone = "default",
  className,
  href,
  onClick,
  type = "button",
  disabled,
}: FlowButtonProps) {
  const classes = cn("flow-button", className);
  const face = <FlowFace text={text} />;

  if (href) {
    return (
      <Link href={href} onClick={onClick} data-tone={tone} className={classes}>
        {face}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} data-tone={tone} className={classes}>
      {face}
    </button>
  );
}
