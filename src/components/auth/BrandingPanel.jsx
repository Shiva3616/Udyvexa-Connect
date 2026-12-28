import { motion, useReducedMotion } from "framer-motion";
import { brandEmblemTracePaths } from "./brandEmblemTrace.js";

const wordmarkLetters = Array.from("UDYVEXA");

const lockupVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 1.2,
      delay: 0.12,
      ease: [0.16, 1, 0.3, 1],
      when: "beforeChildren",
      delayChildren: 0.18,
      staggerChildren: 0.12,
    },
  },
};

const emblemVariants = {
  hidden: { opacity: 0, scale: 0.94, y: 8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 1.8, ease: [0.16, 1, 0.3, 1] },
  },
};

const emblemImageVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 1.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] },
  },
};

const wordmarkVariants = {
  hidden: { clipPath: "inset(0 100% 0 0)", opacity: 0, x: -12, scaleX: 0.97 },
  visible: {
    clipPath: "inset(0 0 0 0)",
    opacity: 1,
    x: 0,
    scaleX: 1,
    transition: { duration: 1.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] },
  },
};

const wordmarkStackVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.22 },
  },
};

const letterGroupVariants = {
  hidden: {},
  visible: {
    transition: { delayChildren: 0.28, staggerChildren: 0.08 },
  },
};

const letterVariants = {
  hidden: { opacity: 0, y: 10, scaleX: 0.78 },
  visible: {
    opacity: 1,
    y: 0,
    scaleX: 1,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

const subtitleVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1, delay: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

export function BrandingPanel() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="visual-panel">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <div className="ambient ambient-three" aria-hidden="true" />

      <motion.div
        className="hero-content"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: shouldReduceMotion ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1>
          Smarter Work.
          <br />
          Better Control.
          <br />
          <span>Infinite Possibilities.</span>
        </h1>
      </motion.div>

      <div className="dashboard-stage">
        <div className="network-effect" aria-hidden="true">
          <svg viewBox="0 0 1000 380" preserveAspectRatio="none">
            <g className="network-links">
              <line x1="80" y1="250" x2="220" y2="170" />
              <line x1="220" y1="170" x2="355" y2="245" />
              <line x1="355" y1="245" x2="490" y2="135" />
              <line x1="490" y1="135" x2="625" y2="215" />
              <line x1="625" y1="215" x2="775" y2="120" />
              <line x1="775" y1="120" x2="930" y2="200" />
              <line x1="220" y1="170" x2="260" y2="315" />
              <line x1="260" y1="315" x2="430" y2="305" />
              <line x1="430" y1="305" x2="490" y2="135" />
              <line x1="430" y1="305" x2="625" y2="215" />
              <line x1="625" y1="215" x2="700" y2="330" />
              <line x1="700" y1="330" x2="850" y2="285" />
              <line x1="850" y1="285" x2="930" y2="200" />
              <line x1="775" y1="120" x2="850" y2="285" />
              <line x1="355" y1="245" x2="625" y2="215" />
              <line x1="80" y1="250" x2="260" y2="315" />
            </g>
            <g className="network-points">
              <circle className="network-node" cx="80" cy="250" r="3" />
              <circle className="network-node network-node-bright" cx="220" cy="170" r="5" />
              <circle className="network-node" cx="260" cy="315" r="3.5" />
              <circle className="network-node network-node-bright" cx="355" cy="245" r="6" />
              <circle className="network-node" cx="430" cy="305" r="4" />
              <circle className="network-node network-node-bright" cx="490" cy="135" r="5" />
              <circle className="network-node" cx="625" cy="215" r="4" />
              <circle className="network-node network-node-bright" cx="700" cy="330" r="6" />
              <circle className="network-node network-node-bright" cx="775" cy="120" r="5" />
              <circle className="network-node network-node-bright" cx="850" cy="285" r="7" />
              <circle className="network-node network-node-bright" cx="930" cy="200" r="5" />
            </g>
          </svg>
        </div>
        <div className="orbit" aria-hidden="true" />
        <div className="orbit orbit-two" aria-hidden="true" />

        <div className="brand-lockup-scene">
          <div className="brand-ambient-enter" aria-hidden="true">
            <div className="brand-ambient-breathe" />
          </div>

          <motion.div
            className="brand-lockup-enter"
            variants={lockupVariants}
            initial={shouldReduceMotion ? false : "hidden"}
            animate="visible"
          >
            <div className="brand-lockup-float">
              <div className="brand-lockup-sweep">
                <div className="brand-lockup">
                  <motion.div
                    className="brand-emblem-reveal"
                    variants={emblemVariants}
                  >
                    <motion.img
                      className="brand-lockup-emblem"
                      src="/logo-emblem.png"
                      alt=""
                      variants={emblemImageVariants}
                    />
                    {!shouldReduceMotion && (
                      <svg
                        className="brand-emblem-trace"
                        viewBox="0 0 226 156"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        {brandEmblemTracePaths.map((path, index) => (
                          <motion.path
                            d={path}
                            key={index}
                            fill="none"
                            stroke="#75eaff"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                            initial={{ pathLength: 0, opacity: 0.9 }}
                            animate={{ pathLength: 1, opacity: 0 }}
                            transition={{
                              pathLength: {
                                duration: 1.8,
                                delay: 0.25 + index * 0.08,
                                ease: "linear",
                              },
                              opacity: {
                                duration: 0.6,
                                delay: 2.05 + index * 0.08,
                              },
                            }}
                          />
                        ))}
                      </svg>
                    )}
                  </motion.div>

                  <motion.div
                    className="brand-wordmark-reveal"
                    variants={wordmarkVariants}
                  >
                    <motion.div
                      className="brand-wordmark-stack"
                      variants={wordmarkStackVariants}
                    >
                      <motion.div
                        className="brand-wordmark"
                        role="img"
                        aria-label="Udyvexa"
                        variants={letterGroupVariants}
                      >
                        {wordmarkLetters.map((letter, index) => (
                          <motion.span
                            className={
                              index < 3 ? "brand-wordmark-primary" : "brand-wordmark-accent"
                            }
                            key={letter + index}
                            variants={letterVariants}
                            aria-hidden="true"
                          >
                            {letter}
                          </motion.span>
                        ))}
                      </motion.div>
                      <motion.div
                        className="brand-company-subtitle"
                        variants={subtitleVariants}
                      >
                        Software &amp; Digital Technologies Pvt. Ltd.
                      </motion.div>
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="feature-strip">
        <div className="feature">
          <span className="feature-icon" aria-hidden="true">✦</span>
          Smart Management
        </div>
        <span className="feature-divider" aria-hidden="true" />
        <div className="feature">
          <span className="feature-icon" aria-hidden="true">◈</span>
          Project Tracking
        </div>
        <span className="feature-divider" aria-hidden="true" />
        <div className="feature">
          <span className="feature-icon" aria-hidden="true">⌘</span>
          Connected Workflow
        </div>
      </div>

      <footer className="brand-footer">
        © 2026 Udyvexa. Empowering Digital Transformation.
      </footer>
    </section>
  );
}
