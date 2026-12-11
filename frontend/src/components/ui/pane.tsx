import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/* A shell pane (UI-TOK-010, tokens.md §12): a white, rounded, softly raised sheet on the canvas. Content inside a
 * pane stays flat: no nested cards with their own shadow. Space between and around panes is gap-pane / p-pane. */
export function Pane({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="pane" className={cn("rounded-pane bg-surface-pane shadow-pane overflow-hidden", className)} {...props} />;
}
