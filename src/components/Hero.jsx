import { lazy, Suspense } from "react";
import { motion } from "framer-motion";

import { profile, socials } from "../constants";
import { ArrowRightIcon } from "./Icons";
import { icons } from "./iconMap";
import ErrorBoundary from "./ui/ErrorBoundary";
import { fadeUp } from "../utils/motion";

// three.js is code-split so the text paints before the 3D bundle downloads.
const MathCanvas = lazy(() => import("./canvas/MathCanvas"));

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } };
const item = fadeUp(0, 18);

const Hero = () => (
  <section id="top" className="relative isolate overflow-hidden">
    <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 -z-10" />

    <div className="container-page grid min-h-[100svh] items-center gap-2 pb-10 pt-24 sm:gap-4 sm:pb-16 sm:pt-28 lg:grid-cols-[1.05fr_0.95fr] lg:pb-14 lg:pt-20">
      <motion.div initial="hidden" animate="show" variants={stagger} className="min-w-0">
        <motion.p
          variants={item}
          className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 font-mono text-xs text-secondary"
        >
          <span aria-hidden="true" className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          {profile.current.role} @ {profile.current.company}
        </motion.p>

        <motion.h1
          variants={item}
          className="mt-6 text-5xl font-semibold tracking-tight text-white xs:text-6xl lg:text-7xl"
        >
          Hi, I&apos;m <span className="text-accent">{profile.firstName}</span>
          <span
            aria-hidden="true"
            className="ml-2 inline-block h-[0.72em] w-[0.38em] translate-y-[0.06em] animate-blink bg-accent"
          />
        </motion.h1>

        <motion.p variants={item} className="mt-6 max-w-xl text-lg leading-relaxed text-secondary sm:text-xl">
          Software Engineer passionate about backend development, generative AI, and cloud computing.
        </motion.p>

        <motion.div variants={item} className="mt-8 flex flex-wrap gap-3 sm:mt-9">
          <a href="#work" className="btn-primary">
            See my experience
            <ArrowRightIcon className="h-4 w-4" />
          </a>
          <a href="#contact" className="btn-outline">
            Get in touch
          </a>
        </motion.div>

        <motion.ul variants={item} className="mt-7 flex gap-3 sm:mt-9" aria-label="Social links">
          {socials.map((social) => {
            const Icon = icons[social.icon];
            const external = social.href.startsWith("http");
            return (
              <li key={social.name}>
                <a
                  href={social.href}
                  className="icon-link"
                  aria-label={social.name}
                  title={social.name}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              </li>
            );
          })}
        </motion.ul>
      </motion.div>

      {/* min-w-0: a <canvas> starts 300px wide, which would otherwise stretch this grid track on tiny phones. */}
      <div className="relative h-[330px] min-w-0 xs:h-[420px] sm:h-[500px] lg:h-[min(620px,calc(100svh_-_9rem))]">
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <MathCanvas scene="landscape" />
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>

    <a
      href="#about"
      aria-label="Scroll to the About section"
      className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 lg:block"
    >
      <span className="flex h-11 w-7 justify-center rounded-full border-2 border-line-strong pt-2 transition-colors hover:border-accent">
        <span className="h-2 w-1 animate-scroll-dot rounded-full bg-accent" />
      </span>
    </a>
  </section>
);

export default Hero;
