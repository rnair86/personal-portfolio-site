import { profile } from "@/data/profile";
import { Section } from "./Section";

export function About() {
  const [lead, ...rest] = profile.summary;

  return (
    <Section id="about" number="01" label="About">
      <p className="font-display text-2xl leading-snug md:text-3xl">{lead}</p>
      <div className="mt-6 max-w-[68ch] space-y-4 leading-relaxed text-ink-muted">
        {rest.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
      </div>
      <p className="mt-6 max-w-[68ch] text-lg leading-relaxed text-accent">
        {profile.seeking}
      </p>

      <ul className="mt-10 grid grid-cols-2 border-t border-l border-line lg:grid-cols-4">
        {profile.topSkills.map((skill) => (
          <li key={skill} className="border-r border-b border-line p-4 text-sm font-medium">
            {skill}
          </li>
        ))}
      </ul>

      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {profile.languages.map((lang) => (
          <li key={lang.name}>
            {lang.name} <span className="text-ink-muted">({lang.level})</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
