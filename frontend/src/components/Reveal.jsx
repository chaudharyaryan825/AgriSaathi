import { motion } from "framer-motion";

/** Fades/slides content in once it scrolls into view. */
export function Reveal({ children, delay = 0, y = 18, className = "", as = "div" }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </Tag>
  );
}

const container = (stagger) => ({ hidden: {}, show: { transition: { staggerChildren: stagger } } });
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } } };

/** Children wrapped in <StaggerItem> animate in one after another when the group scrolls into view. */
export function Stagger({ children, stagger = 0.08, className = "" }) {
  return (
    <motion.div variants={container(stagger)} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} className={className}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }) {
  return <motion.div variants={item} className={className}>{children}</motion.div>;
}
