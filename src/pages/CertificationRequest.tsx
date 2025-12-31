import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Award, CheckCircle, Clock, XCircle, Send, Upload, FileCheck, X } from "lucide-react";
import { toast } from "sonner";

const badgeTypes = [
  { value: "verified_expert", label: "Expert Vérifié", description: "Validation de votre expertise en automatisation" },
  { value: "n8n_certified", label: "Certifié Autofolio", description: "Certification officielle Autofolio", requiresProof: true },
  { value: "top_contributor", label: "Top Contributeur", description: "Contributeur actif de la communauté" },
  { value: "community_leader", label: "Leader Communauté", description: "Leader reconnu de la communauté Autofolio" },
];

const statusConfig = {
  pending: { label: "En attente", icon: Clock, color: "bg-yellow-500/20 text-yellow-400" },
  approved: { label: "Approuvée", icon: CheckCircle, color: "bg-green-500/20 text-green-400" },
  rejected: { label: "Refusée", icon: XCircle, color: "bg-red-500/20 text-red-400" },
};

interface CertificationRequestType {
  id: string;
  badge_type: string;
  status: string;
  justification: string | null;
  created_at: string;
  admin_notes: string | null;
  proof_url: string | null;
}

export default function CertificationRequest() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<CertificationRequestType[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    badge_type: "",
    justification: "",
    portfolio_url: "",
    experience_years: "",
  });

  const selectedBadge = badgeTypes.find(b => b.value === formData.badge_type);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchRequests();
    }
  }, [user]);

  const fetchRequests = async () => {
    const { data, error } = await supabase
      .from("certification_requests")
      .select("*")
      .eq("user_id", user?.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setRequests(data);
    }
  };

  const uploadProof = async (): Promise<string | null> => {
    if (!proofFile || !user) return null;

    setIsUploading(true);
    const fileExt = proofFile.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage
      .from('certification-proofs')
      .upload(fileName, proofFile);

    setIsUploading(false);

    if (error) {
      toast.error("Erreur lors de l'upload du fichier");
      return null;
    }

    return fileName;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.badge_type) return;

    if (selectedBadge?.requiresProof && !proofFile) {
      toast.error("Une preuve est requise pour ce type de certification");
      return;
    }

    setIsSubmitting(true);

    let proofUrl: string | null = null;
    if (proofFile) {
      proofUrl = await uploadProof();
      if (selectedBadge?.requiresProof && !proofUrl) {
        setIsSubmitting(false);
        return;
      }
    }

    const { error } = await supabase.from("certification_requests").insert({
      user_id: user.id,
      badge_type: formData.badge_type,
      justification: formData.justification || null,
      portfolio_url: formData.portfolio_url || null,
      experience_years: formData.experience_years ? parseInt(formData.experience_years) : null,
      proof_url: proofUrl,
    });

    if (error) {
      toast.error("Erreur lors de l'envoi de la demande");
    } else {
      toast.success("Demande envoyée avec succès !");
      setFormData({ badge_type: "", justification: "", portfolio_url: "", experience_years: "" });
      setProofFile(null);
      fetchRequests();
    }
    setIsSubmitting(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error("Le fichier ne doit pas dépasser 10 Mo");
        return;
      }
      setProofFile(file);
    }
  };

  const removeFile = () => {
    setProofFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl py-8 px-4">
        <Button variant="ghost" onClick={() => navigate("/dashboard")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour au dashboard
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Award className="h-8 w-8 text-primary" />
            Demande de Certification
          </h1>
          <p className="text-muted-foreground mt-2">
            Obtenez un badge certifié pour valoriser votre expertise en automatisation
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Request Form */}
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle>Nouvelle demande</CardTitle>
              <CardDescription>
                Remplissez ce formulaire pour demander une certification
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="badge_type">Type de badge *</Label>
                  <Select
                    value={formData.badge_type}
                    onValueChange={(value) => setFormData({ ...formData, badge_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un badge" />
                    </SelectTrigger>
                    <SelectContent>
                      {badgeTypes.map((badge) => (
                        <SelectItem key={badge.value} value={badge.value}>
                          <div>
                            <div className="font-medium">{badge.label}</div>
                            <div className="text-xs text-muted-foreground">{badge.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experience_years">Années d'expérience en automatisation</Label>
                  <Input
                    id="experience_years"
                    type="number"
                    min="0"
                    max="20"
                    value={formData.experience_years}
                    onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                    placeholder="Ex: 3"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="portfolio_url">Lien vers votre portfolio</Label>
                  <Input
                    id="portfolio_url"
                    type="url"
                    value={formData.portfolio_url}
                    onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })}
                    placeholder="https://autofolion8n.netlify.app/portfolio/votre-username"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="justification">Justification *</Label>
                  <Textarea
                    id="justification"
                    value={formData.justification}
                    onChange={(e) => setFormData({ ...formData, justification: e.target.value })}
                    placeholder="Décrivez votre expérience, vos réalisations et pourquoi vous méritez cette certification..."
                    rows={4}
                  />
                </div>

                {/* ProofU */}
                <div className="space-y-2">
                  <Label htmlFor="proof">
                    Preuve de certification {selectedBadge?.requiresProof && <span className="text-destructive">*</span>}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Joignez votre certificat, capture d'écran ou document justificatif (PDF, PNG, JPG - max 10 Mo)
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    id="proof"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {proofFile ? (
                    <div className="flex items-center gap-2 p-3 rounded-lg border border-border bg-muted/50">
                      <FileCheck className="h-5 w-5 text-green-500" />
                      <span className="flex-1 text-sm truncate">{proofFile.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={removeFile}
                        className="h-8 w-8 p-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Joindre un fichier
                    </Button>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || isUploading || !formData.badge_type || !formData.justification || (selectedBadge?.requiresProof && !proofFile)}
                >
                  <Send className="mr-2 h-4 w-4" />
                  {isUploading ? "Upload en cours..." : isSubmitting ? "Envoi en cours..." : "Envoyer la demande"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* PreviousR */}
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle>Mes demandes</CardTitle>
              <CardDescription>Historique de vos demandes de certification</CardDescription>
            </CardHeader>
            <CardContent>
              {requests.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  Aucune demande pour le moment
                </p>
              ) : (
                <div className="space-y-4">
                  {requests.map((request) => {
                    const status = statusConfig[request.status as keyof typeof statusConfig];
                    const badgeInfo = badgeTypes.find((b) => b.value === request.badge_type);
                    const StatusIcon = status?.icon || Clock;

                    return (
                      <div
                        key={request.id}
                        className="p-4 rounded-lg border border-border/50 bg-background/50 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{badgeInfo?.label || request.badge_type}</span>
                          <Badge className={status?.color}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {status?.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {new Date(request.created_at).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                        {request.admin_notes && (
                          <p className="text-sm text-muted-foreground border-t border-border/50 pt-2 mt-2">
                            <span className="font-medium">Note admin:</span> {request.admin_notes}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
