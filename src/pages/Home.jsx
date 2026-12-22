import { About, Contact, Experience, Hero, Projects, Skills, Testimonials } from "../components";
import usePageMeta from "../hooks/usePageMeta";

const Home = () => {
  usePageMeta();
  return (
    <>
      <Hero />
      <About />
      <Experience />
      <Skills />
      <Projects />
      <Testimonials />
      <Contact />
    </>
  );
};

export default Home;
