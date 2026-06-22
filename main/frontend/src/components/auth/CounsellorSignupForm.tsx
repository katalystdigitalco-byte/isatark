import { useState } from "react";
import { User, Phone, Mail, Lock, Eye, EyeOff, Loader2, GraduationCap, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { OtpVerification } from "./OtpVerification";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const SPECIALIZATIONS = ["Clinical Psychology", "Counseling Psychology", "Trauma Counseling", "Child Psychology", "Family Therapy", "Addiction Counseling", "Grief Counseling", "Crisis Intervention", "PTSD Specialist", "Forensic Psychology"];

interface CounsellorSignupFormProps {
  onSuccess: () => void;
}

export function CounsellorSignupForm({ onSuccess }: CounsellorSignupFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "", phone: "", qualification: "", licenseNumber: "",
    experienceYears: "", specialization: "", location: "", bio: "",
  });

  const { signUp } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.qualification || !formData.licenseNumber || !formData.specialization || !formData.location) {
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
          await supabase.from("medical_counsellors").insert({
            user_id: userData.user.id,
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
        toast({ title: "Registration Submitted!", description: "Your profile is pending admin verification. Check your email." });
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
            <Input placeholder="Dr. Full Name" value={formData.fullName} onChange={(e) => updateField("fullName", e.target.value)} className="pl-10 bg-card border-border" />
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
          <Label className="text-sm">Qualification *</Label>
          <div className="relative">
            <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="M.Phil, Ph.D, etc." value={formData.qualification} onChange={(e) => updateField("qualification", e.target.value)} className="pl-10 bg-card border-border" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm">License Number *</Label>
          <div className="relative">
            <Award className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="RCI/MH/12345" value={formData.licenseNumber} onChange={(e) => updateField("licenseNumber", e.target.value)} className="pl-10 bg-card border-border" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm">Experience (Years)</Label>
          <Input type="number" placeholder="Years" value={formData.experienceYears} onChange={(e) => updateField("experienceYears", e.target.value)} className="bg-card border-border" />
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
        <Label className="text-sm">Location *</Label>
        <Input placeholder="City, State" value={formData.location} onChange={(e) => updateField("location", e.target.value)} className="bg-card border-border" />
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
            <Input type="email" placeholder="counsellor@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 bg-card border-border" />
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
        <p className="text-xs text-yellow-400">⚠️ Your registration will be reviewed by admin. Portal access will be granted after verification.</p>
      </div>

      <Button type="submit" disabled={isSubmitting || !phoneVerified} className="w-full h-11 bg-trust-blue hover:bg-trust-blue/90 text-white">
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
