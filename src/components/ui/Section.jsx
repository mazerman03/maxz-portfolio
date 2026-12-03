import { styles } from "../../styles";
import Reveal from "./Reveal";

/**
 * Standard page section: anchor id, terminal-style label, heading and optional lead paragraph.
 */
const Section = ({ id, label, title, lead, className = "", children }) => (
  <section id={id} className={`relative py-20 sm:py-28 ${className}`}>
    <div className="container-page">
      <Reveal>
        <p className={styles.sectionLabel}>
          <span aria-hidden="true" className="text-muted">
            ~/
          </span>
          {label}
        </p>
        <h2 className={styles.sectionHeadText}>{title}</h2>
        {lead ? <p className={styles.sectionSubText}>{lead}</p> : null}
      </Reveal>
      {children}
    </div>
  </section>
);

export default Section;
