import { useState, useEffect } from "react";
import AdminLayout from "@/layouts/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { CreditCard, TrendingUp, Users, Euro, ExternalLink, Crown, Ban } from "lucide-react";
import { toast } from "sonner";

interface Subscription {
    id: string;
    user_id: string;
    plan: string;
    status: string;
    stripe_subscription_id: string | null;
    current_period_start: string | null;
    current_period_end: string | null;
    created_at: string;
    full_name: string | null;
    email: string | null;
    username: string | null;
}

interface KPIs {
    totalActiveSubs: number;
    totalCanceledSubs: number;
    mrr: number;
    conversionRate: number;
    totalRevenue: number;
}

const statusConfig = {
    active: { label: "Actif", color: "bg-green-500/20 text-green-400" },
    canceled: { label: "Annulé", color: "bg-red-500/20 text-red-400" },
    past_due: { label: "En retard", color: "bg-yellow-500/20 text-yellow-400" },
    trialing: { label: "Essai", color: "bg-blue-500/20 text-blue-400" },
};

export default function AdminSubscriptions() {
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [filteredSubs, setFilteredSubs] = useState<Subscription[]>([]);
    const [kpis, setKpis] = useState<KPIs>({ totalActiveSubs: 0, totalCanceledSubs: 0, mrr: 0, conversionRate: 0, totalRevenue: 0 });
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("all");
    const [planFilter, setPlanFilter] = useState("all");

    const [selectedUserId, setSelectedUserId] = useState("");
    const [allUsers, setAllUsers] = useState<any[]>([]);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        filterSubscriptions();
    }, [subscriptions, statusFilter, planFilter]);

    const fetchData = async () => {
        setLoading(true);

        const { data: subs, error: subsError } = await supabase
            .from("subscriptions")
            .select("*")
            .order("created_at", { ascending: false });

        if (subsError) {
            console.error("Error fetching subscriptions:", subsError);
            setLoading(false);
            return;
        }

        if (subs) {
            const userIds = subs.map(s => s.user_id).filter(Boolean);

            const { data: profiles } = await supabase
                .from("profiles")
                .select("user_id, full_name, email, username")
                .in("user_id", userIds);

            const profilesMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

            const enrichedSubs: Subscription[] = subs.map((sub: any) => {
                const profile = profilesMap.get(sub.user_id);
                return {
                    ...sub,
                    full_name: profile?.full_name,
                    email: profile?.email,
                    username: profile?.username,
                };
            });
            setSubscriptions(enrichedSubs);

            const activeSubs = enrichedSubs.filter((s) => s.status === "active");
            const proActiveSubs = activeSubs.filter((s) => s.plan && s.plan.toLowerCase().includes('pro'));
            const canceledSubs = enrichedSubs.filter((s) => s.status === "canceled");

            const mrr = proActiveSubs.reduce((acc, sub) => {
                if (sub.plan === "pro_monthly" || sub.plan === "pro") return acc + 1.99;
                if (sub.plan === "pro_annual") return acc + 21 / 12; // Annualized
                return acc;
            }, 0);


            const { count: totalUsers } = await supabase
                .from("profiles")
                .select("*", { count: "exact", head: true });

            const { data: payments } = await supabase
                .from("payment_orders")
                .select("amount")
                .eq("status", "paid");

            const totalRevenue = payments?.reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0;

            const conversionRate = totalUsers ? (proActiveSubs.length / totalUsers) * 100 : 0;

            setKpis({
                totalActiveSubs: proActiveSubs.length,
                totalCanceledSubs: canceledSubs.length,
                mrr: Math.round(mrr * 100) / 100,
                conversionRate: Math.round(conversionRate * 10) / 10,
                totalRevenue: totalRevenue,
            });
        }

        const { data: users } = await supabase
            .from("profiles")
            .select("user_id, full_name, email, username")
            .order("full_name");

        if (users) {
            setAllUsers(users);
        }

        setLoading(false);
    };

    const filterSubscriptions = () => {
        let filtered = [...subscriptions];

        if (statusFilter !== "all") {
            filtered = filtered.filter((sub) => sub.status === statusFilter);
        }

        if (planFilter !== "all") {
            filtered = filtered.filter((sub) => sub.plan === planFilter);
        }

        setFilteredSubs(filtered);
    };

    const activateProManually = async () => {
        if (!selectedUserId) {
            toast.error("Veuillez sélectionner un utilisateur");
            return;
        }

        const { data: existing } = await supabase
            .from("subscriptions")
            .select("*")
            .eq("user_id", selectedUserId)
            .single();

        if (existing) {
            toast.error("Cet utilisateur a déjà un abonnement");
            return;
        }

        const { error } = await supabase.from("subscriptions").insert({
            user_id: selectedUserId,
            plan: "pro_monthly",
            status: "active",
            current_period_start: new Date().toISOString(),
            current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // +30 days
        });

        if (error) {
            toast.error("Erreur lors de l'activation");
        } else {
            toast.success("Abonnement Pro activé !");
            setSelectedUserId("");
            fetchData();
        }
    };

    const toggleSubscriptionStatus = async (subId: string, currentStatus: string) => {
        const newStatus = currentStatus === "active" ? "canceled" : "active";

        const { error } = await supabase
            .from("subscriptions")
            .update({ status: newStatus })
            .eq("id", subId);

        if (error) {
            toast.error("Erreur lors de la mise à jour");
        } else {
            toast.success(`Abonnement ${newStatus === "active" ? "activé" : "désactivé"}`);
            fetchData();
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                        <CreditCard className="h-8 w-8 text-primary" />
                        Gestion des Abonnements
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Tableau de bord des abonnements Pro et gestion des paiements
                    </p>
                </div>

                {/* KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Abonnés Actifs</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-green-500" />
                                <span className="text-2xl font-bold">{kpis.totalActiveSubs}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">CA Total</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2">
                                <TrendingUp className="h-4 w-4 text-amber-500" />
                                <span className="text-2xl font-bold">
                                    {kpis.totalRevenue
                                        ? `${(kpis.totalRevenue / 655.957).toLocaleString(undefined, { maximumFractionDigits: 2 })} €`
                                        : "0 €"}
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">MRR</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2">
                                <Euro className="h-4 w-4 text-primary" />
                                <span className="text-2xl font-bold">{kpis.mrr} €</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Taux de Conversion</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2">
                                <TrendingUp className="h-4 w-4 text-amber-500" />
                                <span className="text-2xl font-bold">{kpis.conversionRate}%</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Annulés</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2">
                                <Ban className="h-4 w-4 text-red-500" />
                                <span className="text-2xl font-bold">{kpis.totalCanceledSubs}</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ManualA*/}
                <Card>
                    <CardHeader>
                        <CardTitle>Activation Manuelle</CardTitle>
                        <CardDescription>Activer Pro pour un utilisateur sans paiement Stripe</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex gap-4 items-end">
                            <div className="flex-1">
                                <Label>Utilisateur</Label>
                                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sélectionner un utilisateur" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {allUsers.map((user) => (
                                            <SelectItem key={user.user_id} value={user.user_id}>
                                                {user.full_name || user.username || user.email || "Utilisateur"}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button onClick={activateProManually} className="gap-2">
                                <Crown className="h-4 w-4" />
                                Activer Pro
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Filtres</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Statut" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tous les statuts</SelectItem>
                                    <SelectItem value="active">Actifs</SelectItem>
                                    <SelectItem value="canceled">Annulés</SelectItem>
                                    <SelectItem value="past_due">En retard</SelectItem>
                                    <SelectItem value="trialing">Essai</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={planFilter} onValueChange={setPlanFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Plan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tous les plans</SelectItem>
                                    <SelectItem value="pro_monthly">Pro Mensuel</SelectItem>
                                    <SelectItem value="pro_annual">Pro Annuel</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* SubscriptionTA */}
                <Card>
                    <CardHeader>
                        <CardTitle>Abonnements</CardTitle>
                        <CardDescription>{filteredSubs.length} abonnement(s) trouvé(s)</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex justify-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            </div>
                        ) : filteredSubs.length === 0 ? (
                            <p className="text-center text-muted-foreground py-8">Aucun abonnement trouvé</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Utilisateur</TableHead>
                                            <TableHead>Plan</TableHead>
                                            <TableHead>Statut</TableHead>
                                            <TableHead>Début</TableHead>
                                            <TableHead>Fin</TableHead>
                                            <TableHead>Stripe</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredSubs.map((sub) => {
                                            const status = statusConfig[sub.status as keyof typeof statusConfig];
                                            return (
                                                <TableRow key={sub.id}>
                                                    <TableCell>
                                                        <div>
                                                            <div className="font-medium">{sub.full_name || "Utilisateur"}</div>
                                                            <div className="text-xs text-muted-foreground">{sub.email}</div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">
                                                            {sub.plan === "pro_monthly"
                                                                ? "Pro Mensuel"
                                                                : sub.plan === "pro_annual"
                                                                    ? "Pro Annuel"
                                                                    : sub.plan === "pro"
                                                                        ? "Pro"
                                                                        : sub.plan === "free"
                                                                            ? "Gratuit"
                                                                            : sub.plan || "—"}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={status?.color}>{status?.label}</Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        {sub.current_period_start
                                                            ? new Date(sub.current_period_start).toLocaleDateString("fr-FR")
                                                            : "—"}
                                                    </TableCell>
                                                    <TableCell>
                                                        {sub.current_period_end
                                                            ? new Date(sub.current_period_end).toLocaleDateString("fr-FR")
                                                            : "—"}
                                                    </TableCell>
                                                    <TableCell>
                                                        {sub.stripe_subscription_id ? (
                                                            <a
                                                                href={`https://dashboard.stripe.com/subscriptions/${sub.stripe_subscription_id}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="flex items-center gap-1 text-primary hover:underline text-sm"
                                                            >
                                                                Voir <ExternalLink className="h-3 w-3" />
                                                            </a>
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">Manuel</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => toggleSubscriptionStatus(sub.id, sub.status)}
                                                        >
                                                            {sub.status === "active" ? "Désactiver" : "Activer"}
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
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
