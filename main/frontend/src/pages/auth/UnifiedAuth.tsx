import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, User, Scale, Stethoscope, ShieldCheck, ArrowLeft, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useToast } from "@/hooks/use-toast";
import { LoginForm } from "@/components/auth/LoginForm";
import { UserSignupForm } from "@/components/auth/UserSignupForm";
import { LawyerSignupForm } from "@/components/auth/LawyerSignupForm";
import { CounsellorSignupForm } from "@/components/auth/CounsellorSignupForm";
import { PoliceSignupForm } from "@/components/auth/PoliceSignupForm";

type RoleTab = "user" | "lawyer" | "counsellor" | "police" | "admin";

const roleTabs: { key: RoleTab; label: string; icon: typeof User; color: string; bgColor: string }[] = [
  { key: "user", label: "User", icon: User, color: "text-primary", bgColor: "bg-primary" },
  { key: "lawyer", label: "Lawyer", icon: Scale, color: "text-secondary", bgColor: "bg-secondary" },
  { key: "counsellor", label: "Counsellor", icon: Stethoscope, color: "text-trust-blue", bgColor: "bg-trust-blue" },
  { key: "police", label: "Police", icon: BadgeCheck, color: "text-blue-400", bgColor: "bg-blue-700" },
  { key: "admin", label: "Admin", icon: ShieldCheck, color: "text-primary", bgColor: "bg-primary" },
];

const roleDescriptions: Record<RoleTab, { title: string; subtitle: string; loginTitle: string; signupTitle: string }> = {
  user: {
    title: "User Portal",
    subtitle: "Access emergency SOS, legal assistance, case tracking, and connect with verified professionals.",
    loginTitle: "Welcome back",
    signupTitle: "Create your account",
  },
  lawyer: {
    title: "Legal Practice Hub",
    subtitle: "Manage your cases, connect with clients, and grow your practice on India's trusted legal platform.",
    loginTitle: "Lawyer Login",
    signupTitle: "Register as Lawyer",
  },
  counsellor: {
    title: "Mental Health Support",
    subtitle: "Provide psychological support. Manage appointments, sessions, and client care securely.",
    loginTitle: "Counsellor Login",
    signupTitle: "Register as Counsellor",
  },
  admin: {
    title: "Control Center",
    subtitle: "Full administrative access to manage users, professionals, cases, and system configuration.",
    loginTitle: "Administrator Login",
    signupTitle: "",
  },
  police: {
    title: "Law Enforcement Portal",
    subtitle: "Access SOS alerts, manage FIRs, and coordinate emergency response operations.",
    loginTitle: "Police Login",
    signupTitle: "Register as Police Officer",
  },
};

export default function UnifiedAuth() {
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get("tab") as RoleTab) || "user";
  const [activeTab, setActiveTab] = useState<RoleTab>(initialTab);
  const [isLogin, setIsLogin] = useState(true);

  const { user, loading } = useAuth();
  const { isAdmin, isLawyer, isCounsellor, isPolice, isLoading: rolesLoading } = useUserRole();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Redirect logged-in users based on role
  useEffect(() => {
    if (!loading && !rolesLoading && user) {
      if (activeTab === "admin" && isAdmin) {
        navigate("/admin");
      } else if (activeTab === "lawyer" && isLawyer) {
        navigate("/lawyer");
      } else if (activeTab === "counsellor" && isCounsellor) {
        navigate("/counsellor");
      } else if (activeTab === "police" && isPolice) {
        navigate("/police");
      } else if (activeTab === "user") {
        navigate("/dashboard");
      }
    }
  }, [user, loading, rolesLoading, isAdmin, isLawyer, isCounsellor, isPolice, activeTab, navigate]);

  const handleLoginSuccess = (destination: string) => {
    // For lawyer/counsellor, check if they have the role
    if (activeTab === "admin") {
      // Admin check happens via useEffect
    } else if (activeTab === "lawyer") {
      if (!isLawyer) {
        toast({
          title: "Pending Verification",
          description: "Your lawyer profile is pending admin approval. Please wait for verification.",
          variant: "destructive",
        });
        return;
      }
    } else if (activeTab === "counsellor") {
      if (!isCounsellor) {
        toast({
          title: "Pending Verification",
          description: "Your counsellor profile is pending admin approval. Please wait for verification.",
          variant: "destructive",
        });
        return;
      }
    }
    navigate(destination);
  };

  const handleSignupSuccess = () => {
    setIsLogin(true);
  };

  const getDestination = (): string => {
    switch (activeTab) {
      case "admin": return "/admin";
      case "lawyer": return "/lawyer";
      case "counsellor": return "/counsellor";
      case "police": return "/police";
      default: return "/dashboard";
    }
  };

  const getAccentClass = (): string => {
    switch (activeTab) {
      case "lawyer": return "bg-secondary hover:bg-secondary/90 text-secondary-foreground";
      case "counsellor": return "bg-trust-blue hover:bg-trust-blue/90 text-white";
      case "police": return "bg-blue-700 hover:bg-blue-800 text-white";
      default: return "bg-primary hover:bg-primary/90 text-primary-foreground";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const desc = roleDescriptions[activeTab];
  const activeTabInfo = roleTabs.find((t) => t.key === activeTab)!;

  return (
    <div className="min-h-screen bg-background bg-mesh flex">
      {/* Left: Form Panel */}
      <div className="flex-1 flex items-start justify-center p-6 lg:p-8 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-xl py-6"
        >
          {/* Back button */}
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>

          {/* Logo */}
          <div className="flex items-center gap-2 mb-6">
            <Shield className="h-9 w-9 text-primary" />
            <span className="text-2xl font-bold">
              i<span className="text-primary">Satark</span>
            </span>
          </div>

          {/* Role Tabs */}
          <div className="flex gap-1 p-1 rounded-xl bg-accent/80 border border-border mb-6">
            {roleTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => { setActiveTab(tab.key); setIsLogin(true); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.key
                    ? `${tab.bgColor} text-white shadow-md`
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Title */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeTab}-${isLogin}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <h1 className="text-2xl font-bold mb-1">
                {isLogin ? desc.loginTitle : desc.signupTitle}
              </h1>
              <p className="text-muted-foreground mb-6 text-sm">
                {isLogin
                  ? activeTab === "admin"
                    ? "Secure access to the iSatark control center"
                    : "Sign in to access your dashboard"
                  : activeTab === "lawyer"
                  ? "Join our verified lawyer network"
                  : activeTab === "counsellor"
                  ? "Join our mental health support network"
                  : activeTab === "police"
                  ? "Register for police access"
                  : "Join iSatark for real-time safety alerts"}
              </p>

              {/* Form Content */}
              {isLogin ? (
                <LoginForm
                  onSuccess={handleLoginSuccess}
                  destination={getDestination()}
                  accentClass={getAccentClass()}
                />
              ) : activeTab === "user" ? (
                <UserSignupForm onSuccess={handleSignupSuccess} />
              ) : activeTab === "lawyer" ? (
                <LawyerSignupForm onSuccess={handleSignupSuccess} />
              ) : activeTab === "counsellor" ? (
                <CounsellorSignupForm onSuccess={handleSignupSuccess} />
              ) : activeTab === "police" ? (
                <PoliceSignupForm onSuccess={handleSignupSuccess} />
              ) : null}

              {/* Toggle login/signup */}
              {activeTab !== "admin" && (
                <p className="text-center mt-5 text-sm text-muted-foreground">
                  {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
                  <button
                    type="button"
                    onClick={() => setIsLogin(!isLogin)}
                    className={`hover:underline font-medium ${
                      activeTab === "lawyer" ? "text-secondary" :
                      activeTab === "counsellor" ? "text-trust-blue" :
                      "text-primary"
                    }`}
                  >
                    {isLogin ? "Sign up" : "Sign in"}
                  </button>
                </p>
              )}

              {activeTab === "admin" && (
                <p className="text-center mt-5 text-xs text-muted-foreground">
                  This is a restricted area. Unauthorized access is prohibited.
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Right: Visual Panel */}
      <div className="hidden lg:flex flex-1 bg-card items-center justify-center p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-secondary/6" />
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="relative z-10 text-center max-w-md"
          >
            <div className={`w-28 h-28 mx-auto mb-6 rounded-2xl ${activeTabInfo.bgColor}/15 flex items-center justify-center`}>
              <activeTabInfo.icon className={`h-14 w-14 ${activeTabInfo.color}`} />
            </div>
            <h2 className="text-xl font-bold mb-3">{desc.title}</h2>
            <p className="text-muted-foreground text-sm">{desc.subtitle}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
