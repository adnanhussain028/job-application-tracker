import { Skeleton } from "@/components/ui/skeleton";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";

function DashboardSkeleton() {
    return (
        <div className="space-y-8" role="status">
            <span className="sr-only">Loading dashboard...</span>

            {/* Welcome section */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-56 max-w-full" />
                    <Skeleton className="h-4 w-72 max-w-full" />
                </div>

                <Skeleton className="h-9 w-40" />
            </div>

            {/* Statistics cards */}
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
                {Array.from({ length: 5 }).map((_, index) => (
                    <Card key={index}>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="size-5 rounded-full" />
                        </CardHeader>

                        <CardContent className="space-y-2">
                            <Skeleton className="h-9 w-12" />
                            <Skeleton className="h-3 w-32 max-w-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Recent activity */}
            <div className="space-y-4">
                <div className="space-y-2">
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-4 w-64 max-w-full" />
                </div>

                <Card>
                    <CardContent className="divide-y divide-border">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between gap-3 py-4"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <Skeleton className="hidden size-10 rounded-lg sm:block" />

                                    <div className="min-w-0 space-y-2">
                                        <Skeleton className="h-4 w-24 max-w-full" />
                                        <Skeleton className="h-3 w-36 max-w-full" />
                                    </div>
                                </div>

                                <div className="flex shrink-0 flex-col items-end gap-2">
                                    <Skeleton className="h-5 w-20 rounded-full" />
                                    <Skeleton className="h-3 w-16" />
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default DashboardSkeleton;