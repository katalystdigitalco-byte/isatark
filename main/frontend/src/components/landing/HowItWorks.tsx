import { motion } from "framer-motion";
import { AlertTriangle, Radio, BarChart3 } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: AlertTriangle,
    title: "Press SOS or Report",
    description: "Tap the emergency button or file a report. Your location and details are captured instantly.",
    color: "emergency",
  },
  {
    number: "02",
    icon: Radio,
    title: "System Connects Help",
    description: "Our system immediately alerts police, legal aid, and emergency contacts based on your situation.",
    color: "trust",
  },
  {
    number: "03",
    icon: BarChart3,
    title: "Track via Dashboard",
    description: "Monitor response progress, case updates, and get real-time notifications through your dashboard.",
    color: "trust-blue",
  },
];

export function HowItWorks() {
  return (
    <section className="relative py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            How <span className="text-emergency">iSatark</span> Works
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Three simple steps to safety and justice. Our streamlined process ensures 
            help reaches you when you need it most.
          </p>
        </motion.div>

        <div className="relative">
          {/* Connection Line */}
          <div className="absolute left-1/2 top-1/2 hidden h-0.5 w-2/3 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-emergency via-trust to-trust-blue lg:block" />
          
          <div className="grid gap-8 lg:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="relative"
              >
                <div className="relative rounded-xl border border-border/50 bg-surface p-8 text-center">
                  {/* Step Number */}
                  <div className={`absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-${step.color} px-4 py-1 text-sm font-bold text-primary-foreground`}>
                    Step {step.number}
                  </div>
                  
                  {/* Icon */}
                  <div className={`mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-${step.color}/10`}>
                    <step.icon className={`h-8 w-8 text-${step.color}`} />
                  </div>
                  
                  <h3 className="mb-3 text-xl font-semibold">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
