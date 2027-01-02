import { Skeleton } from "@/components/ui/skeleton";

import {
    Card,
    CardContent,
} from "@/components/ui/card";

function InterviewSkeleton() {
    return (
        <div
            role="status"
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
            <span className="sr-only">
                Loading interviews...
            </span>

            {Array.from({ length: 6 }).map((_, index) => (
                <Card key={index}>
                    <CardContent className="space-y-5">
                        <div className="flex justify-between gap-3">
                            <div className="space-y-2">
                                <Skeleton className="h-5 w-28" />
                                <Skeleton className="h-4 w-32" />
                            </div>

                            <Skeleton className="h-6 w-20 rounded-full" />
                        </div>

                        <div className="space-y-2">
                            <Skeleton className="h-5 w-40 max-w-full" />
                            <Skeleton className="h-4 w-28" />
                        </div>

                        <div className="space-y-3">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-4 w-40 max-w-full" />
                        </div>

                        <div className="flex justify-between border-t pt-4">
                            <Skeleton className="h-8 w-24" />
                            <Skeleton className="h-8 w-20" />
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

export default InterviewSkeleton;