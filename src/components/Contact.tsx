import { profile } from "@/data/profile";

export function Contact() {
  return (
    <section id="contact" className="section-pad">
      <div className="mx-auto max-w-7xl py-16 md:py-20">
        <h2 className="max-w-3xl text-balance font-display text-4xl leading-tight md:text-5xl">
          Let&apos;s build something that holds under pressure.
        </h2>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="btn btn-solid">
            Email
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn">
            LinkedIn
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn">
            GitHub
          </a>
          <a href={`tel:+1${profile.phone.replace(/\D/g, "")}`} className="btn">
            {profile.phone}
          </a>
        </div>
      </div>
    </section>
  );
}
