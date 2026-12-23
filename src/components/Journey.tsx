import { experiences, profile } from "@/data/profile";
import { Section } from "./Section";

const SHOWN = 3;

function Highlights({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-4 leading-relaxed text-ink-muted marker:text-ink">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function Journey() {
  return (
    <Section id="journey" number="02" label="Career journey">
      <ol className="border-t border-line">
        {experiences.map((job) => (
          <li
            key={`${job.company}-${job.role}`}
            className="grid gap-2 border-b border-line py-5 lg:grid-cols-[14rem_1fr] lg:gap-6"
          >
            <p className="text-xs leading-relaxed tracking-wide text-ink-muted">
              <span className="block font-semibold text-accent">{job.period}</span>
              {job.duration} · {job.location}
            </p>
            <div>
              <h3 className="mb-2 font-display text-2xl leading-snug">
                {job.company}, {job.role}
              </h3>
              <Highlights items={job.highlights.slice(0, SHOWN)} />
              {job.highlights.length > SHOWN && (
                <details className="group mt-3">
                  <summary className="btn w-fit list-none [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">
                      Show all {job.highlights.length}
                    </span>
                    <span className="hidden group-open:inline">Show fewer</span>
                  </summary>
                  <div className="mt-3">
                    <Highlights items={job.highlights.slice(SHOWN)} />
                  </div>
                </details>
              )}
            </div>
          </li>
        ))}
      </ol>

      <ul className="mt-8 border-t border-line">
        {profile.education.map((edu) => (
          <li
            key={edu.school}
            className="grid gap-2 border-b border-line py-4 lg:grid-cols-[14rem_1fr] lg:gap-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Education · {edu.years}
            </p>
            <p className="leading-relaxed">
              {edu.school}, {edu.degree}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
