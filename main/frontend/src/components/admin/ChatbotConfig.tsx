import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Bot, Edit, Settings } from "lucide-react";
import { toast } from "@/hooks/use-toast";

type ChatbotConfigItem = {
  id: string;
  key: string;
  value: Record<string, unknown>;
  description: string | null;
  updated_at: string;
};

const DEFAULT_CONFIGS = [
  { key: "welcome_message", description: "Initial greeting message shown to users" },
  { key: "system_prompt", description: "System prompt for the AI assistant" },
  { key: "quick_responses", description: "Predefined quick response options" },
  { key: "fallback_message", description: "Message when AI cannot understand the query" },
  { key: "legal_disclaimer", description: "Legal disclaimer shown in chat" },
];

export function ChatbotConfig() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<ChatbotConfigItem | null>(null);
  const [formData, setFormData] = useState({
    key: "",
    value: "",
    description: "",
  });

  const { data: configs = [], isLoading } = useQuery({
    queryKey: ["chatbot-config"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chatbot_config")
        .select("*")
        .order("key");
      if (error) throw error;
      return data as ChatbotConfigItem[];
    },
  });

  const saveConfig = useMutation({
    mutationFn: async (data: typeof formData & { id?: string }) => {
      let parsedValue: Record<string, unknown>;
      try {
        parsedValue = JSON.parse(data.value);
      } catch {
        parsedValue = { text: data.value };
      }

      const payload = {
        key: data.key,
        value: parsedValue as unknown as Record<string, never>,
        description: data.description || null,
        updated_by: user?.id,
      };

      if (data.id) {
        const { error } = await supabase.from("chatbot_config").update(payload as never).eq("id", data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("chatbot_config").insert(payload as never);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatbot-config"] });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: editingConfig ? "Configuration updated" : "Configuration added" });
    },
    onError: (error) => {
      toast({ title: "Error saving configuration", description: error.message, variant: "destructive" });
    },
  });

  const deleteConfig = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("chatbot_config").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatbot-config"] });
      toast({ title: "Configuration deleted" });
    },
  });

  const resetForm = () => {
    setFormData({ key: "", value: "", description: "" });
    setEditingConfig(null);
  };

  const handleEdit = (config: ChatbotConfigItem) => {
    setEditingConfig(config);
    setFormData({
      key: config.key,
      value: JSON.stringify(config.value, null, 2),
      description: config.description || "",
    });
    setIsDialogOpen(true);
  };

  const handleAddDefault = (defaultConfig: typeof DEFAULT_CONFIGS[number]) => {
    setFormData({
      key: defaultConfig.key,
      value: "",
      description: defaultConfig.description,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.key || !formData.value) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    saveConfig.mutate({ ...formData, id: editingConfig?.id });
  };

  const existingKeys = configs.map((c) => c.key);
  const missingDefaults = DEFAULT_CONFIGS.filter((d) => !existingKeys.includes(d.key));

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Bot className="h-5 w-5 text-secondary" />
          Chatbot Configuration
        </CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <Plus className="h-4 w-4 mr-1" />
              Add Config
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">{editingConfig ? "Edit Configuration" : "Add Configuration"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Key *</Label>
                <Input
                  value={formData.key}
                  onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                  placeholder="e.g., welcome_message"
                  className="bg-accent border-border font-mono"
                  disabled={!!editingConfig}
                />
              </div>
              <div className="space-y-2">
                <Label>Value * (JSON or text)</Label>
                <Textarea
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  placeholder='{"text": "Hello! How can I help you?"}'
                  className="bg-accent border-border font-mono text-sm"
                  rows={6}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-accent border-border"
                />
              </div>
              <Button type="submit" className="w-full bg-secondary text-secondary-foreground" disabled={saveConfig.isPending}>
                {saveConfig.isPending ? "Saving..." : editingConfig ? "Update Config" : "Add Config"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {/* Suggested defaults */}
        {missingDefaults.length > 0 && (
          <div className="mb-6 p-4 rounded-lg bg-accent/30 border border-border">
            <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Suggested Configurations
            </h4>
            <div className="flex flex-wrap gap-2">
              {missingDefaults.map((config) => (
                <Button
                  key={config.key}
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddDefault(config)}
                  className="text-xs"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  {config.key}
                </Button>
              ))}
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading configurations...</div>
        ) : configs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No configurations added yet</div>
        ) : (
          <div className="space-y-3">
            {configs.map((config) => (
              <div key={config.id} className="p-4 rounded-lg bg-accent/50 border border-border">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <code className="text-sm font-mono text-secondary">{config.key}</code>
                    </div>
                    {config.description && (
                      <p className="text-sm text-muted-foreground mb-2">{config.description}</p>
                    )}
                    <pre className="text-xs text-foreground bg-background/50 p-2 rounded overflow-x-auto">
                      {JSON.stringify(config.value, null, 2)}
                    </pre>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(config)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => deleteConfig.mutate(config.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
