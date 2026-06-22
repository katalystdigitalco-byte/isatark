import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Phone, CheckCircle, Loader2, RotateCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface OtpVerificationProps {
  phone: string;
  onVerified: () => void;
  disabled?: boolean;
}

const RESEND_COOLDOWN_SECONDS = 30;

export function OtpVerification({ phone, onVerified, disabled }: OtpVerificationProps) {
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = async (isResend = false) => {
    if (!phone || phone.length < 10) {
      toast({ title: "Invalid Phone", description: "Please enter a valid phone number first", variant: "destructive" });
      return;
    }

    if (cooldown > 0) {
      toast({ title: "Please wait", description: `You can request a new OTP in ${cooldown}s`, variant: "destructive" });
      return;
    }

    setIsSending(true);
    try {
      const { error } = await supabase.functions.invoke("send-otp", {
        body: { phone },
      });

      if (error) throw error;

      setOtpSent(true);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      toast({
        title: isResend ? "OTP Resent!" : "OTP Sent!",
        description: `Verification code sent to ${phone}. Please check your phone.`,
      });
    } catch (error) {
      console.error("Send OTP error:", error);
      toast({ title: "Failed to send OTP", description: "Please try again", variant: "destructive" });
    } finally {
      setIsSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.length !== 6) {
      toast({ title: "Invalid OTP", description: "Please enter the 6-digit code", variant: "destructive" });
      return;
    }

    setIsVerifying(true);
    try {
      const { data, error } = await supabase.functions.invoke("verify-otp", {
        body: { phone, otp: otpCode },
      });

      if (error) throw error;

      if (data?.success) {
        setIsVerified(true);
        toast({ title: "Phone Verified!", description: "Your phone number has been verified" });
        onVerified();
      } else {
        toast({ title: "Invalid OTP", description: data?.error || "Please try again", variant: "destructive" });
      }
    } catch (error) {
      console.error("Verify OTP error:", error);
      toast({ title: "Verification Failed", description: "Invalid or expired OTP", variant: "destructive" });
    } finally {
      setIsVerifying(false);
    }
  };

  if (isVerified) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/10 border border-secondary/20">
        <CheckCircle className="h-5 w-5 text-secondary" />
        <span className="text-sm font-medium text-secondary">Phone number verified</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {!otpSent ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => handleSendOtp(false)}
          disabled={disabled || isSending || !phone || phone.length < 10 || cooldown > 0}
          className="w-full border-border bg-accent hover:bg-accent/80"
        >
          {isSending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Sending OTP...
            </>
          ) : cooldown > 0 ? (
            <>
              <RotateCw className="h-4 w-4 mr-2" />
              Resend in {cooldown}s
            </>
          ) : (
            <>
              <Phone className="h-4 w-4 mr-2" />
              Send OTP to {phone || "phone"}
            </>
          )}
        </Button>
      ) : (
        <div className="space-y-2">
          <Label className="text-sm">Enter 6-digit OTP *</Label>
          <div className="flex gap-2">
            <Input
              placeholder="Enter OTP code"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="bg-card border-border tracking-widest text-center font-mono text-lg"
              maxLength={6}
            />
            <Button
              type="button"
              onClick={handleVerifyOtp}
              disabled={isVerifying || otpCode.length !== 6}
              className="bg-secondary hover:bg-secondary/90 text-secondary-foreground px-6"
            >
              {isVerifying ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify"}
            </Button>
          </div>
          <div className="flex items-center justify-between pt-1">
            <p className="text-xs text-muted-foreground">Didn't receive the code?</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => { setOtpCode(""); handleSendOtp(true); }}
              disabled={isSending || cooldown > 0}
              className="h-7 px-2 text-xs"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                  Sending...
                </>
              ) : cooldown > 0 ? (
                <>
                  <RotateCw className="h-3 w-3 mr-1" />
                  Resend in {cooldown}s
                </>
              ) : (
                <>
                  <RotateCw className="h-3 w-3 mr-1" />
                  Resend OTP
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
