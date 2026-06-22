import { motion } from "framer-motion";
import { Shield, LogOut, Home, LogIn, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function LoggedOut() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-md w-full text-center space-y-8"
      >
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="mx-auto w-24 h-24 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <Shield className="h-12 w-12 text-secondary" />
          </motion.div>
        </motion.div>

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="space-y-3"
        >
          <h1 className="text-3xl font-bold text-foreground">
            You've been logged out
          </h1>
          <p className="text-muted-foreground text-lg">
            Thank you for using iSatark. Your session has ended safely.
          </p>
        </motion.div>

        {/* Motivational Quote */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-accent/50 border border-border rounded-2xl p-6 space-y-2"
        >
          <Sparkles className="h-5 w-5 text-secondary mx-auto mb-2" />
          <p className="text-foreground font-medium italic">
            "Justice delayed is justice denied. Stay informed, stay empowered."
          </p>
          <p className="text-xs text-muted-foreground">— William E. Gladstone</p>
        </motion.div>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="space-y-3"
        >
          <Button
            onClick={() => navigate("/")}
            size="lg"
            className="w-full h-12 bg-secondary hover:bg-secondary/90 text-secondary-foreground text-base gap-2"
          >
            <Home className="h-5 w-5" />
            Go to Home
          </Button>
          <Button
            onClick={() => navigate("/auth")}
            variant="outline"
            size="lg"
            className="w-full h-12 border-border text-base gap-2"
          >
            <LogIn className="h-5 w-5" />
            Sign In Again
          </Button>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-xs text-muted-foreground"
        >
          Your data is secure. We never share your information.
        </motion.p>
      </motion.div>
    </div>
  );
}
