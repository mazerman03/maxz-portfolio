import {
  blackrock,
  microsoft,
  dmxfinancial,
  cimat,
  epicor,
  steelcase,
  marianagarza,
  diegocastaneda,
  emiliohernandez,
} from "../assets";

// Single source of truth for the site's content (mirrors the resume).

export const profile = {
  name: "Max Zermeno",
  firstName: "Max",
  role: "Software Engineer",
  email: "maxzermeno03@gmail.com",
  current: { role: "Software Engineer Intern", company: "BlackRock" },
};

export const socials = [
  { name: "GitHub", handle: "mazerman03", href: "https://github.com/mazerman03", icon: "github" },
  { name: "LinkedIn", handle: "max-zermeno", href: "https://www.linkedin.com/in/max-zermeno/", icon: "linkedin" },
  { name: "Email", handle: "maxzermeno03@gmail.com", href: "mailto:maxzermeno03@gmail.com", icon: "mail" },
];

export const navLinks = [
  { id: "about", title: "About" },
  { id: "work", title: "Experience" },
  { id: "skills", title: "Skills" },
  { id: "projects", title: "Projects" },
  { id: "contact", title: "Contact" },
];

// Copy for the /blog page. Posts themselves are written in Ghost (write.mzermeno.com).
export const blogPage = {
  title: "Writing.",
  lead: "Notes on what I'm building and learning: backend systems, AI agents, cloud, and the math I can't stop thinking about.",
};

export const services = [
  {
    title: "Software Engineer & API Developer",
    description: "Backend services, APIs and data pipelines in Python, C#, TypeScript and SQL.",
    icon: "code",
  },
  {
    title: "Back-End Developer & Cloud Architect",
    description: "Docker, CI/CD and Azure/AWS deployments built for reproducible releases.",
    icon: "cloud",
  },
  {
    title: "Generative AI & Data Scientist",
    description: "AI agents, RAG pipelines and MCP integrations grounded in real company data.",
    icon: "brain",
  },
  {
    title: "Mathematics & Complex Systems",
    description: "Involved with the mathematical and informatics olympiads; drawn to the study of complex dynamical systems.",
    icon: "sigma",
  },
];

export const experiences = [
  {
    title: "Software Engineer Intern",
    company_name: "BlackRock",
    icon: blackrock,
    location: "Mexico",
    date: "Jun 2026 – Present",
    current: true,
    points: [
      "Owned the end-to-end migration of a scripted trading-violation rule to a stateless implementation on a new platform processing millions of orders per day, paving the way for migrating future scripted rules to the stateless architecture.",
      "Built an internal AI agent and orchestration platform on the Temporal SDK that generates YAML workflow definitions for automated report generation, connecting multiple data sources and used by an internal reporting team.",
      "Containerized internal applications with Docker and deployed them via CI/CD pipelines for reproducible releases.",
    ],
    tags: ["Temporal", "AI Agents", "Docker", "CI/CD"],
  },
  {
    title: "Software Engineer Intern",
    company_name: "Microsoft",
    icon: microsoft,
    location: "Remote",
    date: "Feb 2026 – Jun 2026",
    points: [
      "Engineered an agent integration with a GRAIL MCP layer, building a telemetry ingestion pipeline that stores context in a Neo4j graph database for real-time incident investigation.",
      "Designed a scalable pipeline enabling cross-team integration of telemetry table context, and developed sub-agents for on-call engineers to investigate production incidents, serving over 1,000 engineers globally.",
      "Built end-to-end using Python, TypeScript, C#, KQL, and Neo4j, following enterprise CI/CD practices.",
    ],
    tags: ["Python", "TypeScript", "C#", "KQL", "Neo4j", "MCP"],
  },
  {
    title: "Data Scientist Intern",
    company_name: "Dmx Financial",
    icon: dmxfinancial,
    location: "Nuevo León, Mexico",
    date: "Oct 2025 – Feb 2026",
    points: [
      "Built a generative AI chatbot serving 300+ employees across Mexico to create credit offers, analyze credit exposure, and query company policies through natural conversation.",
      "Implemented a RAG pipeline using Azure OpenAI and Azure AI Search to ground responses in verified company documentation, collaborating across multiple teams with CI/CD best practices.",
    ],
    tags: ["Azure OpenAI", "Azure AI Search", "RAG"],
  },
  {
    title: "Student Researcher – CS",
    company_name: "CIMAT & UANL",
    icon: cimat,
    location: "Nuevo León, Mexico",
    date: "Jul 2025 – Aug 2025",
    points: [
      "Simulated and visualized emergent population cycles in hybrid cellular automata on toroidal grids using Python and NumPy.",
      "Developed a Python ML classifier to match hyperheuristics with optimization problems.",
    ],
    tags: ["Python", "NumPy", "Machine Learning"],
  },
  {
    title: "Software Engineer Intern",
    company_name: "Epicor Software",
    icon: epicor,
    location: "Nuevo León, Mexico",
    date: "Feb 2025 – Jul 2025",
    points: [
      "Built C# and SQL backend systems automating Excel/JSON data imports, unit-tested with NUnit in an Agile workflow.",
    ],
    tags: ["C#", "SQL", "NUnit"],
  },
  {
    title: "Software Engineer Intern",
    company_name: "Steelcase Inc.",
    icon: steelcase,
    location: "Nuevo León, Mexico",
    date: "Jan 2024 – Feb 2025",
    points: [
      "Built C# web apps and optimized Azure APIs for AI-driven templates and Revit conversions for 100+ designers.",
    ],
    tags: ["C#", "Azure"],
  },
];

export const skills = [
  {
    title: "Languages",
    icon: "code",
    items: ["Python", "TypeScript", "JavaScript", "Java", "C#", "C++", "C", "SQL", "KQL", "HTML", "CSS"],
  },
  {
    title: "Backend & Cloud",
    icon: "server",
    items: ["Docker", "CI/CD", "Jenkins", "Git", "Linux", "AWS", "Azure", "MySQL", "Neo4j", "Postman", "FFmpeg"],
  },
  {
    title: "AI",
    icon: "cpu",
    items: ["Generative AI", "AI Agents", "RAG", "MCP", "LangChain", "Google ADK", "Machine Learning"],
  },
  {
    title: "Other",
    icon: "compass",
    items: ["Data Structures & Algorithms", "Unit Testing", "Agile", "English (C2)"],
  },
];

export const projects = [
  {
    name: "Self-Hosted Media Server",
    description:
      "Built and operate a media server on personal bare-metal hardware, handling video transcoding and encoding with FFmpeg and managing the host, storage, and networking end to end without cloud services.",
    tags: ["Linux", "FFmpeg", "Docker"],
    icon: "film",
    badge: "Personal infrastructure",
  },
  {
    name: "File Conversion MCP Server",
    description:
      "A proprietary MCP server built for Microsoft employees that converts emails, images, and OneNote pages to Markdown so AI agents can use them as context.",
    tags: ["Python", "TypeScript", "MCP"],
    icon: "file",
    badge: "Internal · Microsoft",
  },
  {
    name: "Anomaly Detector in Server Usage",
    description:
      "Analyzed server data to detect anomalies and predict resource usage with AI. Cleaned and processed real-time JSON performance data with trained ARIMA models.",
    tags: ["Python", "Pandas", "NumPy"],
    icon: "activity",
    source_code_link: "https://github.com/mazerman03/legacy--AnomalyDetector",
  },
  {
    name: "Bank REST API",
    description:
      "Developed a secure REST API with JWT authorization and a database-first approach using C#, MS-SQL, and Azure. Tested with Postman for endpoint validation.",
    tags: ["C#", "MS-SQL", "Azure"],
    icon: "landmark",
    source_code_link: "https://github.com/mazerman03",
  },
];

export const testimonials = [
  {
    testimonial:
      "Max has a talent for transforming ideas into real, impactful solutions. His mix of creativity and technical skill is unmatched!",
    name: "Mariana Garza",
    designation: "Campus Leader",
    company: "Notion",
    image: marianagarza,
  },
  {
    testimonial:
      "Working with Max is a breeze. He’s collaborative, open to feedback, and always keeps the energy positive.",
    name: "Emilio Hernandez",
    designation: "Computer Research Assistant",
    company: "Loyola University",
    image: emiliohernandez,
  },
  {
    testimonial:
      "Max made sure our project launched smoothly and ahead of schedule. He’s reliable, efficient, and exceeds expectations.",
    name: "Diego Alvarado",
    designation: "Data Analyst Intern",
    company: "DiDi",
    image: diegocastaneda,
  },
];
