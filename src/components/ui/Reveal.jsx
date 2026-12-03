import { motion } from "framer-motion";
import { fadeUp, revealViewport } from "../../utils/motion";

/** Fades + lifts its children in the first time they scroll into view. */
const Reveal = ({ as = "div", delay = 0, className, children, ...rest }) => {
  const MotionTag = motion[as] ?? motion.div;
  return (
    <MotionTag
      variants={fadeUp(delay)}
      initial="hidden"
      whileInView="show"
      viewport={revealViewport}
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
};

export default Reveal;
