import {
    CalendarDays,
    Clock3,
    MapPin,
    Video,
    Pencil,
    Trash2,
    BriefcaseBusiness,
    ExternalLink,
} from "lucide-react";

import {
    Card,
    CardContent,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import {
    interviewStatusStyles,
    getInterviewTypeLabel,
    getInterviewModeLabel,
    formatInterviewDate,
    formatInterviewTime,
} from "@/lib/interviewUtils";

function InterviewCard({
    interview,
    onEdit,
    onDelete,
}) {
    const {
        title,
        type,
        mode,
        status,
        scheduledAt,
        duration,
        meetingLink,
        location,
        notes,
        feedback,
        application,
    } = interview;

    const validMeetingLink =
        meetingLink &&
        /^https?:\/\//i.test(meetingLink) &&
        URL.canParse(meetingLink);

    return (
        <Card className="min-w-0 transition-shadow hover:shadow-md">
            <CardContent className="flex h-full flex-col gap-5">
                {/* Company and status */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-muted sm:flex">
                            <BriefcaseBusiness className="size-5 text-muted-foreground" />
                        </div>

                        <div className="min-w-0">
                            <h3 className="truncate font-semibold">
                                {application.company}
                            </h3>

                            <p className="truncate text-sm text-muted-foreground">
                                {application.position}
                            </p>
                        </div>
                    </div>

                    <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                            interviewStatusStyles[status]
                        }`}
                    >
                        {status}
                    </span>
                </div>

                {/* Interview details */}
                <div>
                    <h4 className="wrap-break-word text-base font-semibold">
                        {title}
                    </h4>

                    <p className="mt-1 text-sm text-muted-foreground">
                        {getInterviewTypeLabel(type)}
                        {" · "}
                        {getInterviewModeLabel(mode)}
                    </p>
                </div>

                {/* Schedule */}
                <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <CalendarDays className="size-4 shrink-0" />

                        {formatInterviewDate(scheduledAt)}
                    </div>

                    <div className="flex items-center gap-2">
                        <Clock3 className="size-4 shrink-0" />

                        {formatInterviewTime(scheduledAt)}
                        {" · "}
                        {duration} minutes
                    </div>

                    {location && (
                        <div className="flex items-start gap-2">
                            <MapPin className="mt-0.5 size-4 shrink-0" />

                            <span className="wrap-anywhere">
                                {location}
                            </span>
                        </div>
                    )}
                </div>

                {/* Notes and feedback */}
                {(notes || feedback) && (
                    <details className="rounded-lg border p-3">
                        <summary className="cursor-pointer text-sm font-medium">
                            Notes and feedback
                        </summary>

                        <div className="mt-3 space-y-3 text-sm">
                            {notes && (
                                <div>
                                    <p className="font-medium">
                                        Preparation Notes
                                    </p>

                                    <p className="mt-1 whitespace-pre-wrap wrap-anywhere text-muted-foreground">
                                        {notes}
                                    </p>
                                </div>
                            )}

                            {feedback && (
                                <div>
                                    <p className="font-medium">
                                        Feedback
                                    </p>

                                    <p className="mt-1 whitespace-pre-wrap wrap-anywhere text-muted-foreground">
                                        {feedback}
                                    </p>
                                </div>
                            )}
                        </div>
                    </details>
                )}

                {/* Actions */}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                    {validMeetingLink && status === "Scheduled" ? (
                        <a
                            href={meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
                        >
                            <Video className="size-4" />
                            Join meeting
                            <ExternalLink className="size-3" />
                        </a>
                    ) : (
                        <span />
                    )}

                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onEdit(interview)}
                        >
                            <Pencil className="mr-1 size-4" />
                            Edit
                        </Button>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            aria-label={`Delete ${title} at ${application.company}`}
                            onClick={() => onDelete(interview)}
                        >
                            <Trash2 className="size-4" />
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default InterviewCard;