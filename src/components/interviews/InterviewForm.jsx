import { useState } from "react";

import {
    AlertTriangle,
    LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import ApplicationPicker from "./ApplicationPicker";

import {
    createInterview,
    updateInterview,
} from "@/api/interviews.api";

import {
    interviewTypes,
    interviewModes,
    interviewStatuses,
    toLocalDateTime,
    formatInterviewDate,
    formatInterviewTime,
    getInterviewError,
} from "@/lib/interviewUtils";

const selectClass =
    "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

const textareaClass =
    "min-h-24 w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

function InterviewForm({ interview, onClose, onSuccess }) {
    const isEditing = Boolean(interview);

    const [selectedApplication, setSelectedApplication] =
        useState(interview?.application ?? null);

    const [formData, setFormData] = useState({
        title: interview?.title ?? "",
        type: interview?.type ?? "Technical",
        mode: interview?.mode ?? "Online",
        scheduledAt: toLocalDateTime(interview?.scheduledAt),
        duration: interview?.duration ?? 60,
        status: interview?.status ?? "Scheduled",
        meetingLink: interview?.meetingLink ?? "",
        location: interview?.location ?? "",
        notes: interview?.notes ?? "",
        feedback: interview?.feedback ?? "",
    });

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [overlaps, setOverlaps] = useState([]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
        setOverlaps([]);
    };

    const saveInterview = async (confirmOverlap = false) => {
        if (submitting) return;

        if (!selectedApplication) {
            setError("Please select an application.");
            return;
        }

        if (!formData.title.trim()) {
            setError("Interview title is required.");
            return;
        }

        const date = new Date(formData.scheduledAt);

        if (Number.isNaN(date.getTime())) {
            setError("Please provide a valid date and time.");
            return;
        }

        const duration = Number(formData.duration);

        if (
            !Number.isInteger(duration) ||
            duration < 1 ||
            duration > 1440
        ) {
            setError("Duration must be between 1 and 1440 minutes.");
            return;
        }

        const payload = {
            ...formData,
            title: formData.title.trim(),
            duration,
            scheduledAt: date.toISOString(),
            meetingLink: formData.meetingLink.trim() || null,
            location: formData.location.trim() || null,
            notes: formData.notes.trim() || null,
            feedback: formData.feedback.trim() || null,
        };

        if (!isEditing) {
            payload.applicationId = selectedApplication.id;
        }

        // Preserve the exact original timestamp if the user
        // didn't change the date and time while editing.
        if (
            isEditing &&
            formData.scheduledAt ===
                toLocalDateTime(interview.scheduledAt)
        ) {
            delete payload.scheduledAt;
        }

        try {
            setSubmitting(true);
            setError("");

            if (isEditing) {
                await updateInterview(
                    interview.id,
                    payload,
                    confirmOverlap
                );
            } else {
                await createInterview(
                    payload,
                    confirmOverlap
                );
            }

            toast.success(
                isEditing
                    ? "Interview updated successfully"
                    : "Interview created successfully",
                {
                    description: selectedApplication.company,
                }
            );

            onSuccess();

        } catch (error) {
            const data = error.response?.data;

            if (data?.code === "INTERVIEW_OVERLAP") {
                setOverlaps(data.overlaps ?? []);
                return;
            }

            setOverlaps([]);
            setError(getInterviewError(error));

        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (overlaps.length > 0) return;

        saveInterview();
    };

    return (
        <Sheet
            open={true}
            onOpenChange={(open) => {
                if (!open && !submitting) {
                    onClose();
                }
            }}
        >
            <SheetContent
                side="right"
                className="flex h-dvh flex-col gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
            >
                <SheetHeader className="shrink-0 border-b px-6 py-5">
                    <SheetTitle>
                        {isEditing
                            ? "Edit Interview"
                            : "Schedule Interview"}
                    </SheetTitle>

                    <SheetDescription>
                        {isEditing
                            ? "Update your interview details."
                            : "Schedule an interview for an existing application."}
                    </SheetDescription>
                </SheetHeader>

                <form
                    className="flex min-h-0 flex-1 flex-col"
                    onSubmit={handleSubmit}
                >
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                        <fieldset
                            disabled={submitting}
                            className="min-w-0 space-y-5"
                        >
                            {/* Application selection */}
                            <div className="space-y-2">
                                <p className="text-sm font-medium">
                                    Application *
                                </p>

                                {isEditing ? (
                                    <div className="rounded-lg border bg-muted p-3">
                                        <p className="font-medium">
                                            {selectedApplication?.company}
                                        </p>

                                        <p className="text-sm text-muted-foreground">
                                            {selectedApplication?.position}
                                        </p>
                                    </div>
                                ) : (
                                    <ApplicationPicker
                                        selected={selectedApplication}
                                        onSelect={(application) => {
                                            setSelectedApplication(application);
                                            setError("");
                                            setOverlaps([]);
                                        }}
                                    />
                                )}
                            </div>

                            {/* Interview title */}
                            <div className="space-y-2">
                                <Label htmlFor="title">
                                    Interview Title *
                                </Label>

                                <Input
                                    id="title"
                                    name="title"
                                    placeholder="Technical Round 1"
                                    value={formData.title}
                                    onChange={handleChange}
                                    maxLength={150}
                                    required
                                />
                            </div>

                            {/* Type and mode */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="type">
                                        Interview Type
                                    </Label>

                                    <select
                                        id="type"
                                        name="type"
                                        value={formData.type}
                                        onChange={handleChange}
                                        className={selectClass}
                                    >
                                        {interviewTypes.map((type) => (
                                            <option
                                                key={type.value}
                                                value={type.value}
                                            >
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="mode">
                                        Interview Mode
                                    </Label>

                                    <select
                                        id="mode"
                                        name="mode"
                                        value={formData.mode}
                                        onChange={handleChange}
                                        className={selectClass}
                                    >
                                        {interviewModes.map((mode) => (
                                            <option
                                                key={mode.value}
                                                value={mode.value}
                                            >
                                                {mode.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Schedule */}
                            <div className="space-y-2">
                                <Label htmlFor="scheduledAt">
                                    Date and Time *
                                </Label>

                                <Input
                                    id="scheduledAt"
                                    name="scheduledAt"
                                    type="datetime-local"
                                    value={formData.scheduledAt}
                                    onChange={handleChange}
                                    required
                                />

                                <p className="text-xs text-muted-foreground">
                                    Timezone:{" "}
                                    {Intl.DateTimeFormat()
                                        .resolvedOptions()
                                        .timeZone}
                                </p>
                            </div>

                            {/* Duration and status */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="duration">
                                        Duration (minutes)
                                    </Label>

                                    <Input
                                        id="duration"
                                        name="duration"
                                        type="number"
                                        min={1}
                                        max={1440}
                                        step={1}
                                        value={formData.duration}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">
                                        Status
                                    </Label>

                                    <select
                                        id="status"
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className={selectClass}
                                    >
                                        {interviewStatuses.map((status) => (
                                            <option
                                                key={status}
                                                value={status}
                                            >
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Meeting link */}
                            <div className="space-y-2">
                                <Label htmlFor="meetingLink">
                                    Meeting Link
                                </Label>

                                <Input
                                    id="meetingLink"
                                    type="url"
                                    name="meetingLink"
                                    placeholder="https://meet.google.com/..."
                                    value={formData.meetingLink}
                                    onChange={handleChange}
                                    maxLength={2048}
                                />
                            </div>

                            {/* Location */}
                            <div className="space-y-2">
                                <Label htmlFor="location">
                                    Location
                                </Label>

                                <Input
                                    id="location"
                                    name="location"
                                    placeholder="Office address"
                                    value={formData.location}
                                    onChange={handleChange}
                                    maxLength={300}
                                />
                            </div>

                            {/* Notes */}
                            <div className="space-y-2">
                                <Label htmlFor="notes">
                                    Preparation Notes
                                </Label>

                                <textarea
                                    id="notes"
                                    name="notes"
                                    placeholder="Topics to revise, questions to prepare..."
                                    value={formData.notes}
                                    onChange={handleChange}
                                    maxLength={5000}
                                    className={textareaClass}
                                />
                            </div>

                            {/* Feedback */}
                            <div className="space-y-2">
                                <Label htmlFor="feedback">
                                    Interview Feedback
                                </Label>

                                <textarea
                                    id="feedback"
                                    name="feedback"
                                    placeholder="Questions asked, performance, areas to improve..."
                                    value={formData.feedback}
                                    onChange={handleChange}
                                    maxLength={5000}
                                    className={textareaClass}
                                />
                            </div>
                        </fieldset>
                    </div>

                    {/* Fixed footer */}
                    <div className="max-h-[45dvh] shrink-0 space-y-3 overflow-y-auto border-t bg-background px-6 py-4">
                        {error && (
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {error}
                            </p>
                        )}

                        {overlaps.length > 0 ? (
                            <div
                                role="alert"
                                className="space-y-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900"
                            >
                                <div className="flex items-center gap-2 font-medium">
                                    <AlertTriangle className="size-4" />
                                    Scheduling conflict
                                </div>

                                {overlaps.map((item) => (
                                    <div
                                        key={item.id}
                                        className="text-xs"
                                    >
                                        <p className="font-semibold">
                                            {item.company} — {item.title}
                                        </p>

                                        <p>
                                            {formatInterviewDate(item.scheduledAt)}
                                            {" · "}
                                            {formatInterviewTime(item.scheduledAt)}
                                            {" · "}
                                            {item.duration} min
                                        </p>
                                    </div>
                                ))}

                                <div className="flex flex-wrap justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={submitting}
                                        onClick={() => setOverlaps([])}
                                    >
                                        Go back
                                    </Button>

                                    <Button
                                        type="button"
                                        disabled={submitting}
                                        onClick={() => saveInterview(true)}
                                    >
                                        {submitting
                                            ? "Saving..."
                                            : "Schedule anyway"}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-wrap justify-end gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={onClose}
                                    disabled={submitting}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="submit"
                                    disabled={submitting}
                                >
                                    {submitting && (
                                        <LoaderCircle className="mr-2 size-4 animate-spin" />
                                    )}

                                    {isEditing
                                        ? "Save Changes"
                                        : "Schedule Interview"}
                                </Button>
                            </div>
                        )}
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}

export default InterviewForm;