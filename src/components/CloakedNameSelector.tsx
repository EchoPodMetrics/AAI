import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, Eye, EyeOff, RefreshCw } from "lucide-react";

export function CloakedNameSelector() {
  const [cloakedName, setCloakedName] = useState("");
  const [currentName, setCurrentName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const suggestedNames = [
    "Moonlight", "Phoenix", "Sage", "Ocean", "Nova", "Storm", 
    "Ember", "River", "Aurora", "Zen", "Mystic", "Echo",
    "Luna", "Atlas", "Iris", "Orion", "Jade", "Kai"
  ];

  useEffect(() => {
    fetchCurrentName();
  }, []);

  const fetchCurrentName = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('cloaked_name')
        .eq('user_id', userData.user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      const name = data?.cloaked_name || "";
      setCurrentName(name);
      setCloakedName(name);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const saveCloakedName = async () => {
    if (!cloakedName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a cloaked name",
        variant: "destructive"
      });
      return;
    }

    if (cloakedName.length < 2 || cloakedName.length > 20) {
      toast({
        title: "Invalid Length",
        description: "Name must be 2-20 characters",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from('profiles')
        .update({ cloaked_name: cloakedName.trim() })
        .eq('user_id', userData.user.id);

      if (error) throw error;

      setCurrentName(cloakedName.trim());
      toast({
        title: "Cloaked Name Updated",
        description: "Your anonymous identity has been saved",
      });
    } catch (error: any) {
      toast({
        title: "Save Failed",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const selectSuggestedName = (name: string) => {
    setCloakedName(name);
  };

  const generateRandomName = () => {
    const random = suggestedNames[Math.floor(Math.random() * suggestedNames.length)];
    setCloakedName(random);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Eye className="h-5 w-5 text-primary" />
          Choose Your Anonymous Name
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          This name represents you until you decide to reveal your real identity
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {currentName && (
          <div className="text-center p-4 bg-primary/10 rounded-lg">
            <p className="text-sm text-muted-foreground">Current cloaked identity:</p>
            <Badge variant="outline" className="text-lg px-3 py-1 mt-1">
              {currentName}
            </Badge>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="cloaked-name">Your Cloaked Name</Label>
          <div className="flex gap-2">
            <Input
              id="cloaked-name"
              value={cloakedName}
              onChange={(e) => setCloakedName(e.target.value)}
              placeholder="Enter your anonymous name..."
              maxLength={20}
              className="flex-1"
            />
            <Button 
              variant="outline" 
              size="icon"
              onClick={generateRandomName}
              title="Generate random name"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {cloakedName.length}/20 characters
          </p>
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-medium">Quick Suggestions</Label>
          <div className="grid grid-cols-3 gap-2">
            {suggestedNames.slice(0, 12).map((name) => (
              <Button
                key={name}
                variant="outline"
                size="sm"
                onClick={() => selectSuggestedName(name)}
                className="text-xs"
              >
                {name}
              </Button>
            ))}
          </div>
        </div>

        <div className="bg-muted/50 p-3 rounded-lg">
          <div className="flex items-start gap-2">
            <EyeOff className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
            <div className="text-xs text-muted-foreground">
              <p className="font-medium mb-1">Privacy Protection:</p>
              <p>Your real name stays hidden until you both commit to meeting in person.</p>
            </div>
          </div>
        </div>

        <Button 
          onClick={saveCloakedName}
          disabled={saving || !cloakedName.trim() || cloakedName === currentName}
          className="w-full"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Saving...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              {currentName ? 'Update' : 'Set'} Cloaked Name
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}