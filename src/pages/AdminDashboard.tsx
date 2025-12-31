import { useState, useEffect } from "react";
import AdminLayout from "@/layouts/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Users, FileText, Eye, TrendingUp, Crown, Workflow } from "lucide-react";
import { Link } from "react-router-dom";

interface KPIs {
    totalUsers: number;
    proUsers: number;
    totalWorkflows: number;
    totalCaseStudies: number;
    totalViews: number;
    totalContacts: number;
    conversionRate: number;
}

interface ChartData {
    date: string;
    count: number;
}

interface TopPerformer {
    user_id: string;
    full_name: string | null;
    username: string | null;
    profile_views: number;
}

export default function AdminDashboard() {
    const [kpis, setKpis] = useState<KPIs>({
        totalUsers: 0,
        proUsers: 0,
        totalWorkflows: 0,
        totalCaseStudies: 0,
        totalViews: 0,
        totalContacts: 0,
        conversionRate: 0,
    });
    const [newUsersData, setNewUsersData] = useState<ChartData[]>([]);
    const [viewsData, setViewsData] = useState<ChartData[]>([]);
    const [topPerformers, setTopPerformers] = useState<TopPerformer[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);

        // KPIs
        const { data: profiles } = await supabase.from("profiles").select("user_id, profile_views, contact_clicks");
        const { data: subscriptions } = await supabase.from("subscriptions").select("*").eq("status", "active");
        const { data: workflows } = await supabase.from("workflows").select("id").eq("is_public", true);
        const { data: caseStudies } = await supabase.from("case_studies").select("id");

        const totalUsers = profiles?.length || 0;

        const proUsers = subscriptions?.filter(s => s.plan && s.plan.toLowerCase().includes('pro')).length || 0;

        const totalWorkflows = workflows?.length || 0;
        const totalCaseStudies = caseStudies?.length || 0;
        const totalViews = profiles?.reduce((acc, p) => acc + (p.profile_views || 0), 0) || 0;
        const totalContacts = profiles?.reduce((acc, p) => acc + (p.contact_clicks || 0), 0) || 0;
        const conversionRate = totalUsers > 0 ? Math.round((proUsers / totalUsers) * 1000) / 10 : 0;

        setKpis({
            totalUsers,
            proUsers,
            totalWorkflows,
            totalCaseStudies,
            totalViews,
            totalContacts,
            conversionRate,
        });

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const { data: recentProfiles } = await supabase
            .from("profiles")
            .select("created_at")
            .gte("created_at", sevenDaysAgo.toISOString());

        const usersByDate: Record<string, number> = {};
        recentProfiles?.forEach((profile) => {
            const date = new Date(profile.created_at).toLocaleDateString("fr-FR", { month: "short", day: "numeric" });
            usersByDate[date] = (usersByDate[date] || 0) + 1;
        });

        const newUsersChartData = Object.entries(usersByDate).map(([date, count]) => ({ date, count }));
        setNewUsersData(newUsersChartData);

        const { data: analyticsData } = await supabase
            .from("profile_analytics")
            .select("created_at, event_type")
            .eq("event_type", "view")
            .gte("created_at", sevenDaysAgo.toISOString());

        const viewsByDate: Record<string, number> = {};
        analyticsData?.forEach((event) => {
            const date = new Date(event.created_at).toLocaleDateString("fr-FR", { month: "short", day: "numeric" });
            viewsByDate[date] = (viewsByDate[date] || 0) + 1;
        });

        const viewsChartData: ChartData[] = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toLocaleDateString("fr-FR", { month: "short", day: "numeric" });
            viewsChartData.push({
                date: dateStr,
                count: viewsByDate[dateStr] || 0
            });
        }

        setViewsData(viewsChartData);

        const { data: analyticsCount } = await supabase
            .from("profile_analytics")
            .select("profile_id, event_type")
            .eq("event_type", "view");

        const viewCountByProfile: Record<string, number> = {};
        analyticsCount?.forEach((event) => {
            viewCountByProfile[event.profile_id] = (viewCountByProfile[event.profile_id] || 0) + 1;
        });

        const topProfileIds = Object.entries(viewCountByProfile)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([profileId]) => profileId);

        if (topProfileIds.length > 0) {
            const { data: topProfiles } = await supabase
                .from("profiles")
                .select("id, user_id, full_name, username")
                .in("id", topProfileIds);

            if (topProfiles) {
                const topPerformersData: TopPerformer[] = topProfiles.map((profile) => ({
                    user_id: profile.user_id,
                    full_name: profile.full_name,
                    username: profile.username,
                    profile_views: viewCountByProfile[profile.id] || 0,
                }));

                topPerformersData.sort((a, b) => b.profile_views - a.profile_views);
                setTopPerformers(topPerformersData);
            }
        } else {
            setTopPerformers([]);
        }

        setLoading(false);
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                        <TrendingUp className="h-8 w-8 text-primary" />
                        Dashboard Admin
                    </h1>
                    <p className="text-muted-foreground mt-2">Vue d'ensemble de la plateforme</p>
                </div>

                {/* KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Total Utilisateurs</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-2xl font-bold">{kpis.totalUsers}</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {kpis.proUsers} Pro ({kpis.conversionRate}%)
                                    </p>
                                </div>
                                <Users className="h-8 w-8 text-blue-500" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Workflows Publics</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <div className="text-2xl font-bold">{kpis.totalWorkflows}</div>
                                <Workflow className="h-8 w-8 text-purple-500" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Case Studies</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <div className="text-2xl font-bold">{kpis.totalCaseStudies}</div>
                                <FileText className="h-8 w-8 text-green-500" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Vues Totales</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-2xl font-bold">{kpis.totalViews}</div>
                                    <p className="text-xs text-muted-foreground mt-1">{kpis.totalContacts} contacts</p>
                                </div>
                                <Eye className="h-8 w-8 text-amber-500" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Nouveaux Utilisateurs</CardTitle>
                            <CardDescription>7 derniers jours</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                                <AreaChart data={newUsersData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip />
                                    <Area type="monotone" dataKey="count" stroke="#f97316" fill="#f97316" fillOpacity={0.3} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Vues de Portfolios</CardTitle>
                            <CardDescription>7 derniers jours</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                                <AreaChart data={viewsData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip />
                                    <Area type="monotone" dataKey="count" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>

                {/* Top Performers */}
                <Card>
                    <CardHeader>
                        <CardTitle>Top 5 Utilisateurs</CardTitle>
                        <CardDescription>Classés par nombre de vues</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {topPerformers.map((user, index) => (
                                <div key={user.user_id} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                                            {index + 1}
                                        </div>
                                        <div>
                                            <div className="font-medium">{user.full_name || "Utilisateur"}</div>
                                            <div className="text-xs text-muted-foreground">@{user.username || "—"}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <div className="font-bold">{user.profile_views || 0}</div>
                                            <div className="text-xs text-muted-foreground">vues</div>
                                        </div>
                                        {user.username && (
                                            <Link
                                                to={`/portfolio/${user.username}`}
                                                target="_blank"
                                                className="text-primary hover:underline text-sm"
                                            >
                                                Voir
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
