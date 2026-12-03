import { services } from "../constants";
import { icons } from "./iconMap";
import Reveal from "./ui/Reveal";
import Section from "./ui/Section";

const ServiceCard = ({ index, title, description, icon }) => {
  const Icon = icons[icon];
  return (
    <Reveal as="li" delay={index * 0.06} className="card card-hover p-6">
      <span className="grid h-11 w-11 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-5 font-semibold leading-snug text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-secondary">{description}</p>
    </Reveal>
  );
};

const About = () => (
  <Section id="about" label="about" title="Overview.">
    <Reveal className="mt-10 max-w-3xl space-y-5 text-base leading-relaxed text-secondary sm:text-lg">
      <p>
        Hi, I&apos;m Max, a software engineer who loves building backend systems, AI agents, and cloud tooling.
        I&apos;m currently a <span className="text-white">Software Engineer Intern at BlackRock</span>, working on
        high-volume trade-compliance systems and AI-driven automation.
      </p>
      <p>
        Before that I was at <span className="text-white">Microsoft</span>, building AI agents that help engineers
        investigate production incidents. Outside of work I&apos;m involved with the mathematical and informatics
        olympiads, and I&apos;m drawn to the mathematical study of complex dynamical systems.
      </p>
    </Reveal>

    <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {services.map((service, index) => (
        <ServiceCard key={service.title} index={index} {...service} />
      ))}
    </ul>
  </Section>
);

export default About;
