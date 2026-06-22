import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Mail, Lock, ArrowLeft, Eye, EyeOff, Stethoscope, User, Phone, GraduationCap, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const SPECIALIZATIONS = ["Clinical Psychology", "Counseling Psychology", "Trauma Counseling", "Child Psychology", "Family Therapy", "Addiction Counseling", "Grief Counseling", "Crisis Intervention", "PTSD Specialist", "Forensic Psychology"];

export default function CounsellorAuth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    qualification: "",
    licenseNumber: "",
    experienceYears: "",
    specialization: "",
    location: "",
    bio: "",
  });

  const { signIn, signUp, user, loading } = useAuth();
  const { isCounsellor, isLoading: rolesLoading } = useUserRole();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !rolesLoading && user) {
      if (isCounsellor) {
        navigate("/counsellor");
      }
    }
  }, [user, loading, rolesLoading, isCounsellor, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          toast({ title: "Login Failed", description: error.message, variant: "destructive" });
        } else {
          navigate("/counsellor");
        }
      } else {
        if (!formData.fullName || !formData.phone || !formData.qualification || !formData.licenseNumber || !formData.specialization || !formData.location) {
          toast({ title: "Missing Fields", description: "Please fill all required fields", variant: "destructive" });
          setIsSubmitting(false);
          return;
        }

        const { error } = await signUp(email, password, formData.fullName);
        if (error) {
          toast({ title: "Sign Up Failed", description: error.message, variant: "destructive" });
        } else {
          const { data: userData } = await supabase.auth.getUser();
          if (userData?.user) {
            await supabase.from("profiles").update({ phone: formData.phone }).eq("user_id", userData.user.id);
            
            await supabase.from("medical_counsellors").insert({
              name: formData.fullName,
              phone: formData.phone,
              email: email,
              location: formData.location,
              specialization: formData.specialization,
              experience_years: formData.experienceYears ? parseInt(formData.experienceYears) : null,
              bio: formData.bio || null,
              verified: false,
            });
          }

          toast({
            title: "Registration Submitted!",
            description: "Your profile is pending verification. Check your email.",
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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-trust-blue" />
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

          <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg bg-trust-blue/10 border border-trust-blue/20">
            <Stethoscope className="h-5 w-5 text-trust-blue" />
            <span className="text-sm font-medium text-trust-blue">Counsellor Portal</span>
          </div>

          <h1 className="text-2xl font-bold mb-1">
            {isLogin ? "Counsellor Login" : "Register as Counsellor"}
          </h1>
          <p className="text-muted-foreground mb-6 text-sm">
            {isLogin ? "Access your counselling dashboard" : "Join our mental health support network"}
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
                        placeholder="Dr. Full Name"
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
                    <Label className="text-sm">Qualification *</Label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="M.Phil, Ph.D, etc."
                        value={formData.qualification}
                        onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                        className="pl-10 bg-card border-border"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">License Number *</Label>
                    <div className="relative">
                      <Award className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="RCI/MH/12345"
                        value={formData.licenseNumber}
                        onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                        className="pl-10 bg-card border-border"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-sm">Experience (Years)</Label>
                    <Input
                      type="number"
                      placeholder="Years"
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
                  <Label className="text-sm">Location *</Label>
                  <Input
                    placeholder="City, State"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="bg-card border-border"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-sm">Professional Bio</Label>
                  <Textarea
                    placeholder="Brief description of your practice..."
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
                  placeholder="counsellor@email.com"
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
              className="w-full bg-trust-blue hover:bg-trust-blue/90 text-white h-11"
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
              className="text-trust-blue hover:underline font-medium"
            >
              {isLogin ? "Register here" : "Sign in"}
            </button>
          </p>
        </motion.div>
      </div>

      <div className="hidden lg:flex flex-1 bg-card items-center justify-center p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-trust-blue/8 via-transparent to-secondary/6" />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="relative z-10 text-center max-w-md"
        >
          <div className="w-28 h-28 mx-auto mb-6 rounded-2xl bg-trust-blue/15 flex items-center justify-center">
            <Stethoscope className="h-14 w-14 text-trust-blue" />
          </div>
          <h2 className="text-xl font-bold mb-3">Mental Health Support</h2>
          <p className="text-muted-foreground text-sm">
            Provide vital psychological support to those in need. Manage appointments, sessions, and client care on our secure platform.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
