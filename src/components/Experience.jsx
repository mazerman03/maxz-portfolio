import { experiences } from "../constants";
import Reveal from "./ui/Reveal";
import Section from "./ui/Section";

const ExperienceCard = ({ experience }) => (
  <Reveal as="li" className="relative pl-14 sm:pl-[4.5rem]">
    <img
      src={experience.icon}
      alt=""
      loading="lazy"
      className="absolute left-0 top-1 h-10 w-10 rounded-xl object-cover ring-1 ring-line-strong sm:h-12 sm:w-12"
    />
    <article className="card card-hover p-5 sm:p-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-semibold text-white sm:text-xl">
            {experience.title}
            {experience.current ? <span className="chip-accent py-0.5">Current</span> : null}
          </h3>
          <p className="mt-1 text-[15px] text-secondary">
            <span className="font-medium text-accent-bright">{experience.company_name}</span>
            <span aria-hidden="true" className="mx-2 text-line-strong">
              /
            </span>
            {experience.location}
          </p>
        </div>
        <p className="shrink-0 font-mono text-sm text-muted sm:pt-1.5">{experience.date}</p>
      </header>

      <ul className="mt-4 space-y-2.5">
        {experience.points.map((point) => (
          <li
            key={point}
            className="relative pl-5 text-[15px] leading-relaxed text-secondary before:absolute before:left-0 before:top-[0.72em] before:h-px before:w-2.5 before:bg-accent"
          >
            {point}
          </li>
        ))}
      </ul>

      {experience.tags?.length ? (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {experience.tags.map((tag) => (
            <li key={tag} className="chip">
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  </Reveal>
);

const Experience = () => (
  <Section
    id="work"
    label="experience"
    title="Where I've worked."
    lead="Six roles across fintech, big tech, enterprise software and research, most recently at BlackRock."
  >
    <ol className="relative mt-14 space-y-6 before:absolute before:bottom-8 before:left-5 before:top-8 before:w-px before:bg-line sm:before:left-6">
      {experiences.map((experience) => (
        <ExperienceCard key={`${experience.company_name}-${experience.date}`} experience={experience} />
      ))}
    </ol>
  </Section>
);

export default Experience;
