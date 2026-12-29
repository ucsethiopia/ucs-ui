"use client";

import { clientLogos } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Container } from "@/components/shared/container";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useMarqueeFocus } from "@/components/home/marquee-focus-provider";
import { usePressPause } from "@/hooks/use-press-pause";

// Fixed navbar (top-19 = 76px) + ticker bar (h-10 = 40px). The logo track only
// counts as visible once it clears them.
const FIXED_HEADER_HEIGHT_PX = 116;

function ClientLogo({
  name,
  logo,
  logoDark,
  logoBoxClass,
}: {
  name: string;
  logo: string;
  logoDark?: string;
  logoBoxClass?: string;
}) {
  const [imgError, setImgError] = useState(false);

  const initials = name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="group relative flex flex-col items-center justify-center h-16 w-32 md:h-20 md:w-40 flex-shrink-0 px-3 cursor-pointer transition-transform duration-300 hover:scale-110">
      <div className="relative w-full">
        {/* Logo area */}
        <div
          className={cn(
            "relative w-full brightness-95 group-hover:brightness-125 transition-[filter] duration-300",
            logoBoxClass ?? "h-8 md:h-12",
          )}
        >
          {logo && !imgError ? (
            <>
              <Image
                src={logo}
                alt={name}
                fill
                className={cn("object-contain", logoDark && "dark:hidden")}
                onError={() => setImgError(true)}
                sizes="160px"
              />
              {logoDark && (
                <Image
                  src={logoDark}
                  alt={name}
                  fill
                  className="object-contain hidden dark:block"
                  sizes="160px"
                />
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="text-xs font-semibold text-muted-foreground tracking-wider">
                {initials}
              </span>
            </div>
          )}
        </div>
        {/* Company name: fades up on hover. Out of flow so names can wrap in
            full without shifting the logo. */}
        <span className="absolute top-full -inset-x-3 mt-0.5 text-[10px] font-medium text-center text-balance text-foreground/60 leading-tight opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 pointer-events-none">
          {name}
        </span>
      </div>
    </div>
  );
}

export function ClientMarquee() {
  const { paused: pressPaused, handlers: pressHandlers } = usePressPause();
  const duplicatedClients = [...clientLogos, ...clientLogos];
  const trackRef = useRef<HTMLDivElement>(null);
  const trackInView = useInView(trackRef, {
    margin: `-${FIXED_HEADER_HEIGHT_PX}px 0px 0px 0px`,
  });
  const { setClientMarqueeInView, motionPaused } = useMarqueeFocus();
  const paused = pressPaused || motionPaused;

  useEffect(() => {
    setClientMarqueeInView(trackInView);
  }, [trackInView, setClientMarqueeInView]);

  // Restart the ticker if the marquee unmounts while on screen.
  useEffect(() => () => setClientMarqueeInView(false), [setClientMarqueeInView]);

  return (
    <section className="py-8 sm:py-10 lg:py-12 bg-secondary/30 overflow-hidden">
      {/* Clients Section */}
      <div>
        <Container className="mb-6">
          <ScrollReveal>
            <div className="text-center">
              <p className="text-gold-600 text-xs font-semibold uppercase tracking-widest mb-3">
                Trusted by Leaders
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 text-balance">
                Our Valued Clients
              </h2>
              <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
                Serving Ethiopia&apos;s leading banks, insurance companies,
                government institutions, and private companies
              </p>
            </div>
          </ScrollReveal>
        </Container>

        {/* Marquee Container */}
        <div
          className="relative -mb-4 rounded-sm bg-gradient-to-b from-transparent via-background/40 to-transparent select-none [-webkit-touch-callout:none]"
          {...pressHandlers}
        >
          {/* Edge overlays — gradient colour fade */}
          <div className="absolute left-0 top-0 bottom-0 w-28 bg-gradient-to-r from-secondary/60 via-secondary/20 to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-28 bg-gradient-to-l from-secondary/60 via-secondary/20 to-transparent z-10 pointer-events-none" />
          {/* Edge overlays — backdrop blur with fading mask */}
          <div className="absolute left-0 top-0 bottom-0 w-20 z-10 pointer-events-none backdrop-blur-sm [mask-image:linear-gradient(to_right,black_30%,transparent)] [-webkit-mask-image:linear-gradient(to_right,black_30%,transparent)]" />
          <div className="absolute right-0 top-0 bottom-0 w-20 z-10 pointer-events-none backdrop-blur-sm [mask-image:linear-gradient(to_left,black_30%,transparent)] [-webkit-mask-image:linear-gradient(to_left,black_30%,transparent)]" />

          {/* Screen-reader-only client list */}
          <ul className="sr-only">
            {clientLogos.map((client) => (
              <li key={client.id}>{client.name}</li>
            ))}
          </ul>

          {/* Scrolling Track: extra bottom padding leaves room for two-line names */}
          <div ref={trackRef} className="overflow-hidden" aria-hidden="true">
            <div
              className="flex w-max animate-client-marquee pt-5 pb-9"
              style={{ animationPlayState: paused ? "paused" : "running" }}
            >
              {duplicatedClients.map((client, index) => (
                <div key={`${client.id}-${index}`} className="flex-shrink-0 px-1 md:px-2">
                  <ClientLogo
                    name={client.name}
                    logo={client.logo}
                    logoDark={client.logoDark}
                    logoBoxClass={client.logoBoxClass}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
