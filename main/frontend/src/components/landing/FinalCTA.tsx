import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowRight, Scale, Stethoscope, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useSosAlert } from "@/hooks/useSosAlert";

export function FinalCTA() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { triggerSos, isSending } = useSosAlert();

  const handleEmergencySOS = async () => {
    await triggerSos(user?.id);
  };

  return (
    <section className="relative py-24">
      <div className="absolute inset-0 bg-mesh" />
      
      <div className="container relative mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl border border-border/50 bg-card p-8 md:p-16 text-center"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
          
          <div className="relative">
            <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/15">
              <Shield className="h-10 w-10 text-primary" />
            </div>

            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to Take Control of <span className="text-primary">Your Safety</span>?
            </h2>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              Join thousands of citizens who trust iSatark for emergency assistance and legal support.
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                onClick={handleEmergencySOS}
                disabled={isSending}
                className="h-14 gap-3 bg-primary px-10 text-lg font-semibold hover:bg-primary/90 glow-emergency"
              >
                <AlertTriangle className="h-5 w-5" />
                {isSending ? "Sending SOS..." : "Emergency SOS"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate(user ? "/dashboard" : "/auth/user")}
                className="h-14 gap-2 border-border/50 bg-transparent px-10 text-lg hover:bg-accent"
              >
                {user ? "Go to Dashboard" : "Get Started Free"}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>

            {!user && (
              <div className="mt-12 pt-8 border-t border-border/50">
                <p className="text-sm text-muted-foreground mb-4">Register as a professional</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button variant="ghost" onClick={() => navigate("/auth/lawyer")} className="text-secondary hover:text-secondary hover:bg-secondary/10">
                    <Scale className="h-4 w-4 mr-2" />
                    Lawyer Registration
                  </Button>
                  <Button variant="ghost" onClick={() => navigate("/auth/counsellor")} className="text-trust-blue hover:text-trust-blue hover:bg-trust-blue/10">
                    <Stethoscope className="h-4 w-4 mr-2" />
                    Counsellor Registration
                  </Button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
