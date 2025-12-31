import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/layouts/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Award, CheckCircle, Clock, XCircle, UserPlus, Eye, Download, FileCheck } from "lucide-react";
import { toast } from "sonner";

const badgeTypes = [
  { value: "verified_expert", label: "Expert Vérifié" },
  { value: "n8n_certified", label: "Certifié n8n" },
  { value: "top_contributor", label: "Top Contributeur" },
  { value: "community_leader", label: "Leader Communauté" },
];

const statusConfig = {
  pending: { label: "En attente", icon: Clock, color: "bg-yellow-500/20 text-yellow-400" },
  approved: { label: "Approuvée", icon: CheckCircle, color: "bg-green-500/20 text-green-400" },
  rejected: { label: "Refusée", icon: XCircle, color: "bg-red-500/20 text-red-400" },
};

interface CertificationRequest {
  id: string;
  user_id: string;
  badge_type: string;
  status: string;
  justification: string | null;
  portfolio_url: string | null;
  experience_years: number | null;
  admin_notes: string | null;
  created_at: string;
  proof_url: string | null;
}

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  username: string | null;
  email: string | null;
}

interface Certification {
  id: string;
  user_id: string;
  badge_type: string;
  badge_name: string;
  is_active: boolean;
  issued_at: string;
}

export default function AdminCertifications() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [requests, setRequests] = useState<CertificationRequest[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [selectedRequest, setSelectedRequest] = useState<CertificationRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Manual badge assignment
  const [manualUserId, setManualUserId] = useState("");
  const [manualBadgeType, setManualBadgeType] = useState("");
  const [manualBadgeName, setManualBadgeName] = useState("");
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
      return;
    }
    if (user) {
      checkAdminRole();
    }
  }, [user, loading, navigate]);

  const checkAdminRole = async () => {
    const { data } = await supabase.rpc("has_role", {
      _user_id: user?.id,
      _role: "admin",
    });

    if (!data) {
      toast.error("Accès refusé - Droits administrateur requis");
      navigate("/dashboard");
      return;
    }
    setIsAdmin(true);
    fetchData();
  };

  const fetchData = async () => {
    // Fetch requests
    const { data: requestsData } = await supabase
      .from("certification_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (requestsData) {
      setRequests(requestsData);

      // Fetch profiles for these users
      const userIds = [...new Set(requestsData.map((r) => r.user_id))];
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("*")
          .in("user_id", userIds);

        if (profilesData) {
          const profilesMap: Record<string, Profile> = {};
          profilesData.forEach((p) => {
            profilesMap[p.user_id] = p;
          });
          setProfiles(profilesMap);
        }
      }
    }

    // Fetch all certifications
    const { data: certsData } = await supabase
      .from("certifications")
      .select("*")
      .order("issued_at", { ascending: false });

    if (certsData) {
      setCertifications(certsData);
    }

    // Fetch all profiles for manual assignment
    const { data: allProfilesData } = await supabase
      .from("profiles")
      .select("*")
      .order("full_name");

    if (allProfilesData) {
      setAllProfiles(allProfilesData);
    }
  };

  const handleApprove = async () => {
    if (!selectedRequest || !user) return;
    setIsProcessing(true);

    // Update request status
    const { error: updateError } = await supabase
      .from("certification_requests")
      .update({
        status: "approved",
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        admin_notes: adminNotes || null,
      })
      .eq("id", selectedRequest.id);

    if (updateError) {
      toast.error("Erreur lors de la mise à jour");
      setIsProcessing(false);
      return;
    }

    // Create certification
    const badgeInfo = badgeTypes.find((b) => b.value === selectedRequest.badge_type);
    const { error: certError } = await supabase.from("certifications").insert({
      user_id: selectedRequest.user_id,
      badge_type: selectedRequest.badge_type,
      badge_name: badgeInfo?.label || selectedRequest.badge_type,
      issued_by: user.id,
      is_active: true,
    });

    if (certError) {
      toast.error("Erreur lors de la création du badge");
    } else {
      toast.success("Demande approuvée et badge attribué !");
      setSelectedRequest(null);
      setAdminNotes("");
      fetchData();
    }
    setIsProcessing(false);
  };

  const handleReject = async () => {
    if (!selectedRequest || !user) return;
    setIsProcessing(true);

    const { error } = await supabase
      .from("certification_requests")
      .update({
        status: "rejected",
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        admin_notes: adminNotes || null,
      })
      .eq("id", selectedRequest.id);

    if (error) {
      toast.error("Erreur lors du rejet");
    } else {
      toast.success("Demande refusée");
      setSelectedRequest(null);
      setAdminNotes("");
      fetchData();
    }
    setIsProcessing(false);
  };

  const handleManualAssignment = async () => {
    if (!manualUserId || !manualBadgeType || !user) return;
    setIsProcessing(true);

    const badgeInfo = badgeTypes.find((b) => b.value === manualBadgeType);
    const { error } = await supabase.from("certifications").insert({
      user_id: manualUserId,
      badge_type: manualBadgeType,
      badge_name: manualBadgeName || badgeInfo?.label || manualBadgeType,
      issued_by: user.id,
      is_active: true,
    });

    if (error) {
      toast.error("Erreur lors de l'attribution");
    } else {
      toast.success("Badge attribué avec succès !");
      setManualUserId("");
      setManualBadgeType("");
      setManualBadgeName("");
      fetchData();
    }
    setIsProcessing(false);
  };

  const toggleCertificationStatus = async (certId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from("certifications")
      .update({ is_active: !currentStatus })
      .eq("id", certId);

    if (error) {
      toast.error("Erreur lors de la mise à jour");
    } else {
      toast.success(currentStatus ? "Badge désactivé" : "Badge activé");
      fetchData();
    }
  };

  if (loading || !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const pendingRequests = requests.filter((r) => r.status === "pending");

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Award className="h-8 w-8 text-primary" />
            Gestion des Certifications
          </h1>
          <p className="text-muted-foreground mt-2">
            Gérez les demandes et attribuez des badges aux experts
          </p>
        </div>

        <Tabs defaultValue="requests" className="space-y-6">
          <TabsList>
            <TabsTrigger value="requests" className="relative">
              Demandes
              {pendingRequests.length > 0 && (
                <Badge className="ml-2 bg-primary text-primary-foreground text-xs">
                  {pendingRequests.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="certifications">Certifications</TabsTrigger>
            <TabsTrigger value="assign">Attribution manuelle</TabsTrigger>
          </TabsList>

          {/* Requests Tab */}
          <TabsContent value="requests">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Demandes de certification</CardTitle>
                <CardDescription>Examinez et traitez les demandes en attente</CardDescription>
              </CardHeader>
              <CardContent>
                {requests.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">Aucune demande</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Utilisateur</TableHead>
                        <TableHead>Badge</TableHead>
                        <TableHead>Expérience</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {requests.map((request) => {
                        const profile = profiles[request.user_id];
                        const status = statusConfig[request.status as keyof typeof statusConfig];
                        const badgeInfo = badgeTypes.find((b) => b.value === request.badge_type);
                        const StatusIcon = status?.icon || Clock;

                        return (
                          <TableRow key={request.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">
                                  {profile?.full_name || "Utilisateur"}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  @{profile?.username || "—"}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>{badgeInfo?.label}</TableCell>
                            <TableCell>
                              {request.experience_years ? `${request.experience_years} ans` : "—"}
                            </TableCell>
                            <TableCell>
                              {new Date(request.created_at).toLocaleDateString("fr-FR")}
                            </TableCell>
                            <TableCell>
                              <Badge className={status?.color}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {status?.label}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedRequest(request);
                                      setAdminNotes(request.admin_notes || "");
                                    }}
                                  >
                                    <Eye className="h-4 w-4 mr-1" />
                                    Voir
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-lg">
                                  <DialogHeader>
                                    <DialogTitle>Détails de la demande</DialogTitle>
                                    <DialogDescription>
                                      Demande de {profile?.full_name || "l'utilisateur"}
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <Label className="text-muted-foreground">Badge demandé</Label>
                                      <p className="font-medium">{badgeInfo?.label}</p>
                                    </div>
                                    {request.portfolio_url && (
                                      <div>
                                        <Label className="text-muted-foreground">Portfolio</Label>
                                        <a
                                          href={request.portfolio_url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-primary hover:underline block"
                                        >
                                          {request.portfolio_url}
                                        </a>
                                      </div>
                                    )}
                                    <div>
                                      <Label className="text-muted-foreground">Justification</Label>
                                      <p className="text-sm">{request.justification || "Aucune"}</p>
                                    </div>
                                    {request.proof_url && (
                                      <div>
                                        <Label className="text-muted-foreground">Preuve jointe</Label>
                                        <div className="flex items-center gap-2 mt-1">
                                          <FileCheck className="h-4 w-4 text-green-500" />
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={async () => {
                                              const { data } = await supabase.storage
                                                .from('certification-proofs')
                                                .createSignedUrl(request.proof_url!, 3600);
                                              if (data?.signedUrl) {
                                                window.open(data.signedUrl, '_blank');
                                              } else {
                                                toast.error("Impossible de charger le fichier");
                                              }
                                            }}
                                          >
                                            <Download className="h-4 w-4 mr-1" />
                                            Télécharger la preuve
                                          </Button>
                                        </div>
                                      </div>
                                    )}
                                    {request.status === "pending" && (
                                      <>
                                        <div>
                                          <Label htmlFor="admin_notes">Notes admin</Label>
                                          <Textarea
                                            id="admin_notes"
                                            value={adminNotes}
                                            onChange={(e) => setAdminNotes(e.target.value)}
                                            placeholder="Notes visibles par l'utilisateur..."
                                            rows={3}
                                          />
                                        </div>
                                        <div className="flex gap-3">
                                          <Button
                                            onClick={handleApprove}
                                            disabled={isProcessing}
                                            className="flex-1"
                                          >
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            Approuver
                                          </Button>
                                          <Button
                                            variant="destructive"
                                            onClick={handleReject}
                                            disabled={isProcessing}
                                            className="flex-1"
                                          >
                                            <XCircle className="h-4 w-4 mr-2" />
                                            Refuser
                                          </Button>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Certifications Tab */}
          <TabsContent value="certifications">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Toutes les certifications</CardTitle>
                <CardDescription>Gérez les badges attribués</CardDescription>
              </CardHeader>
              <CardContent>
                {certifications.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">Aucune certification</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Badge</TableHead>
                        <TableHead>Nom</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {certifications.map((cert) => (
                        <TableRow key={cert.id}>
                          <TableCell>{cert.badge_type}</TableCell>
                          <TableCell>{cert.badge_name}</TableCell>
                          <TableCell>
                            {new Date(cert.issued_at).toLocaleDateString("fr-FR")}
                          </TableCell>
                          <TableCell>
                            <Badge className={cert.is_active ? "bg-green-500/20 text-green-400" : "bg-muted text-muted-foreground"}>
                              {cert.is_active ? "Actif" : "Inactif"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toggleCertificationStatus(cert.id, cert.is_active)}
                            >
                              {cert.is_active ? "Désactiver" : "Activer"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Manual Assignment Tab */}
          <TabsContent value="assign">
            <Card className="border-border/50 max-w-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Attribution manuelle
                </CardTitle>
                <CardDescription>Attribuer un badge directement à un utilisateur</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Utilisateur</Label>
                    <Select value={manualUserId} onValueChange={setManualUserId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un utilisateur" />
                      </SelectTrigger>
                      <SelectContent>
                        {allProfiles.map((profile) => (
                          <SelectItem key={profile.user_id} value={profile.user_id}>
                            {profile.full_name || profile.username || profile.email || "Utilisateur"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Type de badge</Label>
                    <Select value={manualBadgeType} onValueChange={setManualBadgeType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un badge" />
                      </SelectTrigger>
                      <SelectContent>
                        {badgeTypes.map((badge) => (
                          <SelectItem key={badge.value} value={badge.value}>
                            {badge.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Nom personnalisé (optionnel)</Label>
                    <Input
                      value={manualBadgeName}
                      onChange={(e) => setManualBadgeName(e.target.value)}
                      placeholder="Ex: Expert n8n Senior"
                    />
                  </div>

                  <Button
                    onClick={handleManualAssignment}
                    disabled={!manualUserId || !manualBadgeType || isProcessing}
                    className="w-full"
                  >
                    <Award className="h-4 w-4 mr-2" />
                    Attribuer le badge
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
