import { useEffect, useState } from "react";

import { Search, Check, LoaderCircle } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { getApplications } from "@/api/applications.api";

import useDebounce from "@/hooks/useDebounce";

function ApplicationPicker({ selected, onSelect }) {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [applications, setApplications] = useState([]);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [retryCount, setRetryCount] = useState(0);

    const debouncedSearch = useDebounce(search, 400);

    useEffect(() => {
        if (search !== debouncedSearch) return;

        const controller = new AbortController();

        const fetchApplications = async () => {
            try {
                const params = {
                    page,
                    limit: 10,
                    sortBy: "createdAt",
                    order: "desc",
                };

                if (debouncedSearch.trim()) {
                    params.search = debouncedSearch.trim();
                }

                const data = await getApplications(
                    params,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                setApplications(data.applications);
                setTotalPages(data.pagination.totalPages);
                setError("");

            } catch {
                if (!controller.signal.aborted) {
                    setError("Unable to load applications.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchApplications();

        return () => controller.abort();
    }, [search, debouncedSearch, page, retryCount]);

    const changePage = (newPage) => {
        setLoading(true);
        setError("");
        setPage(newPage);
    };

    return (
        <div className="space-y-3">
            {selected && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                    <div className="flex items-center gap-2">
                        <Check className="size-4 shrink-0 text-emerald-600" />

                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-emerald-900">
                                {selected.company}
                            </p>

                            <p className="truncate text-xs text-emerald-700">
                                {selected.position}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="relative">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                    value={search}
                    maxLength={100}
                    placeholder="Search company or position..."
                    aria-label="Search applications"
                    className="pl-9"
                    onChange={(event) => {
                        setSearch(event.target.value);
                        setPage(1);
                        setLoading(true);
                        setError("");
                    }}
                />
            </div>

            <div className="max-h-48 overflow-y-auto rounded-lg border">
                {loading ? (
                    <div className="flex items-center justify-center py-6">
                        <LoaderCircle className="size-5 animate-spin" />
                    </div>
                ) : error ? (
                    <div className="space-y-2 p-4 text-center">
                        <p className="text-sm text-destructive">
                            {error}
                        </p>

                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                                setLoading(true);
                                setRetryCount((prev) => prev + 1);
                            }}
                        >
                            Retry
                        </Button>
                    </div>
                ) : applications.length === 0 ? (
                    <p className="p-4 text-center text-sm text-muted-foreground">
                        No applications found.
                    </p>
                ) : (
                    applications.map((application) => (
                        <button
                            type="button"
                            key={application.id}
                            aria-pressed={selected?.id === application.id}
                            onClick={() => onSelect(application)}
                            className={`flex w-full items-center justify-between gap-2 border-b p-3 text-left last:border-b-0 hover:bg-muted ${
                                selected?.id === application.id
                                    ? "bg-muted"
                                    : ""
                            }`}
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">
                                    {application.company}
                                </p>

                                <p className="truncate text-xs text-muted-foreground">
                                    {application.position}
                                </p>

                                <p className="truncate text-xs text-muted-foreground">
                                    {application.location || "Location unspecified"}
                                    {" · "}
                                    {application.appliedDate
                                        ? new Date(
                                              application.appliedDate
                                          ).toLocaleDateString("en-IN", {
                                              timeZone: "UTC",
                                          })
                                        : "No date"}
                                </p>
                            </div>

                            {selected?.id === application.id && (
                                <Check className="size-4 shrink-0" />
                            )}
                        </button>
                    ))
                )}
            </div>

            {totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={page === 1 || loading}
                        onClick={() => changePage(page - 1)}
                    >
                        Previous
                    </Button>

                    <span className="text-xs text-muted-foreground">
                        {page} / {totalPages}
                    </span>

                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={page >= totalPages || loading}
                        onClick={() => changePage(page + 1)}
                    >
                        Next
                    </Button>
                </div>
            )}
        </div>
    );
}

export default ApplicationPicker;