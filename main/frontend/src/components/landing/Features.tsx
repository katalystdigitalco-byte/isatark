import { motion } from "framer-motion";
import { 
  AlertTriangle, 
  MapPin, 
  Gavel, 
  FileSearch, 
  Users, 
  Bot 
} from "lucide-react";

const features = [
  {
    icon: AlertTriangle,
    title: "One Tap SOS Alert",
    description: "Instantly notify emergency contacts and authorities with a single tap. Your safety is one press away.",
    color: "emergency",
  },
  {
    icon: MapPin,
    title: "Live Location Sharing",
    description: "Share your real-time location with trusted contacts during emergencies for immediate assistance.",
    color: "trust",
  },
  {
    icon: Gavel,
    title: "Legal Dashboard",
    description: "Access comprehensive legal resources, court information, and case management in one unified interface.",
    color: "trust-blue",
  },
  {
    icon: FileSearch,
    title: "Case Tracking",
    description: "Monitor your legal cases in real-time with status updates, hearing dates, and document management.",
    color: "trust",
  },
  {
    icon: Users,
    title: "Verified Lawyers Directory",
    description: "Connect with verified lawyers by district, specialization, and availability. Transparent ratings and reviews.",
    color: "trust-blue",
  },
  {
    icon: Bot,
    title: "AI Legal Assistant",
    description: "Get instant answers to legal queries with our AI-powered assistant trained on Indian law.",
    color: "emergency",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const }
  },
};

export function Features() {
  return (
    <section id="features" className="relative py-24">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(var(--trust)/0.03)_0%,transparent_50%)]" />
      
      <div className="container relative mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Everything You Need for{" "}
            <span className="text-trust">Safety</span> &{" "}
            <span className="text-emergency">Justice</span>
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            A comprehensive platform designed to protect your rights and ensure your safety 
            with cutting-edge technology and verified legal support.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group relative rounded-xl border border-border/50 bg-surface p-6 transition-all hover:border-border hover:bg-surface-elevated"
            >
              <div
                className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-${feature.color}/10`}
              >
                <feature.icon className={`h-6 w-6 text-${feature.color}`} />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
              
              {/* Hover glow effect */}
              <div className={`absolute inset-0 -z-10 rounded-xl bg-${feature.color}/5 opacity-0 blur-xl transition-opacity group-hover:opacity-100`} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
