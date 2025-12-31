import { useState, useEffect } from "react";
import AdminLayout from "@/layouts/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Eye, EyeOff, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

interface Workflow {
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    is_public: boolean;
    created_at: string;
    full_name: string | null;
    username: string | null;
}

interface CaseStudy {
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    created_at: string;
    full_name: string | null;
    username: string | null;
}

export default function AdminContent() {
    const [workflows, setWorkflows] = useState<Workflow[]>([]);
    const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedContent, setSelectedContent] = useState<any>(null);

    useEffect(() => {
        fetchContent();
    }, []);

    const fetchContent = async () => {
        setLoading(true);

        const { data: workflowsData } = await supabase
            .from("workflows")
            .select(`
        *,
        profiles!inner(full_name, username)
      `)
            .order("created_at", { ascending: false });

        if (workflowsData) {
            const enrichedWorkflows: Workflow[] = workflowsData.map((w: any) => ({
                ...w,
                full_name: w.profiles?.full_name,
                username: w.profiles?.username,
            }));
            setWorkflows(enrichedWorkflows);
        }

        //case studies with user info
        const { data: caseStudiesData } = await supabase
            .from("case_studies")
            .select(`
        *,
        profiles!inner(full_name, username)
      `)
            .order("created_at", { ascending: false });

        if (caseStudiesData) {
            const enrichedCaseStudies: CaseStudy[] = caseStudiesData.map((cs: any) => ({
                ...cs,
                full_name: cs.profiles?.full_name,
                username: cs.profiles?.username,
            }));
            setCaseStudies(enrichedCaseStudies);
        }

        setLoading(false);
    };

    const toggleWorkflowVisibility = async (workflowId: string, currentVisibility: boolean) => {
        const { error } = await supabase
            .from("workflows")
            .update({ is_public: !currentVisibility })
            .eq("id", workflowId);

        if (error) {
            toast.error("Erreur lors de la mise à jour");
        } else {
            toast.success(currentVisibility ? "Workflow masqué" : "Workflow affiché");
            fetchContent();
        }
    };

    const deleteWorkflow = async (workflowId: string) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer ce workflow ? Cette action est irréversible.")) {
            return;
        }

        const { error } = await supabase.from("workflows").delete().eq("id", workflowId);

        if (error) {
            toast.error("Erreur lors de la suppression");
        } else {
            toast.success("Workflow supprimé");
            fetchContent();
        }
    };

    const deleteCaseStudy = async (caseStudyId: string) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer ce case study ? Cette action est irréversible.")) {
            return;
        }

        const { error } = await supabase.from("case_studies").delete().eq("id", caseStudyId);

        if (error) {
            toast.error("Erreur lors de la suppression");
        } else {
            toast.success("Case study supprimé");
            fetchContent();
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                        <FileText className="h-8 w-8 text-primary" />
                        Modération de Contenu
                    </h1>
                    <p className="text-muted-foreground mt-2">Gérez les workflows et case studies de la plateforme</p>
                </div>

                <Tabs defaultValue="workflows" className="space-y-6">
                    <TabsList>
                        <TabsTrigger value="workflows">
                            Workflows ({workflows.length})
                        </TabsTrigger>
                        <TabsTrigger value="case-studies">
                            Case Studies ({caseStudies.length})
                        </TabsTrigger>
                    </TabsList>

                    {/* Workflows Tab */}
                    <TabsContent value="workflows">
                        <Card>
                            <CardHeader>
                                <CardTitle>Workflows</CardTitle>
                                <CardDescription>Liste de tous les workflows de la plateforme</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {loading ? (
                                    <div className="flex justify-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                    </div>
                                ) : workflows.length === 0 ? (
                                    <p className="text-center text-muted-foreground py-8">Aucun workflow trouvé</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Titre</TableHead>
                                                    <TableHead>Créateur</TableHead>
                                                    <TableHead>Visibilité</TableHead>
                                                    <TableHead>Date</TableHead>
                                                    <TableHead>Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {workflows.map((workflow) => (
                                                    <TableRow key={workflow.id}>
                                                        <TableCell>
                                                            <div className="font-medium">{workflow.title}</div>
                                                            {workflow.description && (
                                                                <div className="text-xs text-muted-foreground line-clamp-1">
                                                                    {workflow.description}
                                                                </div>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div>
                                                                <div className="font-medium">{workflow.full_name || "Utilisateur"}</div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    @{workflow.username || "—"}
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            {workflow.is_public ? (
                                                                <Badge className="bg-green-500/20 text-green-400">Public</Badge>
                                                            ) : (
                                                                <Badge variant="outline">Privé</Badge>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {new Date(workflow.created_at).toLocaleDateString("fr-FR")}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <Dialog>
                                                                    <DialogTrigger asChild>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => setSelectedContent(workflow)}
                                                                        >
                                                                            <Eye className="h-4 w-4" />
                                                                        </Button>
                                                                    </DialogTrigger>
                                                                    <DialogContent className="max-w-2xl">
                                                                        <DialogHeader>
                                                                            <DialogTitle>{selectedContent?.title}</DialogTitle>
                                                                            <DialogDescription>
                                                                                Par {selectedContent?.full_name || "Utilisateur"}
                                                                            </DialogDescription>
                                                                        </DialogHeader>
                                                                        <div className="space-y-4">
                                                                            <div>
                                                                                <p className="text-sm text-muted-foreground">Description</p>
                                                                                <p className="text-sm">{selectedContent?.description || "Aucune description"}</p>
                                                                            </div>
                                                                            {selectedContent?.username && (
                                                                                <Link
                                                                                    to={`/portfolio/${selectedContent.username}`}
                                                                                    target="_blank"
                                                                                    className="flex items-center gap-2 text-sm text-primary hover:underline"
                                                                                >
                                                                                    <ExternalLink className="h-4 w-4" />
                                                                                    Voir le portfolio du créateur
                                                                                </Link>
                                                                            )}
                                                                        </div>
                                                                    </DialogContent>
                                                                </Dialog>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => toggleWorkflowVisibility(workflow.id, workflow.is_public)}
                                                                >
                                                                    {workflow.is_public ? (
                                                                        <EyeOff className="h-4 w-4" />
                                                                    ) : (
                                                                        <Eye className="h-4 w-4" />
                                                                    )}
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => deleteWorkflow(workflow.id)}
                                                                    className="text-destructive hover:text-destructive"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Case Studies Tab */}
                    <TabsContent value="case-studies">
                        <Card>
                            <CardHeader>
                                <CardTitle>Case Studies</CardTitle>
                                <CardDescription>Liste de tous les case studies de la plateforme</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {loading ? (
                                    <div className="flex justify-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                    </div>
                                ) : caseStudies.length === 0 ? (
                                    <p className="text-center text-muted-foreground py-8">Aucun case study trouvé</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Titre</TableHead>
                                                    <TableHead>Créateur</TableHead>
                                                    <TableHead>Date</TableHead>
                                                    <TableHead>Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {caseStudies.map((caseStudy) => (
                                                    <TableRow key={caseStudy.id}>
                                                        <TableCell>
                                                            <div className="font-medium">{caseStudy.title}</div>
                                                            {caseStudy.description && (
                                                                <div className="text-xs text-muted-foreground line-clamp-1">
                                                                    {caseStudy.description}
                                                                </div>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div>
                                                                <div className="font-medium">{caseStudy.full_name || "Utilisateur"}</div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    @{caseStudy.username || "—"}
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            {new Date(caseStudy.created_at).toLocaleDateString("fr-FR")}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <Dialog>
                                                                    <DialogTrigger asChild>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => setSelectedContent(caseStudy)}
                                                                        >
                                                                            <Eye className="h-4 w-4" />
                                                                        </Button>
                                                                    </DialogTrigger>
                                                                    <DialogContent className="max-w-2xl">
                                                                        <DialogHeader>
                                                                            <DialogTitle>{selectedContent?.title}</DialogTitle>
                                                                            <DialogDescription>
                                                                                Par {selectedContent?.full_name || "Utilisateur"}
                                                                            </DialogDescription>
                                                                        </DialogHeader>
                                                                        <div className="space-y-4">
                                                                            <div>
                                                                                <p className="text-sm text-muted-foreground">Description</p>
                                                                                <p className="text-sm">{selectedContent?.description || "Aucune description"}</p>
                                                                            </div>
                                                                            {selectedContent?.username && (
                                                                                <Link
                                                                                    to={`/portfolio/${selectedContent.username}`}
                                                                                    target="_blank"
                                                                                    className="flex items-center gap-2 text-sm text-primary hover:underline"
                                                                                >
                                                                                    <ExternalLink className="h-4 w-4" />
                                                                                    Voir le portfolio du créateur
                                                                                </Link>
                                                                            )}
                                                                        </div>
                                                                    </DialogContent>
                                                                </Dialog>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => deleteCaseStudy(caseStudy.id)}
                                                                    className="text-destructive hover:text-destructive"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AdminLayout>
    );
}
