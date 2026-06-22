import { motion } from "framer-motion";
import { ArrowRight, MapPin, Calendar, FileText, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardPreview() {
  return (
    <section id="dashboard" className="relative py-24">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/30 to-transparent" />
      
      <div className="container relative mx-auto px-4">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Dashboard Mock */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="order-2 lg:order-1"
          >
            <div className="relative">
              {/* Glow */}
              <div className="absolute -inset-8 rounded-3xl bg-gradient-to-r from-trust/10 to-trust-blue/10 blur-3xl" />
              
              {/* Dashboard Card */}
              <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-surface shadow-lg">
                {/* Header */}
                <div className="border-b border-border/50 bg-accent/50 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Legal Dashboard</span>
                    <div className="flex gap-2">
                      <div className="h-2 w-2 rounded-full bg-trust" />
                      <span className="text-xs text-muted-foreground">Live</span>
                    </div>
                  </div>
                </div>
                
                {/* Content */}
                <div className="p-6">
                  {/* Stats Row */}
                  <div className="mb-6 grid grid-cols-2 gap-4">
                    <div className="rounded-lg border border-border/50 bg-background/50 p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-trust/20">
                          <FileText className="h-5 w-5 text-trust" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">24</p>
                          <p className="text-xs text-muted-foreground">Active Cases</p>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg border border-border/50 bg-background/50 p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-trust-blue/20">
                          <Users className="h-5 w-5 text-trust-blue" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">342</p>
                          <p className="text-xs text-muted-foreground">Lawyers</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Recent Cases */}
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-muted-foreground">Recent Cases</p>
                    {[
                      { id: "CNR-2024-0847", status: "In Progress", date: "Feb 15" },
                      { id: "CNR-2024-0632", status: "Hearing", date: "Feb 12" },
                      { id: "CNR-2024-0421", status: "Resolved", date: "Feb 08" },
                    ].map((c, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg border border-border/50 bg-background/50 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">{c.id}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`rounded-full px-2 py-0.5 text-xs ${
                            c.status === "Resolved" ? "bg-trust/20 text-trust" :
                            c.status === "Hearing" ? "bg-emergency/20 text-emergency" :
                            "bg-trust-blue/20 text-trust-blue"
                          }`}>
                            {c.status}
                          </span>
                          <span className="text-xs text-muted-foreground">{c.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="order-1 lg:order-2"
          >
            <h2 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
              Your Complete{" "}
              <span className="text-trust">Legal Command Center</span>
            </h2>
            <p className="mb-8 text-lg text-muted-foreground">
              Track court cases, find district-wise lawyers, and access legal help 
              in one place. Our dashboard gives you real-time visibility into your 
              legal matters with intuitive case management.
            </p>
            
            <ul className="mb-8 space-y-4">
              {[
                { icon: MapPin, text: "District-wise lawyer directory" },
                { icon: Calendar, text: "Court hearing notifications" },
                { icon: FileText, text: "Case document management" },
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-trust/10">
                    <item.icon className="h-4 w-4 text-trust" />
                  </div>
                  <span className="text-muted-foreground">{item.text}</span>
                </li>
              ))}
            </ul>
            
            <Button className="group gap-2 bg-trust text-secondary-foreground hover:bg-trust/90">
              Explore Dashboard
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
