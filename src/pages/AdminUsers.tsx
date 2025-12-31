import { useState, useEffect } from "react";
import AdminLayout from "@/layouts/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Search, Eye, Ban, Trash2, ExternalLink, LayoutDashboard, Crown, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

interface UserProfile {
    user_id: string;
    full_name: string | null;
    username: string | null;
    email: string | null;
    avatar_url: string | null;
    created_at: string;
    is_suspended: boolean;
    plan: string | null;
    subscription_status: string | null;
    workflow_count: number;
    case_study_count: number;
    profile_views: number;
    contact_clicks: number;
}

export default function AdminUsers() {
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [planFilter, setPlanFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        filterUsers();
    }, [users, searchQuery, planFilter, statusFilter]);

    const fetchUsers = async () => {
        setLoading(true);

        const { data: profiles } = await supabase
            .from("profiles")
            .select(`
        user_id,
        full_name,
        username,
        email,
        avatar_url,
        created_at,
        is_suspended,
        profile_views,
        contact_clicks
      `)
            .order("created_at", { ascending: false });

        if (!profiles) {
            setLoading(false);
            return;
        }


        const { data: subscriptions } = await supabase
            .from("subscriptions")
            .select("user_id, plan, status");


        const { data: workflowCounts } = await supabase
            .from("workflows")
            .select("user_id")
            .eq("is_public", true);


        const { data: caseStudyCounts } = await supabase
            .from("case_studies")
            .select("user_id");

        const enrichedUsers: UserProfile[] = profiles.map((profile) => {
            const subscription = subscriptions?.find((s) => s.user_id === profile.user_id);
            const workflowCount = workflowCounts?.filter((w) => w.user_id === profile.user_id).length || 0;
            const caseStudyCount = caseStudyCounts?.filter((cs) => cs.user_id === profile.user_id).length || 0;

            return {
                ...profile,
                plan: subscription?.plan || null,
                subscription_status: subscription?.status || null,
                workflow_count: workflowCount,
                case_study_count: caseStudyCount,
            };
        });

        setUsers(enrichedUsers);
        setLoading(false);
    };

    const filterUsers = () => {
        let filtered = [...users];

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (user) =>
                    user.full_name?.toLowerCase().includes(query) ||
                    user.username?.toLowerCase().includes(query) ||
                    user.email?.toLowerCase().includes(query)
            );
        }

        // Plan
        if (planFilter !== "all") {
            if (planFilter === "pro") {
                filtered = filtered.filter((user) => user.plan && user.plan.includes("pro"));
            } else if (planFilter === "free") {
                filtered = filtered.filter((user) => !user.plan || !user.plan.includes("pro"));
            }
        }

        if (statusFilter !== "all") {
            if (statusFilter === "active") {
                filtered = filtered.filter((user) => !user.is_suspended);
            } else if (statusFilter === "suspended") {
                filtered = filtered.filter((user) => user.is_suspended);
            }
        }

        setFilteredUsers(filtered);
    };

    const toggleSuspension = async (userId: string, currentStatus: boolean) => {
        const { error } = await supabase
            .from("profiles")
            .update({ is_suspended: !currentStatus })
            .eq("user_id", userId);

        if (error) {
            toast.error("Erreur lors de la mise à jour");
        } else {
            toast.success(currentStatus ? "Utilisateur réactivé" : "Utilisateur suspendu");
            fetchUsers();
        }
    };

    const deleteUser = async (userId: string) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.")) {
            return;
        }

        const { error } = await supabase.auth.admin.deleteUser(userId);

        if (error) {
            toast.error("Erreur lors de la suppression");
        } else {
            toast.success("Utilisateur supprimé");
            fetchUsers();
        }
    };

    const isPro = (user: UserProfile) => user.plan && user.plan.includes("pro");

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                        <Users className="h-8 w-8 text-primary" />
                        Gestion des Utilisateurs
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        {filteredUsers.length} utilisateur{filteredUsers.length > 1 ? "s" : ""} trouvé{filteredUsers.length > 1 ? "s" : ""}
                    </p>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Filtres</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Rechercher par nom, email, username..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <Select value={planFilter} onValueChange={setPlanFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Plan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tous les plans</SelectItem>
                                    <SelectItem value="pro">Pro uniquement</SelectItem>
                                    <SelectItem value="free">Free uniquement</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Statut" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tous les statuts</SelectItem>
                                    <SelectItem value="active">Actifs</SelectItem>
                                    <SelectItem value="suspended">Suspendus</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* UsersTa*/}
                <Card>
                    <CardHeader>
                        <CardTitle>Utilisateurs</CardTitle>
                        <CardDescription>Liste complète des utilisateurs de la plateforme</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex justify-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            </div>
                        ) : filteredUsers.length === 0 ? (
                            <p className="text-center text-muted-foreground py-8">Aucun utilisateur trouvé</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Utilisateur</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Plan</TableHead>
                                            <TableHead>Workflows</TableHead>
                                            <TableHead>Vues</TableHead>
                                            <TableHead>Statut</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredUsers.map((user) => (
                                            <TableRow key={user.user_id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="w-8 h-8">
                                                            <AvatarImage src={user.avatar_url || undefined} />
                                                            <AvatarFallback>{user.full_name?.charAt(0) || "U"}</AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <div className="font-medium flex items-center gap-2">
                                                                {user.full_name || "Utilisateur"}
                                                                {isPro(user) && <Crown className="h-3 w-3 text-amber-500" />}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                @{user.username || "—"}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-sm">{user.email || "—"}</TableCell>
                                                <TableCell>
                                                    {isPro(user) ? (
                                                        <Badge className="bg-amber-500/20 text-amber-400">Pro</Badge>
                                                    ) : (
                                                        <Badge variant="outline">Free</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell>{user.workflow_count}</TableCell>
                                                <TableCell>{user.profile_views || 0}</TableCell>
                                                <TableCell>
                                                    {user.is_suspended ? (
                                                        <Badge variant="destructive">Suspendu</Badge>
                                                    ) : (
                                                        <Badge className="bg-green-500/20 text-green-400">Actif</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Dialog>
                                                            <DialogTrigger asChild>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => setSelectedUser(user)}
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                </Button>
                                                            </DialogTrigger>
                                                            <DialogContent>
                                                                <DialogHeader>
                                                                    <DialogTitle>Détails de l'utilisateur</DialogTitle>
                                                                    <DialogDescription>
                                                                        Informations et statistiques de {user.full_name || "l'utilisateur"}
                                                                    </DialogDescription>
                                                                </DialogHeader>
                                                                {selectedUser && (
                                                                    <div className="space-y-4">
                                                                        <div className="grid grid-cols-2 gap-4">
                                                                            <div>
                                                                                <p className="text-sm text-muted-foreground">Workflows</p>
                                                                                <p className="text-2xl font-bold">{selectedUser.workflow_count}</p>
                                                                            </div>
                                                                            <div>
                                                                                <p className="text-sm text-muted-foreground">Case Studies</p>
                                                                                <p className="text-2xl font-bold">{selectedUser.case_study_count}</p>
                                                                            </div>
                                                                            <div>
                                                                                <p className="text-sm text-muted-foreground">Vues</p>
                                                                                <p className="text-2xl font-bold">{selectedUser.profile_views || 0}</p>
                                                                            </div>
                                                                            <div>
                                                                                <p className="text-sm text-muted-foreground">Contacts</p>
                                                                                <p className="text-2xl font-bold">{selectedUser.contact_clicks || 0}</p>
                                                                            </div>
                                                                        </div>
                                                                        <div className="pt-4 border-t space-y-2">
                                                                            {selectedUser.username && (
                                                                                <Link
                                                                                    to={`/portfolio/${selectedUser.username}`}
                                                                                    target="_blank"
                                                                                    className="flex items-center gap-2 text-sm text-primary hover:underline"
                                                                                >
                                                                                    <ExternalLink className="h-4 w-4" />
                                                                                    Voir le portfolio public
                                                                                </Link>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </DialogContent>
                                                        </Dialog>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => toggleSuspension(user.user_id, user.is_suspended)}
                                                        >
                                                            <Ban className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => deleteUser(user.user_id)}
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
            </div>
        </AdminLayout>
    );
}
