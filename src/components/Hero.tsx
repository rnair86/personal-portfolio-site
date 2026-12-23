import { profile } from "@/data/profile";
import { HeroTwin } from "./twin/HeroTwin";

export function Hero() {
  return (
    <section id="top" className="section-pad pt-16 md:pt-20">
      <div className="mx-auto grid max-w-7xl gap-6 border-b border-ink py-6 md:py-16 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-14 lg:gap-y-12">
        <div className="animate-rise">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-accent">
            {profile.name}, {profile.title}
          </p>
          <h1 className="text-balance font-display text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.06] tracking-tight">
            Resilient backends. Cloud to payments.
          </h1>
        </div>

        <div
          id="hero-twin"
          className="animate-rise lg:col-start-2 lg:row-span-2 lg:row-start-1"
          style={{ animationDelay: "0.15s" }}
        >
          <HeroTwin />
        </div>

        <ul
          className="animate-rise border-t border-line"
          style={{ animationDelay: "0.3s" }}
        >
          {profile.keyFacts.map((fact) => (
            <li
              key={fact}
              className="border-b border-line py-4 font-display text-xl md:text-2xl"
            >
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
