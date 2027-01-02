import { useEffect, useState } from "react";

import {
    Plus,
    Search,
    CalendarDays,
    Trash2,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    Card,
    CardContent,
} from "@/components/ui/card";

import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
} from "@/components/ui/alert-dialog";

import InterviewForm from "@/components/interviews/InterviewForm";
import InterviewCard from "@/components/interviews/InterviewCard";
import InterviewSkeleton from "@/components/interviews/InterviewSkeleton";

import {
    getInterviews,
    deleteInterview,
} from "@/api/interviews.api";

import {
    interviewTypes,
    interviewModes,
    interviewStatuses,
    getInterviewError,
} from "@/lib/interviewUtils";

import useDebounce from "@/hooks/useDebounce";

const filterClass =
    "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

function Interviews() {
    // Interview records
    const [interviews, setInterviews] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Search and filters
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [type, setType] = useState("");
    const [mode, setMode] = useState("");
    const [order, setOrder] = useState("asc");

    const debouncedSearch = useDebounce(search, 400);

    // Pagination
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(6);

    const [totalPages, setTotalPages] = useState(0);
    const [total, setTotal] = useState(0);

    // Refresh
    const [refreshKey, setRefreshKey] = useState(0);

    // Create and edit
    const [formOpen, setFormOpen] = useState(false);

    const [editingInterview, setEditingInterview] =
        useState(null);

    // Delete
    const [interviewToDelete, setInterviewToDelete] =
        useState(null);

    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    // Fetch interviews
    useEffect(() => {
        if (search !== debouncedSearch) return;

        const controller = new AbortController();

        const fetchInterviews = async () => {
            try {
                const params = {
                    page,
                    limit,
                    order,
                };

                if (debouncedSearch.trim()) {
                    params.search = debouncedSearch.trim();
                }

                if (status) params.status = status;
                if (type) params.type = type;
                if (mode) params.mode = mode;

                const data = await getInterviews(
                    params,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                const lastPage = Math.max(
                    1,
                    data.pagination.totalPages
                );

                if (page > lastPage) {
                    setPage(lastPage);
                    return;
                }

                setInterviews(data.interviews);
                setTotal(data.pagination.total);
                setTotalPages(data.pagination.totalPages);

                setError("");
                setLoading(false);

            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(getInterviewError(error));
                    setLoading(false);
                }
            }
        };

        fetchInterviews();

        return () => controller.abort();

    }, [
        search,
        debouncedSearch,
        status,
        type,
        mode,
        order,
        page,
        limit,
        refreshKey,
    ]);

    const refreshInterviews = () => {
        setLoading(true);
        setError("");
        setRefreshKey((prev) => prev + 1);
    };

    const handleFilterChange = (setter, value) => {
        setter(value);
        setPage(1);
        setLoading(true);
        setError("");
    };

    const clearFilters = () => {
        setSearch("");
        setStatus("");
        setType("");
        setMode("");
        setOrder("asc");
        setPage(1);

        refreshInterviews();
    };

    const handlePageChange = (newPage) => {
        if (
            newPage < 1 ||
            newPage > totalPages ||
            newPage === page
        ) {
            return;
        }

        setLoading(true);
        setError("");
        setPage(newPage);
    };

    const openCreateForm = () => {
        setEditingInterview(null);
        setFormOpen(true);
    };

    const openEditForm = (interview) => {
        setEditingInterview(interview);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditingInterview(null);
    };

    const handleSaveSuccess = () => {
        closeForm();
        refreshInterviews();
    };

    const handleDelete = async () => {
        if (!interviewToDelete || deleting) return;

        try {
            setDeleting(true);
            setDeleteError("");

            await deleteInterview(interviewToDelete.id);

            toast.success("Interview deleted successfully");

            setInterviewToDelete(null);

            refreshInterviews();

        } catch (error) {
            setDeleteError(getInterviewError(error));

        } finally {
            setDeleting(false);
        }
    };

    const hasFilters = Boolean(
        search.trim() || status || type || mode
    );

    const startRecord =
        total === 0 ? 0 : (page - 1) * limit + 1;

    const endRecord = Math.min(page * limit, total);

    return (
        <div className="space-y-8">
            {/* Page header */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Interviews
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Schedule, prepare for and manage your interviews.
                    </p>
                </div>

                <Button onClick={openCreateForm}>
                    <Plus className="mr-2 size-4" />
                    Schedule Interview
                </Button>
            </section>

            {/* Search and filters */}
            <Card>
                <CardContent className="space-y-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <h3 className="text-lg font-semibold">
                            All Interviews
                        </h3>

                        <div className="relative w-full sm:w-72">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                            <Input
                                value={search}
                                maxLength={150}
                                placeholder="Search interviews..."
                                aria-label="Search interviews"
                                className="pl-9"
                                onChange={(event) =>
                                    handleFilterChange(
                                        setSearch,
                                        event.target.value
                                    )
                                }
                            />
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <select
                            aria-label="Filter by status"
                            value={status}
                            className={filterClass}
                            onChange={(event) =>
                                handleFilterChange(
                                    setStatus,
                                    event.target.value
                                )
                            }
                        >
                            <option value="">All statuses</option>

                            {interviewStatuses.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Filter by type"
                            value={type}
                            className={filterClass}
                            onChange={(event) =>
                                handleFilterChange(
                                    setType,
                                    event.target.value
                                )
                            }
                        >
                            <option value="">All types</option>

                            {interviewTypes.map((item) => (
                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Filter by mode"
                            value={mode}
                            className={filterClass}
                            onChange={(event) =>
                                handleFilterChange(
                                    setMode,
                                    event.target.value
                                )
                            }
                        >
                            <option value="">All modes</option>

                            {interviewModes.map((item) => (
                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Sort by scheduled date"
                            value={order}
                            className={filterClass}
                            onChange={(event) =>
                                handleFilterChange(
                                    setOrder,
                                    event.target.value
                                )
                            }
                        >
                            <option value="asc">
                                Earliest first
                            </option>

                            <option value="desc">
                                Latest first
                            </option>
                        </select>
                    </div>

                    {hasFilters && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={clearFilters}
                        >
                            Clear filters
                        </Button>
                    )}
                </CardContent>
            </Card>

            {/* Interview records */}
            {loading ? (
                <InterviewSkeleton />
            ) : error ? (
                <Card>
                    <CardContent className="flex min-h-64 flex-col items-center justify-center text-center">
                        <AlertCircle className="mb-3 size-8 text-destructive" />

                        <h3 className="font-semibold">
                            Unable to load interviews
                        </h3>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {error}
                        </p>

                        <Button
                            variant="outline"
                            className="mt-4"
                            onClick={refreshInterviews}
                        >
                            <RefreshCw className="mr-2 size-4" />
                            Try again
                        </Button>
                    </CardContent>
                </Card>
            ) : interviews.length === 0 ? (
                <Card>
                    <CardContent className="flex min-h-72 flex-col items-center justify-center text-center">
                        <div className="mb-4 rounded-full bg-muted p-4">
                            <CalendarDays className="size-7 text-muted-foreground" />
                        </div>

                        <h3 className="text-lg font-semibold">
                            {hasFilters
                                ? "No matching interviews"
                                : "No interviews yet"}
                        </h3>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {hasFilters
                                ? "Try changing your search or filters."
                                : "Schedule your first interview to get started."}
                        </p>

                        <Button
                            className="mt-5"
                            onClick={
                                hasFilters
                                    ? clearFilters
                                    : openCreateForm
                            }
                        >
                            {hasFilters ? (
                                "Clear filters"
                            ) : (
                                <>
                                    <Plus className="mr-2 size-4" />
                                    Schedule Interview
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <>
                    <section className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {interviews.map((interview) => (
                            <InterviewCard
                                key={interview.id}
                                interview={interview}
                                onEdit={openEditForm}
                                onDelete={(item) => {
                                    setDeleteError("");
                                    setInterviewToDelete(item);
                                }}
                            />
                        ))}
                    </section>

                    {/* Pagination */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-muted-foreground">
                            Showing {startRecord}–{endRecord} of {total} interviews
                        </p>

                        <div className="flex flex-wrap items-center gap-3">
                            <select
                                aria-label="Interviews per page"
                                value={limit}
                                className="h-9 rounded-lg border bg-background px-2 text-sm"
                                onChange={(event) =>
                                    handleFilterChange(
                                        setLimit,
                                        Number(event.target.value)
                                    )
                                }
                            >
                                <option value={6}>6 per page</option>
                                <option value={12}>12 per page</option>
                                <option value={24}>24 per page</option>
                            </select>

                            <Button
                                variant="outline"
                                size="icon"
                                aria-label="Previous page"
                                disabled={page <= 1}
                                onClick={() =>
                                    handlePageChange(page - 1)
                                }
                            >
                                <ChevronLeft className="size-4" />
                            </Button>

                            <span className="text-sm">
                                {page} / {totalPages}
                            </span>

                            <Button
                                variant="outline"
                                size="icon"
                                aria-label="Next page"
                                disabled={page >= totalPages}
                                onClick={() =>
                                    handlePageChange(page + 1)
                                }
                            >
                                <ChevronRight className="size-4" />
                            </Button>
                        </div>
                    </div>
                </>
            )}

            {/* Interview form */}
            {formOpen && (
                <InterviewForm
                    key={editingInterview?.id ?? "create"}
                    interview={editingInterview}
                    onClose={closeForm}
                    onSuccess={handleSaveSuccess}
                />
            )}

            {/* Delete confirmation */}
            <AlertDialog
                open={Boolean(interviewToDelete)}
                onOpenChange={(open) => {
                    if (!open && !deleting) {
                        setInterviewToDelete(null);
                        setDeleteError("");
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <div className="mb-2 flex size-11 items-center justify-center rounded-full bg-red-100">
                            <Trash2 className="size-5 text-red-600" />
                        </div>

                        <AlertDialogTitle>
                            Delete interview?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            Are you sure you want to delete{" "}
                            <strong>
                                {interviewToDelete?.title}
                            </strong>{" "}
                            at{" "}
                            <strong>
                                {interviewToDelete?.application.company}
                            </strong>
                            ? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    {deleteError && (
                        <p
                            role="alert"
                            className="text-sm text-destructive"
                        >
                            {deleteError}
                        </p>
                    )}

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>
                            Cancel
                        </AlertDialogCancel>

                        <Button
                            variant="destructive"
                            disabled={deleting}
                            onClick={handleDelete}
                        >
                            {deleting && (
                                <LoaderCircle className="mr-2 size-4 animate-spin" />
                            )}

                            {deleting
                                ? "Deleting..."
                                : "Delete interview"}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

export default Interviews;