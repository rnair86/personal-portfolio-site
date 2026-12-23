# Run the site as a compiled Bun executable

Node builds the site and `bun compile` turns the standalone server into one executable, chosen to shorten cold starts without paying for an always-on replica. Runtime-only Bun was rejected: it started faster than Node but its image was larger. Locally (0.5 CPU, median of 15) the first page took 2.70 s on Node, 2.01 s on the Bun runtime and 0.73 s compiled, with downloads of 75, 94 and 65 MB. On Azure the median cold visit went from 29 s on Node to 23 s compiled.

`bun compile` is experimental, so its version is pinned. A future Next.js or Bun upgrade may leave a file out of the executable; the smoke test requires a page, a stylesheet and the chat route before anything deploys. Going back to Node means restoring the earlier `Dockerfile`.
