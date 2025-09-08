import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import AIVerificationProcessor from "@/components/AIVerificationProcessor";
import OnboardingConcierge from "@/components/OnboardingConcierge";

const BUCKET = "verification-documents";

type VerificationType = "passport" | "drivers_license" | "police_clearance" | "medical_std_test" | "criminal_history" | "national_id";

type VerificationRow = {
  id: string;
  user_id: string;
  verification_type: VerificationType;
  status: "pending" | "approved" | "rejected" | "expired";
  document_path: string | null;
  reviewer_notes: string | null;
  created_at: string;
  verified_at: string | null;
};

const VERIFICATION_ITEMS: { key: VerificationType; label: string; description: string; accept: string; required: boolean; category: string }[] = [
  { key: "drivers_license", label: "Driver's License / National ID", description: "Government-issued photo identification (MANDATORY - Choose this OR passport)", accept: ".jpg,.jpeg,.png,.pdf", required: true, category: "mandatory" },
  { key: "passport", label: "Passport", description: "International travel document (MANDATORY - Alternative to driver's license)", accept: ".jpg,.jpeg,.png,.pdf", required: true, category: "mandatory" },
  { key: "police_clearance", label: "Police Clearance Certificate", description: "Criminal background check certificate for enhanced safety verification", accept: ".pdf,.jpg,.jpeg,.png", required: false, category: "safety" },
  { key: "criminal_history", label: "Criminal History Check", description: "Comprehensive criminal background screening for maximum safety assurance", accept: ".pdf,.jpg,.jpeg,.png", required: false, category: "safety" },
  { key: "medical_std_test", label: "STD Medical Certificate", description: "Recent medical screening results (within 6 months) for health verification", accept: ".pdf,.jpg,.jpeg,.png", required: false, category: "health" },
];

function useSEO() {
  useEffect(() => {
    const title = "AmorifyAI | User Verification - ID & Documents";
    const description = "Verify your identity and documents securely: passport, driver's license, income, employment, and career.";
    document.title = title;

    const metaDesc = document.querySelector('meta[name="description"]') || document.createElement("meta");
    metaDesc.setAttribute("name", "description");
    metaDesc.setAttribute("content", description);
    document.head.appendChild(metaDesc);

    const canonical = document.querySelector('link[rel="canonical"]') || document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", `${window.location.origin}/verification`);
    document.head.appendChild(canonical);
  }, []);
}

export default function VerificationPage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<VerificationRow[]>([]);
  const [uploading, setUploading] = useState<Record<VerificationType, boolean>>({
    passport: false,
    drivers_license: false,
    police_clearance: false,
    medical_std_test: false,
    criminal_history: false,
    national_id: false,
  });
  const [signedUrls, setSignedUrls] = useState<Record<VerificationType, string | null>>({
    passport: null,
    drivers_license: null,
    police_clearance: null,
    medical_std_test: null,
    criminal_history: null,
    national_id: null,
  });

  useSEO();

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((_evt, session) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      if (!uid) {
        toast({ title: "Sign in required", description: "Please sign in to manage verifications." });
        navigate("/login");
      } else {
        fetchVerifications(uid);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user?.id ?? null;
      setUserId(uid);
      if (!uid) {
        toast({ title: "Sign in required", description: "Please sign in to manage verifications." });
        navigate("/login");
      } else {
        fetchVerifications(uid);
      }
    });

    return () => listener.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mapByType = useMemo(() => {
    const m: Partial<Record<VerificationType, VerificationRow>> = {};
    rows.forEach((r) => (m[r.verification_type] = r));
    return m;
  }, [rows]);

  async function fetchVerifications(uid: string) {
    setLoading(true);
    const { data, error } = await supabase
      .from("user_verifications")
      .select("id,user_id,verification_type,status,document_path,reviewer_notes,created_at,verified_at")
      .eq("user_id", uid);
    if (error) {
      toast({ title: "Failed to load", description: error.message });
    } else {
      setRows((data as VerificationRow[]) || []);
      // Refresh signed URLs for any existing documents
      const entries = await Promise.all(
        VERIFICATION_ITEMS.map(async (item) => {
          const row = data?.find((r) => r.verification_type === item.key);
          if (row?.document_path) {
            const { data: signed, error: sErr } = await supabase
              .storage
              .from(BUCKET)
              .createSignedUrl(row.document_path, 60 * 10); // 10 minutes
            if (!sErr && signed?.signedUrl) return [item.key, signed.signedUrl] as const;
          }
          return [item.key, null] as const;
        })
      );
      const map: Record<VerificationType, string | null> = {
        passport: null,
        drivers_license: null,
        police_clearance: null,
        medical_std_test: null,
        criminal_history: null,
        national_id: null,
      };
      entries.forEach(([k, v]) => (map[k] = v));
      setSignedUrls(map);
    }
    setLoading(false);
  }

  async function handleUpload(type: VerificationType, file: File) {
    if (!userId) return;

    if (file.size > 15 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max size is 15MB." });
      return;
    }

    setUploading((u) => ({ ...u, [type]: true }));
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "dat";
      const path = `${userId}/${type}.${ext}`;

      const { error: upErr } = await supabase
        .storage
        .from(BUCKET)
        .upload(path, file, { upsert: true, cacheControl: "3600" });

      if (upErr) throw upErr;

      const { error: dbErr } = await supabase
        .from("user_verifications")
        .upsert(
          {
            user_id: userId,
            verification_type: type as any,
            status: "pending" as any,
            document_path: path,
          },
          { onConflict: "user_id,verification_type" }
        );
      if (dbErr) throw dbErr;

      toast({ title: `${type.replace("_", " ")}: submitted`, description: "We will review your document shortly." });

      // Refresh data + signed url
      await fetchVerifications(userId);
    } catch (e: any) {
      toast({ title: "Upload failed", description: e?.message ?? "Something went wrong" });
    } finally {
      setUploading((u) => ({ ...u, [type]: false }));
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />
      <OnboardingConcierge userId={userId} />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold">Identity Verification Required</h1>
          <div className="space-y-4">
            <p className="text-muted-foreground max-w-2xl">
              <strong>AmorifyAI requires ALL users to verify their identity.</strong> This is what makes us different from every other dating platform - 
              verified, genuine connections with real people looking for meaningful relationships.
            </p>
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg max-w-2xl">
              <p className="text-sm font-medium text-red-700">
                🔒 <strong>Privacy First:</strong> No photos are shared until both people decide to meet in person. 
                Your verification details are private - only your shield level (1-5 stars) is shown to matches.
              </p>
            </div>
            <div className="bg-primary/10 p-4 rounded-lg max-w-2xl">
              <p className="text-sm font-medium text-primary">
                ⭐ <strong>Shield System:</strong> Complete additional verifications to earn up to 5 shields. 
                Higher shield levels attract more serious matches and unlock premium features.
              </p>
            </div>
          </div>
        </header>

        {/* Mandatory Verifications Section */}
        <section className="space-y-6">
          <div className="border-l-4 border-red-500 pl-4">
            <h2 className="text-2xl font-bold text-red-600">MANDATORY: Choose One ID Verification</h2>
            <p className="text-muted-foreground">
              You must complete ONE of these verifications to access AmorifyAI. Both are equally valid for age verification.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {VERIFICATION_ITEMS.filter(item => item.category === 'mandatory').map((item) => {
              const row = mapByType[item.key];
              const status = row?.status ?? "pending";
              const viewUrl = signedUrls[item.key];

              return (
                <Card key={item.key} className="p-6 border-red-200 bg-red-50/30">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        {item.label}
                        <Badge variant="destructive" className="text-xs">MANDATORY</Badge>
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                    </div>
                    <Badge variant={status === "approved" ? "default" : status === "rejected" ? "destructive" : "secondary"}>
                      {row ? status : "required"}
                    </Badge>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor={`file-${item.key}`}>Upload file</Label>
                      <Input
                        id={`file-${item.key}`}
                        type="file"
                        accept={item.accept}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUpload(item.key, f);
                        }}
                        disabled={!userId || uploading[item.key]}
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <Button
                        onClick={() => {
                          const input = document.getElementById(`file-${item.key}`) as HTMLInputElement | null;
                          input?.click();
                        }}
                        disabled={!userId || uploading[item.key]}
                        variant={row?.status === "approved" ? "outline" : "default"}
                        className="font-medium"
                      >
                        {uploading[item.key] ? "Uploading..." : row ? "Replace document" : "Upload Required ID"}
                      </Button>

                      {viewUrl && (
                        <a
                          href={viewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary underline"
                        >
                          View current file
                        </a>
                      )}
                    </div>

                    {row?.reviewer_notes && (
                      <p className="text-sm text-muted-foreground">Reviewer notes: {row.reviewer_notes}</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Optional Verifications Section */}
        <section className="space-y-6">
          <div className="border-l-4 border-primary pl-4">
            <h2 className="text-2xl font-bold text-primary">Optional: Enhanced Security Verifications</h2>
            <p className="text-muted-foreground">
              These additional verifications increase your shield level and attractiveness to potential matches. 
              Your verification details remain private - only your shield rating is shown.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {VERIFICATION_ITEMS.filter(item => item.category !== 'mandatory').map((item) => {
              const row = mapByType[item.key];
              const status = row?.status ?? "pending";
              const viewUrl = signedUrls[item.key];

              return (
                <Card key={item.key} className="p-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-base font-semibold flex items-center gap-2">
                        {item.label}
                        <Badge variant="outline" className="text-xs">+1 Shield</Badge>
                      </h3>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    
                    <Badge variant={status === "approved" ? "default" : status === "rejected" ? "destructive" : "secondary"} className="text-xs">
                      {row ? status : "not uploaded"}
                    </Badge>

                    <div className="space-y-2">
                      <Input
                        id={`file-${item.key}`}
                        type="file"
                        accept={item.accept}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUpload(item.key, f);
                        }}
                        disabled={!userId || uploading[item.key]}
                        className="text-xs"
                      />
                      
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            const input = document.getElementById(`file-${item.key}`) as HTMLInputElement | null;
                            input?.click();
                          }}
                          disabled={!userId || uploading[item.key]}
                          variant={row?.status === "approved" ? "outline" : "secondary"}
                          className="text-xs"
                        >
                          {uploading[item.key] ? "Uploading..." : row ? "Update" : "Upload"}
                        </Button>

                        {viewUrl && (
                          <a
                            href={viewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary underline"
                          >
                            View
                          </a>
                        )}
                      </div>

                      {row?.reviewer_notes && (
                        <p className="text-xs text-muted-foreground">Notes: {row.reviewer_notes}</p>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* AI Verification Processor */}
        {rows.length > 0 && userId && (
          <section className="space-y-6">
            <AIVerificationProcessor 
              userId={userId}
              verifications={rows}
              onVerificationUpdate={() => fetchVerifications(userId)}
            />
          </section>
        )}

        <aside className="mt-8 p-4 rounded-md border bg-card">
          <h3 className="font-semibold">Privacy & Security</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Documents are private and stored securely. Only you and authorized reviewers can access them.
          </p>
        </aside>
      </main>
    </div>
  );
}
