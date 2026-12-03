import { skills } from "../constants";
import { icons } from "./iconMap";
import Reveal from "./ui/Reveal";
import Section from "./ui/Section";

const Skills = () => (
  <Section
    id="skills"
    label="skills"
    title="Tech stack."
    lead="The languages, platforms and tools I reach for, from production backends to AI agents."
  >
    <div className="mt-12 grid gap-4 md:grid-cols-2">
      {skills.map((group, index) => {
        const Icon = icons[group.icon];
        return (
          <Reveal key={group.title} delay={(index % 2) * 0.06} className="card p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                <Icon className="h-4 w-4" />
              </span>
              <h3 className="font-semibold text-white">{group.title}</h3>
              <span className="ml-auto font-mono text-xs text-muted">
                {String(group.items.length).padStart(2, "0")}
              </span>
            </div>
            <ul className="mt-5 flex flex-wrap gap-2">
              {group.items.map((skill) => (
                <li key={skill} className="chip text-[13px] text-white-100">
                  {skill}
                </li>
              ))}
            </ul>
          </Reveal>
        );
      })}
    </div>
  </Section>
);

export default Skills;
