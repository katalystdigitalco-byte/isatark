import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Mail, Lock, ArrowLeft, Eye, EyeOff, Scale, User, Phone, MapPin, Briefcase, FileText, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const STATES = ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Gujarat", "Rajasthan", "Uttar Pradesh", "West Bengal", "Kerala", "Andhra Pradesh"];
const SPECIALIZATIONS = ["Criminal", "Civil", "Family", "Corporate", "Property", "Labor", "Tax", "Cyber", "Constitutional", "Consumer", "Human Rights", "Environmental"];

export default function LawyerAuth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    enrollmentNumber: "",
    barCouncilId: "",
    state: "",
    district: "",
    experienceYears: "",
    specialization: "",
    bio: "",
  });

  const { signIn, signUp, user, loading } = useAuth();
  const { isLawyer, isLoading: rolesLoading } = useUserRole();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !rolesLoading && user) {
      if (isLawyer) {
        navigate("/lawyer");
      }
    }
  }, [user, loading, rolesLoading, isLawyer, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          toast({ title: "Login Failed", description: error.message, variant: "destructive" });
        } else {
          navigate("/lawyer");
        }
      } else {
        if (!formData.fullName || !formData.phone || !formData.enrollmentNumber || !formData.barCouncilId || !formData.state || !formData.specialization) {
          toast({ title: "Missing Fields", description: "Please fill all required fields", variant: "destructive" });
          setIsSubmitting(false);
          return;
        }

        const { error } = await signUp(email, password, formData.fullName);
        if (error) {
          toast({ title: "Sign Up Failed", description: error.message, variant: "destructive" });
        } else {
          // Get the user after signup
          const { data: userData } = await supabase.auth.getUser();
          if (userData?.user) {
            await supabase.from("profiles").update({ phone: formData.phone }).eq("user_id", userData.user.id);
            
            await supabase.from("lawyers").insert({
              user_id: userData.user.id,
              name: formData.fullName,
              phone: formData.phone,
              email: email,
              location: `${formData.district}, ${formData.state}`,
              specialization: formData.specialization,
              experience_years: formData.experienceYears ? parseInt(formData.experienceYears) : null,
              bio: formData.bio || null,
              verified: false,
            });
          }

          toast({
            title: "Registration Submitted!",
            description: "Your profile is pending admin verification. Check your email to verify your account.",
          });
          setIsLogin(true);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-mesh flex">
      <div className="flex-1 flex items-center justify-center p-6 lg:p-8 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-lg py-8"
        >
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-6 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>

          <div className="flex items-center gap-2 mb-6">
            <Shield className="h-9 w-9 text-primary" />
            <span className="text-2xl font-bold">
              i<span className="text-primary">Satark</span>
            </span>
          </div>

          <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg bg-secondary/10 border border-secondary/20">
            <Scale className="h-5 w-5 text-secondary" />
            <span className="text-sm font-medium text-secondary">Lawyer Portal</span>
          </div>

          <h1 className="text-2xl font-bold mb-1">
            {isLogin ? "Lawyer Login" : "Register as Lawyer"}
          </h1>
          <p className="text-muted-foreground mb-6 text-sm">
            {isLogin ? "Access your legal practice dashboard" : "Join our verified lawyer network"}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-sm">Full Name *</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Adv. Full Name"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="pl-10 bg-card border-border"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">Phone *</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="+91 XXXXX XXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="pl-10 bg-card border-border"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-sm">Enrollment Number *</Label>
                    <Input
                      placeholder="e.g., MAH/12345/2020"
                      value={formData.enrollmentNumber}
                      onChange={(e) => setFormData({ ...formData, enrollmentNumber: e.target.value })}
                      className="bg-card border-border"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">Bar Council ID *</Label>
                    <Input
                      placeholder="Bar Council ID"
                      value={formData.barCouncilId}
                      onChange={(e) => setFormData({ ...formData, barCouncilId: e.target.value })}
                      className="bg-card border-border"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-sm">State *</Label>
                    <select
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full h-10 px-3 rounded-md bg-card border border-border text-foreground text-sm"
                    >
                      <option value="">Select State</option>
                      {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">District</Label>
                    <Input
                      placeholder="District"
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="bg-card border-border"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-sm">Experience (Years)</Label>
                    <Input
                      type="number"
                      placeholder="Years of practice"
                      value={formData.experienceYears}
                      onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
                      className="bg-card border-border"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">Specialization *</Label>
                    <select
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      className="w-full h-10 px-3 rounded-md bg-card border border-border text-foreground text-sm"
                    >
                      <option value="">Select...</option>
                      {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-sm">Professional Bio</Label>
                  <Textarea
                    placeholder="Brief description of your practice and expertise..."
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="bg-card border-border"
                    rows={3}
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <Label className="text-sm">Email *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="lawyer@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-card border-border"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">Password *</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 bg-card border-border"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground h-11"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                  {isLogin ? "Signing in..." : "Submitting..."}
                </div>
              ) : isLogin ? "Sign In" : "Submit Registration"}
            </Button>
          </form>

          <p className="text-center mt-5 text-sm text-muted-foreground">
            {isLogin ? "New to iSatark?" : "Already registered?"}{" "}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-secondary hover:underline font-medium"
            >
              {isLogin ? "Register here" : "Sign in"}
            </button>
          </p>
        </motion.div>
      </div>

      <div className="hidden lg:flex flex-1 bg-card items-center justify-center p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/8 via-transparent to-primary/6" />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="relative z-10 text-center max-w-md"
        >
          <div className="w-28 h-28 mx-auto mb-6 rounded-2xl bg-secondary/15 flex items-center justify-center">
            <Scale className="h-14 w-14 text-secondary" />
          </div>
          <h2 className="text-xl font-bold mb-3">Legal Practice Hub</h2>
          <p className="text-muted-foreground text-sm">
            Manage your cases, connect with clients, schedule appointments, and grow your practice on India's trusted legal platform.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
