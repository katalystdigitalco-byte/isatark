import { useState } from "react";
import { User, Phone, Mail, Lock, Eye, EyeOff, Loader2, MapPin, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { OtpVerification } from "./OtpVerification";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const STATES = ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Gujarat", "Rajasthan", "Uttar Pradesh", "West Bengal", "Kerala", "Andhra Pradesh", "Madhya Pradesh", "Bihar", "Punjab", "Haryana", "Telangana"];
const SPECIALIZATIONS = ["Criminal", "Civil", "Family", "Corporate", "Property", "Labor", "Tax", "Cyber", "Constitutional", "Consumer", "Human Rights", "Environmental"];

interface LawyerSignupFormProps {
  onSuccess: () => void;
}

export function LawyerSignupForm({ onSuccess }: LawyerSignupFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "", phone: "", enrollmentNumber: "", barCouncilId: "",
    state: "", district: "", experienceYears: "", specialization: "", bio: "",
  });

  const { signUp } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.enrollmentNumber || !formData.barCouncilId || !formData.state || !formData.specialization) {
      toast({ title: "Missing Fields", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    if (!phoneVerified) {
      toast({ title: "Phone Not Verified", description: "Please verify your phone number with OTP", variant: "destructive" });
      return;
    }

    if (!email || !password || password.length < 6) {
      toast({ title: "Invalid Credentials", description: "Please enter valid email and password (min 6 chars)", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signUp(email, password, formData.fullName);
      if (error) {
        toast({ title: "Sign Up Failed", description: error.message, variant: "destructive" });
      } else {
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) {
          await supabase.from("profiles").update({ phone: formData.phone }).eq("user_id", userData.user.id);
          await supabase.from("lawyers").insert({
            user_id: userData.user.id,
            name: formData.fullName,
            phone: formData.phone,
            email: email,
            location: `${formData.district ? formData.district + ", " : ""}${formData.state}`,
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
        onSuccess();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (field: string, value: string) => setFormData((prev) => ({ ...prev, [field]: value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm">Full Name *</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Adv. Full Name" value={formData.fullName} onChange={(e) => updateField("fullName", e.target.value)} className="pl-10 bg-card border-border" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm">Phone *</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="+91 XXXXX XXXXX" value={formData.phone} onChange={(e) => updateField("phone", e.target.value)} className="pl-10 bg-card border-border" />
          </div>
        </div>
      </div>

      <OtpVerification phone={formData.phone} onVerified={() => setPhoneVerified(true)} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm">Enrollment Number *</Label>
          <Input placeholder="e.g., MAH/12345/2020" value={formData.enrollmentNumber} onChange={(e) => updateField("enrollmentNumber", e.target.value)} className="bg-card border-border" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm">Bar Council ID *</Label>
          <Input placeholder="Bar Council ID" value={formData.barCouncilId} onChange={(e) => updateField("barCouncilId", e.target.value)} className="bg-card border-border" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm">State *</Label>
          <select value={formData.state} onChange={(e) => updateField("state", e.target.value)} className="w-full h-10 px-3 rounded-md bg-card border border-border text-foreground text-sm">
            <option value="">Select State</option>
            {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm">District</Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="District" value={formData.district} onChange={(e) => updateField("district", e.target.value)} className="pl-10 bg-card border-border" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm">Experience (Years)</Label>
          <div className="relative">
            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input type="number" placeholder="Years" value={formData.experienceYears} onChange={(e) => updateField("experienceYears", e.target.value)} className="pl-10 bg-card border-border" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm">Specialization *</Label>
          <select value={formData.specialization} onChange={(e) => updateField("specialization", e.target.value)} className="w-full h-10 px-3 rounded-md bg-card border border-border text-foreground text-sm">
            <option value="">Select...</option>
            {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm">Professional Bio</Label>
        <Textarea placeholder="Brief description of your practice..." value={formData.bio} onChange={(e) => updateField("bio", e.target.value)} className="bg-card border-border" rows={2} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm">Email *</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input type="email" placeholder="lawyer@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 bg-card border-border" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm">Password *</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input type={showPassword ? "text" : "password"} placeholder="Min 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 pr-10 bg-card border-border" />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
        <p className="text-xs text-yellow-400">⚠️ Your registration will be reviewed by admin. You'll get portal access once approved.</p>
      </div>

      <Button type="submit" disabled={isSubmitting || !phoneVerified} className="w-full h-11 bg-secondary hover:bg-secondary/90 text-secondary-foreground">
        {isSubmitting ? (
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Registration...
          </div>
        ) : (
          "Submit Registration"
        )}
      </Button>
    </form>
  );
}
