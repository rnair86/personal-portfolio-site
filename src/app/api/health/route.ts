export function GET() {
  return Response.json(
    // The deploy pipeline compares `version` with the commit it shipped.
    { ok: true, version: process.env.GIT_SHA ?? "dev" },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
