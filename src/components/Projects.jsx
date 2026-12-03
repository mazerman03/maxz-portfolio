import { projects } from "../constants";
import { GithubIcon } from "./Icons";
import { icons } from "./iconMap";
import Reveal from "./ui/Reveal";
import Section from "./ui/Section";

const ProjectCard = ({ index, name, description, tags, icon, badge, source_code_link }) => {
  const Icon = icons[icon];
  return (
    <Reveal as="li" delay={(index % 2) * 0.08} className="card card-hover flex flex-col p-6">
      <div className="flex items-start justify-between gap-4">
        <span className="grid h-11 w-11 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
          <Icon className="h-5 w-5" />
        </span>
        {source_code_link ? (
          <a
            href={source_code_link}
            target="_blank"
            rel="noreferrer"
            className="icon-link"
            aria-label={`${name} on GitHub`}
            title="View on GitHub"
          >
            <GithubIcon className="h-[18px] w-[18px]" />
          </a>
        ) : badge ? (
          <span className="chip">{badge}</span>
        ) : null}
      </div>
      <h3 className="mt-5 text-lg font-semibold text-white">{name}</h3>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-secondary">{description}</p>
      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
        {tags.map((tag) => (
          <li key={tag} className="chip-accent">
            {tag}
          </li>
        ))}
      </ul>
    </Reveal>
  );
};

const Projects = () => (
  <Section
    id="projects"
    label="projects"
    title="Things I've built."
    lead="A few projects from work and from my own time. Where the code is public, the GitHub link takes you to the repository."
  >
    <ul className="mt-12 grid gap-4 md:grid-cols-2">
      {projects.map((project, index) => (
        <ProjectCard key={project.name} index={index} {...project} />
      ))}
    </ul>
  </Section>
);

export default Projects;
