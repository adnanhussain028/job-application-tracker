import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    CalendarDays,
    CheckCircle2,
    CircleX,
    Clock3,
    ChartColumn,
    AlertCircle,
    RefreshCw,
    Plus,
} from "lucide-react";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { getAnalytics } from "@/api/analytics.api";

import AnalyticsSkeleton from "@/components/analytics/AnalyticsSkeleton";
import MonthlyApplicationsChart from "@/components/analytics/MonthlyApplicationsChart";
import StatusDistributionChart from "@/components/analytics/StatusDistributionChart";

function Analytics() {
    const navigate = useNavigate();

    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let ignore = false;

        const fetchAnalytics = async () => {
            try {
                const data = await getAnalytics();

                if (!ignore) {
                    setAnalytics(data);
                }
            } catch (error) {
                if (!ignore) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to fetch analytics. Please try again."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchAnalytics();

        return () => {
            ignore = true;
        };
    }, [retryCount]);

    const handleRetry = () => {
        setError("");
        setLoading(true);
        setRetryCount((prev) => prev + 1);
    };

    if (loading) {
        return <AnalyticsSkeleton />;
    }

    if (error) {
        return (
            <Card>
                <CardContent className="flex min-h-72 flex-col items-center justify-center text-center">
                    <div className="mb-4 rounded-full bg-destructive/10 p-3">
                        <AlertCircle className="size-6 text-destructive" />
                    </div>

                    <h3 className="text-lg font-semibold">
                        Unable to load analytics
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

    const {
        totalApplications,
        statusDistribution,
        monthlyApplications,
        metrics,
    } = analytics;

    const stats = [
        {
            title: "In Interview",
            value: metrics.interviewPercentage,
            count: statusDistribution.Interview,
            icon: CalendarDays,
            color: "text-amber-600",
            background: "bg-amber-100",
        },
        {
            title: "Offers Received",
            value: metrics.offerPercentage,
            count: statusDistribution.Offer,
            icon: CheckCircle2,
            color: "text-emerald-600",
            background: "bg-emerald-100",
        },
        {
            title: "Rejected",
            value: metrics.rejectionPercentage,
            count: statusDistribution.Rejected,
            icon: CircleX,
            color: "text-red-600",
            background: "bg-red-100",
        },
        {
            title: "Pending Responses",
            value: metrics.pendingPercentage,
            count: statusDistribution.Applied,
            icon: Clock3,
            color: "text-blue-600",
            background: "bg-blue-100",
        },
    ];

    const datedApplications = monthlyApplications.reduce(
        (total, item) => total + item.count,
        0
    );

    const undatedApplications = totalApplications - datedApplications;

    return (
        <div className="space-y-8">
            {/* Page heading */}
            <section>
                <h2 className="text-2xl font-semibold tracking-tight">
                    Analytics
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                    Understand your application trends and job search progress.
                </p>
            </section>

            {totalApplications === 0 ? (
                <Card>
                    <CardContent className="flex min-h-80 flex-col items-center justify-center text-center">
                        <div className="mb-4 rounded-full bg-muted p-4">
                            <ChartColumn className="size-8 text-muted-foreground" />
                        </div>

                        <h3 className="text-lg font-semibold">
                            No analytics yet
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                            Start tracking job applications to see your
                            statistics and application trends.
                        </p>

                        <Button
                            className="mt-5"
                            onClick={() =>
                                navigate("/applications", {
                                    state: { openForm: true },
                                })
                            }
                        >
                            <Plus className="mr-2 size-4" />
                            Add your first application
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <>
                    {/* Percentage cards */}
                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <Card key={stat.title}>
                                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                                        <CardTitle className="text-sm font-medium text-muted-foreground">
                                            {stat.title}
                                        </CardTitle>

                                        <div
                                            className={`shrink-0 rounded-lg p-2 ${stat.background}`}
                                        >
                                            <Icon
                                                className={`size-4 ${stat.color}`}
                                            />
                                        </div>
                                    </CardHeader>

                                    <CardContent>
                                        <div className="text-3xl font-bold tracking-tight">
                                            {stat.value}%
                                        </div>

                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {stat.count} of {totalApplications} applications
                                        </p>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </section>

                    {/* Charts */}
                    <section className="grid gap-6 lg:grid-cols-2">
                        <MonthlyApplicationsChart
                            data={monthlyApplications}
                        />

                        <StatusDistributionChart
                            data={statusDistribution}
                            total={totalApplications}
                        />
                    </section>

                    {/* Additional information */}
                    {undatedApplications > 0 && (
                        <p className="text-sm text-muted-foreground">
                            {undatedApplications} application(s) without
                            an applied date are excluded from monthly trends.
                        </p>
                    )}
                </>
            )}
        </div>
    );
}

export default Analytics;