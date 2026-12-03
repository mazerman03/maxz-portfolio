// Shared framer-motion presets. Elements animate individually as they scroll into view,
// so tall sections on small screens never get stuck invisible.
export const ease = [0.22, 1, 0.36, 1];

export const revealViewport = { once: true, amount: 0.2, margin: "0px 0px -40px 0px" };

export const fadeUp = (delay = 0, distance = 24) => ({
  hidden: { opacity: 0, y: distance },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease, delay } },
});

export const fadeIn = (delay = 0) => ({
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6, ease, delay } },
});
