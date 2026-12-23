import { profile } from "@/data/profile";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="section-pad border-t border-ink pb-20 md:pb-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 pt-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {profile.name} · {profile.title} · {profile.location}
        </p>
      </div>
    </footer>
  );
}
