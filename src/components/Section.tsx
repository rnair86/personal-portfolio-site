import type { ReactNode } from "react";

/** Numbered label column beside the section content. */
export function Section({
  id,
  number,
  label,
  children,
}: {
  id: string;
  number: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="section-pad">
      <div className="mx-auto grid max-w-7xl gap-6 border-b border-line py-12 md:grid-cols-[1fr_3fr] md:gap-8 md:py-16">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
          {number} / {label}
        </h2>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
