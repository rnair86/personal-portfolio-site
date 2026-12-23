import { portfolioPlaceholders } from "@/data/profile";
import { Section } from "./Section";

export function Portfolio() {
  return (
    <Section id="portfolio" number="03" label="Currently building">
      <ul className="border-t border-line">
        {portfolioPlaceholders.map((item, i) => (
          <li
            key={item.title}
            className="grid items-baseline gap-2 border-b border-line py-5 md:grid-cols-[3rem_16rem_1fr] md:gap-6"
          >
            <span aria-hidden className="text-xs font-semibold text-accent">
              0{i + 1}
            </span>
            <h3 className="font-display text-2xl">{item.title}</h3>
            <p className="leading-relaxed text-ink-muted">{item.blurb}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
