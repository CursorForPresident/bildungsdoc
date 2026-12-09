import type { CSSProperties, ReactNode } from "react";

type AnimatedListProps = {
  items?: unknown[];
  onItemSelect?: (item: unknown, index: number) => void;
  // Callers narrow the row inside the renderer.
  renderItem?: (item: any, index: number, selected: boolean) => ReactNode;
  initialSelectedIndex?: number;
  selectOnHover?: boolean;
  enableArrowNavigation?: boolean;
  loop?: boolean;
  animation?: string;
  animateOnce?: boolean;
  stagger?: number;
  showGradients?: boolean;
  fadeSize?: number;
  displayScrollbar?: boolean;
  frame?: boolean;
  theme?: "light" | "dark";
  accentColor?: string;
  radius?: number;
  gap?: number;
  width?: number | string;
  maxHeight?: number | string;
  className?: string;
  itemClassName?: string;
  style?: CSSProperties;
};

export default function AnimatedList(props: AnimatedListProps): ReactNode;
