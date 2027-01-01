import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

function AnalyticsSkeleton() {
    return (
        <div className="space-y-8" role="status">
            <span className="sr-only">Loading analytics...</span>

            <div className="space-y-2">
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-4 w-72 max-w-full" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <Card key={index}>
                        <CardContent className="space-y-3">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-9 w-20" />
                            <Skeleton className="h-3 w-36 max-w-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {Array.from({ length: 2 }).map((_, index) => (
                    <Card key={index}>
                        <CardContent className="space-y-4">
                            <Skeleton className="h-6 w-44" />
                            <Skeleton className="h-4 w-56 max-w-full" />
                            <Skeleton className="h-72 w-full rounded-xl" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}

export default AnalyticsSkeleton;