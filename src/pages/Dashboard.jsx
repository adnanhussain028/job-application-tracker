import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";

import useAuth from "@/hooks/useAuth";
import { getDashboard } from "@/api/dashboard.api";

import UpcomingInterviews from "@/components/dashboard/UpcomingInterviews";

import {
    BriefcaseBusiness,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Plus,
    ArrowUpRight,
    CircleX,
    AlertCircle,
    RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

const statusStyles = {
    Applied: "bg-blue-100 text-blue-700",
    Interview: "bg-amber-100 text-amber-700",
    Rejected: "bg-red-100 text-red-700",
    Offer: "bg-emerald-100 text-emerald-700",
};

function Dashboard() {

    const { user } = useAuth();
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let ignore=false;

        const fetchDashboard = async () => {
            try {
                const data = await getDashboard();

                if(!ignore) {
                    setDashboard(data);
                }
            } catch (error) {
                if(!ignore) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load dashboard."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchDashboard();

        return () => {
            ignore = true;
        };
    }, [user?.id, retryCount]);

    if (loading) {
        return <DashboardSkeleton />;
    }

    const handleRetry = () => {
        setError("");
        setLoading(true);
        setRetryCount((prev) => prev + 1);
    };

    if (error) {
        return (
            <Card>
                <CardContent className="flex min-h-72 flex-col items-center justify-center text-center">
                    <div className="mb-4 rounded-full bg-destructive/10 p-3">
                        <AlertCircle className="size-6 text-destructive" />
                    </div>

                    <h3 className="text-lg font-semibold">
                        Unable to load dashboard
                    </h3>

                    <p className="mt-2 text-sm text-muted-foreground">
                        {error}
                    </p>

                    <Button
                        variant="outline"
                        className="mt-5"
                        onClick={handleRetry}
                    >
                        <RefreshCw className="mr-2 size-4" />
                        Try again
                    </Button>
                </CardContent>
            </Card>
        );
    }


    const stats = [
        {
            title: "Total Applications",
            value: dashboard.stats.totalApplications,
            description: "All applications tracked",
            icon: BriefcaseBusiness,
        },
        {
            title: "Interviews",
            value: dashboard.stats.interviews,
            description: "Currently in interview stage",
            icon: CalendarDays,
        },
        {
            title: "Offers Received",
            value: dashboard.stats.offers,
            description: "Offers so far",
            icon: CheckCircle2,
        },
        {
            title: "Pending Responses",
            value: dashboard.stats.pendingResponses,
            description: "Awaiting a response",
            icon: Clock3,
        },

        {
            title: "Rejected",
            value: dashboard.stats.rejected,
            description: "Applications declined",
            icon: CircleX,
        },
    ];


    return (
        <div className="space-y-8">
            {/* Welcome section */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Welcome back, {user?.name?.trim().split(/\s+/)[0] || "there"}!
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Here's an overview of your job search progress.
                    </p>
                </div>

                <Button
                    onClick={() =>
                        navigate("/applications", {
                            state: { openForm: true },
                        })
                    }
                >
                    <Plus className="mr-2 size-4" />
                    Add Application
                </Button>
            </section>

            {/* Statistics */}
            <section className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <Card key={stat.title}>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {stat.title}
                                </CardTitle>

                                <Icon className="size-5 text-muted-foreground" />
                            </CardHeader>

                            <CardContent>
                                <div className="text-3xl font-bold tracking-tight">
                                    {stat.value}
                                </div>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    {stat.description}
                                </p>
                            </CardContent>
                        </Card>
                    );
                })}
            </section>

            {/* Upcoming interviews */}
            <UpcomingInterviews
                interviews={dashboard.upcomingInterviews}
            />

            {/* Recent activity */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold tracking-tight">
                            Recent Activity
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            Keep track of your latest applications.
                        </p>
                    </div>

                    <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate("/applications")}

                    >
                        View all
                        <ArrowUpRight className="ml-2 size-4" />
                    </Button>
                </div>

                <Card>
                    <CardContent>
                        {dashboard.recentApplications.length === 0 ? (
                            <div className="flex min-h-48 flex-col items-center justify-center text-center">
                                <div className="mb-3 rounded-full bg-muted p-3">
                                    <BriefcaseBusiness className="size-6 text-muted-foreground" />
                                </div>

                                <h4 className="font-medium">
                                    No applications yet
                                </h4>

                                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                    Your recent job applications will appear here
                                    once you start tracking them.
                                </p>

                                <Button
                                    className="mt-4"
                                    size="sm"
                                    onClick={() =>
                                        navigate("/applications", {
                                            state: { openForm: true },
                                        })
                                    }
                                >
                                    <Plus className="mr-2 size-4" />
                                    Add your first application
                                </Button>
                            </div>
                        ) : (
                            <div className="divide-y divide-border">
                                {dashboard.recentApplications.map((application) => (
                                    <div
                                        key={application.id}
                                        className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-muted sm:flex">
                                                <BriefcaseBusiness className="size-5 text-muted-foreground" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold">
                                                    {application.company}
                                                </p>

                                                <p className="truncate text-sm text-muted-foreground">
                                                    {application.position}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    statusStyles[application.status]
                                                }`}
                                            >
                                                {application.status}
                                            </span>

                                            <p className="text-xs text-muted-foreground">
                                                {application.appliedDate
                                                    ? new Date(
                                                        application.appliedDate
                                                    ).toLocaleDateString("en-US", {
                                                        month: "short",
                                                        day: "numeric",
                                                        year: "numeric",
                                                        timeZone: "UTC",
                                                    })
                                                    : "No date"}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </section>

        </div>
    );
}

export default Dashboard;