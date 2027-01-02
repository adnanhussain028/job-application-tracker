import { useNavigate } from "react-router-dom";

import {
    CalendarDays,
    ArrowUpRight,
    Clock3,
} from "lucide-react";

import {
    Card,
    CardContent,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import {
    formatInterviewDate,
    formatInterviewTime,
    getInterviewModeLabel,
} from "@/lib/interviewUtils";

function UpcomingInterviews({ interviews = [] }) {
    const navigate = useNavigate();

    return (
        <section>
            <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold tracking-tight">
                        Upcoming Interviews
                    </h3>

                    <p className="text-sm text-muted-foreground">
                        Your next scheduled interview rounds.
                    </p>
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    onClick={() => navigate("/interviews")}
                >
                    View all
                    <ArrowUpRight className="ml-1 size-4" />
                </Button>
            </div>

            <Card>
                <CardContent>
                    {interviews.length === 0 ? (
                        <div className="flex min-h-44 flex-col items-center justify-center text-center">
                            <div className="mb-3 rounded-full bg-muted p-3">
                                <CalendarDays className="size-6 text-muted-foreground" />
                            </div>

                            <h4 className="font-medium">
                                No upcoming interviews
                            </h4>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Your scheduled interviews will appear here.
                            </p>

                            <Button
                                variant="outline"
                                size="sm"
                                className="mt-4"
                                onClick={() => navigate("/interviews")}
                            >
                                Manage interviews
                            </Button>
                        </div>
                    ) : (
                        <div className="divide-y divide-border">
                            {interviews.map((interview) => (
                                <div
                                    key={interview.id}
                                    className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                                            <CalendarDays className="size-5 text-blue-600" />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {interview.application.company}
                                            </p>

                                            <p className="truncate text-sm text-muted-foreground">
                                                {interview.title}
                                            </p>

                                            <p className="truncate text-xs text-muted-foreground">
                                                {interview.application.position}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="shrink-0 space-y-1 sm:text-right">
                                        <p className="text-sm font-medium">
                                            {formatInterviewDate(
                                                interview.scheduledAt
                                            )}
                                        </p>

                                        <div className="flex items-center gap-1 text-xs text-muted-foreground sm:justify-end">
                                            <Clock3 className="size-3" />

                                            {formatInterviewTime(
                                                interview.scheduledAt
                                            )}

                                            {" · "}

                                            {interview.duration} min
                                        </div>

                                        <p className="text-xs text-blue-600">
                                            {getInterviewModeLabel(
                                                interview.mode
                                            )}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </section>
    );
}

export default UpcomingInterviews;