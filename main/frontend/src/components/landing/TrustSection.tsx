import { motion } from "framer-motion";
import { Shield, Lock, Eye, Heart } from "lucide-react";

const trustBadges = [
  { icon: Shield, text: "Secure" },
  { icon: Lock, text: "Private" },
  { icon: Eye, text: "Transparent" },
  { icon: Heart, text: "Community-driven" },
];

export function TrustSection() {
  return (
    <section id="about" className="relative py-24">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emergency/5 to-transparent" />
      
      <div className="container relative mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Built for <span className="text-trust">Citizens</span>. 
            Not for Profit.
          </h2>
          <p className="mx-auto mb-12 max-w-2xl text-muted-foreground">
            iSatark is a civic initiative designed to empower citizens with safety 
            and legal tools. We believe everyone deserves access to justice and protection.
          </p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            {trustBadges.map((badge, index) => (
              <motion.div
                key={badge.text}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
                className="flex items-center gap-2 rounded-full border border-border/50 bg-surface px-6 py-3"
              >
                <badge.icon className="h-5 w-5 text-trust" />
                <span className="font-medium">{badge.text}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
