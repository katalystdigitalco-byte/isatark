import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface PoliceSignupFormProps {
  onSuccess: () => void;
}

export function PoliceSignupForm({ onSuccess }: PoliceSignupFormProps) {
  const [step, setStep] = useState<"account" | "details">("account");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [badgeNumber, setBadgeNumber] = useState("");
  const [designation, setDesignation] = useState("");
  const [stationName, setStationName] = useState("");
  const [area, setArea] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const { toast } = useToast();

  const handleAccountStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !fullName) {
      toast({ title: "Error", description: "Please fill all account fields", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Error", description: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    setStep("details");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!badgeNumber || !designation || !stationName || !area || !district || !state || !phone) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const { error } = await signUp(email, password, fullName);
      if (error) throw error;

      // Get the user after signup
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error: reqError } = await supabase.from("police_signup_requests").insert({
          user_id: user.id,
          full_name: fullName,
          badge_number: badgeNumber,
          designation,
          station_name: stationName,
          area,
          district,
          state,
          phone,
        });
        if (reqError) throw reqError;
      }

      toast({
        title: "Registration Submitted",
        description: "Your police account request has been sent for admin approval. You'll be notified once verified.",
      });
      onSuccess();
    } catch (error: any) {
      toast({ title: "Signup failed", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (step === "account") {
    return (
      <form onSubmit={handleAccountStep} className="space-y-4">
        <div className="space-y-2">
          <Label>Full Name *</Label>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Enter your full name" required />
        </div>
        <div className="space-y-2">
          <Label>Email *</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" required />
        </div>
        <div className="space-y-2">
          <Label>Password *</Label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" required />
        </div>
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800">
          Next: Station Details
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Badge Number *</Label>
          <Input value={badgeNumber} onChange={(e) => setBadgeNumber(e.target.value)} placeholder="e.g. DL-1234" required />
        </div>
        <div className="space-y-2">
          <Label>Designation *</Label>
          <Input value={designation} onChange={(e) => setDesignation(e.target.value)} placeholder="e.g. Sub Inspector" required />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Police Station Name *</Label>
        <Input value={stationName} onChange={(e) => setStationName(e.target.value)} placeholder="e.g. Saket PS" required />
      </div>
      <div className="space-y-2">
        <Label>Area / Locality *</Label>
        <Input value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Saket" required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>District *</Label>
          <Input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="e.g. South Delhi" required />
        </div>
        <div className="space-y-2">
          <Label>State *</Label>
          <Input value={state} onChange={(e) => setState(e.target.value)} placeholder="e.g. Delhi" required />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Phone Number *</Label>
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXX XXXXX" required />
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => setStep("account")} className="flex-1">
          Back
        </Button>
        <Button type="submit" disabled={loading} className="flex-1 bg-blue-700 hover:bg-blue-800">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit for Approval
        </Button>
      </div>
      <p className="text-xs text-muted-foreground text-center">
        Your registration will be reviewed by an administrator before access is granted.
      </p>
    </form>
  );
}
