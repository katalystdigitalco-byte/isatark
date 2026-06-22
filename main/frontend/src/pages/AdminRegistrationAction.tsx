import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

type Action = "approve" | "reject";

function getBackendBaseUrl() {
  return (import.meta.env.VITE_BACKEND_BASE_URL as string | undefined) || "http://localhost:3001";
}

export default function AdminRegistrationAction() {
  const { action } = useParams<{ action: Action }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const token = searchParams.get("token");

  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">("idle");
  const [message, setMessage] = useState<string>("");

 const backendUrl = useMemo(() => 
  (getBackendBaseUrl() || "").replace(/\/$/, ""), 
[]);

  useEffect(() => {
    if (!action || !["approve", "reject"].includes(action)) {
      setStatus("error");
      setMessage("Invalid action.");
      return;
    }
    if (!token) {
      setStatus("error");
      setMessage("Missing token.");
      return;
    }

    const run = async () => {
      setStatus("working");
      try {
        const res = await fetch(`${backendUrl}/admin/registration/${action}?token=${encodeURIComponent(token)}`);
        const text = await res.text();
        if (!res.ok) throw new Error(text || "Request failed");
        setStatus("done");
        setMessage(text || (action === "approve" ? "Approved" : "Rejected"));
        toast({ title: "Success", description: text || "Done" });
      } catch (e) {
        setStatus("error");
        setMessage(e instanceof Error ? e.message : "Failed");
        toast({ title: "Failed", description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
      }
    };

    run();
  }, [action, token, backendUrl, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <Card className="w-full max-w-lg p-6 space-y-4">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Registration {action}</h1>
          <p className="text-sm text-muted-foreground">
            This page is used to approve/reject lawyer & counsellor registrations from WhatsApp alerts.
          </p>
        </div>

        <div className="text-sm">
          <span className="font-medium">Status:</span> {status}
        </div>
        {message ? <pre className="text-xs whitespace-pre-wrap rounded-md bg-muted p-3">{message}</pre> : null}

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/admin")}>
            Go to Admin Dashboard
          </Button>
        </div>
      </Card>
    </div>
  );
}

