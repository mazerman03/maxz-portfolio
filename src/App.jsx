import { MotionConfig } from "framer-motion";

import {
  About,
  Contact,
  Experience,
  Footer,
  Hero,
  Navbar,
  Projects,
  Skills,
  Testimonials,
} from "./components";

const App = () => (
  // reducedMotion="user" turns off transform animations for visitors who prefer reduced motion.
  <MotionConfig reducedMotion="user">
    <a href="#main" className="skip-link">
      Skip to content
    </a>
    <div className="relative min-h-screen overflow-x-clip bg-primary">
      <Navbar />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <About />
        <Experience />
        <Skills />
        <Projects />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </div>
  </MotionConfig>
);

export default App;
