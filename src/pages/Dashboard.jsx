import {
    BriefcaseBusiness,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Plus,
    ArrowUpRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

const stats = [
    {
        title: "Total Applications",
        value: "24",
        description: "All applications tracked",
        icon: BriefcaseBusiness,
    },
    {
        title: "Interviews",
        value: "5",
        description: "Interviews scheduled",
        icon: CalendarDays,
    },
    {
        title: "offers Received",
        value: "2",
        description: "Offers so far",
        icon: CheckCircle2,
    },
    {
        title: "Pending Responses",
        value: "8",
        description: "Awaiting a response",
        icon: Clock3,
    },
];

function Dashboard() {
    return (
        <div className="space-y-8">
            {/* Welcome section */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Welcome back, Adnan!
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Here's an overview of your job search progress.
                    </p>
                </div>

                <Button>
                    <Plus className="mr-2 size-4" />
                    Add Application
                </Button>
            </section>

            {/* Statistics */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

                    <Button variant="outline" size="sm">
                        View all
                        <ArrowUpRight className="ml size-4" />
                    </Button>
                </div>

                <Card>
                    <CardContent className="flex min h-48 flex-col items-center justify-center text-center">
                        <div className="mb-3 rounded-full bg-muted p-3">
                            <BriefcaseBusiness className="size-6 text-muted-foreground" />
                        </div>

                        <h4 className="font-medium"> No applications yet</h4>

                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                            Your recent job applications will appear here once you start tracking them. 
                        </p>

                        <Button className="mt-4" size="sm" >
                            <Plus className="mr-2 size-4" />
                            Add your first application
                        </Button>
                    </CardContent>
                </Card>
            </section>

        </div>
    );
}

export default Dashboard;