import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowRight, Smartphone, Shield, Scale, Users, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useSosAlert } from "@/hooks/useSosAlert";

export function Hero() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { triggerSos, isSending } = useSosAlert();

  const handleEmergencySOS = async () => {
    await triggerSos(user?.id);
  };

  const handleGetStarted = () => {
    if (user) {
      navigate("/dashboard");
    } else {
      navigate("/auth/user");
    }
  };

  return (
    <section id="home" className="relative min-h-screen overflow-hidden pt-16">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-mesh" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
      
      <div className="container relative mx-auto flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 py-20 lg:flex-row lg:gap-16">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex-1 text-center lg:text-left"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card px-4 py-2 text-sm text-muted-foreground"
          >
            <Shield className="h-4 w-4 text-secondary" />
            <span>India's Trusted Civic-Tech Platform</span>
          </motion.div>

          <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Your Safety.{" "}
            <span className="text-primary">Your Rights.</span>
            <br />
            <span className="text-secondary">Instantly.</span>
          </h1>

          <p className="mb-8 max-w-xl text-lg text-muted-foreground lg:text-xl">
            Real-time emergency alerts and legal assistance at your fingertips. 
            One platform for SOS alerts, case tracking, and verified legal support.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
            <Button
              size="lg"
              onClick={handleEmergencySOS}
              disabled={isSending}
              className="group h-14 gap-3 bg-primary px-8 text-lg font-semibold hover:bg-primary/90 glow-emergency"
            >
              <AlertTriangle className="h-5 w-5" />
              {isSending ? "Sending SOS..." : "Emergency SOS"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={handleGetStarted}
              className="h-14 gap-2 border-border/50 bg-transparent px-8 text-lg hover:bg-accent"
            >
              {user ? "Go to Dashboard" : "Get Started"}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>

          {/* Trust Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 flex flex-wrap items-center justify-center gap-6 lg:justify-start"
          >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4 text-secondary" />
              <span>10,000+ Users</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Scale className="h-4 w-4 text-secondary" />
              <span>500+ Verified Lawyers</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Stethoscope className="h-4 w-4 text-trust-blue" />
              <span>100+ Counsellors</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Content - Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="mt-12 flex-1 lg:mt-0"
        >
          <div className="relative">
            {/* Glow Effect */}
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-primary/15 via-transparent to-secondary/15 blur-3xl" />
            
            {/* Dashboard Card */}
            <div className="relative rounded-2xl border border-border/50 bg-card p-6 shadow-lg">
              {/* Top Bar */}
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-primary" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500" />
                  <div className="h-3 w-3 rounded-full bg-secondary" />
                </div>
                <span className="text-xs text-muted-foreground">iSatark Dashboard</span>
              </div>

              {/* Mock Stats */}
              <div className="mb-6 grid grid-cols-3 gap-4">
                <div className="rounded-lg bg-accent p-4 text-center">
                  <p className="text-2xl font-bold text-primary">12</p>
                  <p className="text-xs text-muted-foreground">Active Alerts</p>
                </div>
                <div className="rounded-lg bg-accent p-4 text-center">
                  <p className="text-2xl font-bold text-secondary">48</p>
                  <p className="text-xs text-muted-foreground">Cases Tracked</p>
                </div>
                <div className="rounded-lg bg-accent p-4 text-center">
                  <p className="text-2xl font-bold text-trust-blue">156</p>
                  <p className="text-xs text-muted-foreground">Lawyers Online</p>
                </div>
              </div>

              {/* Mock Feature Icons */}
              <div className="flex items-center justify-around rounded-lg border border-border/50 bg-background/50 p-4">
                <div className="flex flex-col items-center gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15">
                    <AlertTriangle className="h-6 w-6 text-primary" />
                  </div>
                  <span className="text-xs text-muted-foreground">SOS</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary/15">
                    <Smartphone className="h-6 w-6 text-secondary" />
                  </div>
                  <span className="text-xs text-muted-foreground">Track</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-trust-blue/15">
                    <Scale className="h-6 w-6 text-trust-blue" />
                  </div>
                  <span className="text-xs text-muted-foreground">Legal</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
