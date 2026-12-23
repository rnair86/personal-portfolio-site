import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { DigitalTwin } from "@/components/DigitalTwin";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Journey } from "@/components/Journey";
import { Nav } from "@/components/Nav";
import { Portfolio } from "@/components/Portfolio";
import { TwinProvider } from "@/components/twin/TwinProvider";

export default function Home() {
  return (
    <TwinProvider>
      <a
        href="#main"
        className="btn btn-solid sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80]"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main" className="flex-1">
        <Hero />
        <About />
        <Journey />
        <Portfolio />
        <Contact />
      </main>
      <Footer />
      <DigitalTwin />
    </TwinProvider>
  );
}
