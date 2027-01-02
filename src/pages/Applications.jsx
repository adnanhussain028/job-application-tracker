import SimilarApplicationDialog from "@/components/applications/SimilarApplicationDialog";
import { useState, useEffect } from "react";

import { useLocation, useNavigate } from "react-router-dom";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  LoaderCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  BriefcaseBusiness,
  SearchX,
} from "lucide-react";

import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from "@/api/applications.api.js";

import useDebounce from "@/hooks/useDebounce";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

import ApplicationTableSkeleton from "@/components/applications/ApplicationTableSkeleton";

const statusStyles = {
  Applied: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  Interview: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  Rejected: "bg-red-500/10 text-red-600 border-red-500/20",
  Offer: "bg-green-500/10 text-green-600 border-green-500/20",
};

const initialFormData = {
  company: "",
  position: "",
  location: "",
  status: "Applied",
  appliedDate: "",
  jobUrl: "",
};

function formatDate(dateString) {
  if (!dateString) return "—";

  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(dateString));
}

function getChangedFields(originalData, currentData) {
  const changedFields = {};

  Object.keys(currentData).forEach((key) => {
    if (currentData[key] !== originalData[key]) {
      changedFields[key] = currentData[key];
    }
  });

  return changedFields;
}

function SortableHeader({ label, field, sortBy, order, onSort, disabled }) {  //props
  const isActive = sortBy === field;

  return (
    <TableHead
      aria-sort={
        isActive ? (order === "asc" ? "ascending" : "descending") : "none"
      }
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        disabled={disabled}
        className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap font-medium transition-colors hover:text-foreground disabled:opacity-50"
      >
        {label}

        {!isActive ? (
          <ArrowUpDown className="size-4 text-muted-foreground" />
        ) : order === "asc" ? (
          <ArrowUp className="size-4 text-foreground" />
        ) : (
          <ArrowDown className="size-4 text-foreground" />
        )}
      </button>
    </TableHead>
  );
}

function Applications() {
  const [similarWarning, setSimilarWarning] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalApplications, setTotalApplications] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const debouncedSearch = useDebounce(searchQuery, 400);

  const location = useLocation();
  const navigate = useNavigate();

  const [isSheetOpen, setIsSheetOpen] = useState(
    location.state?.openForm === true
  );
  const [formData, setFormData] = useState( initialFormData );

  const [editingApplicationId, setEditingApplicationId] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [originalFormData, setOriginalFormData] = useState(null);

  const [applicationToDelete, setApplicationToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    // Wait until the search debounce finishes
    if (searchQuery !== debouncedSearch) return;

    const controller = new AbortController();

    const fetchApplications = async () => {
      try {
        const params = {
          page,
          limit,
          sortBy,
          order,
        };

        if (debouncedSearch.trim()) {
          params.search = debouncedSearch.trim();
        }

        if (statusFilter !== "All") {
          params.status = statusFilter;
        }

        const data = await getApplications(params, controller.signal);

        if (controller.signal.aborted) return;

        const lastPage = Math.max(1, data.pagination.totalPages);

        // Handle deletion of the last record on a page
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setApplications(data.applications);
        setTotalApplications(data.pagination.total);
        setTotalPages(data.pagination.totalPages);
        setError("");
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error.response?.data?.message ||
            "Unable to fetch applications. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchApplications();

    return () => {
      controller.abort();
    };
  }, [
    searchQuery,
    debouncedSearch,
    statusFilter,
    page,
    limit,
    sortBy,
    order,
    refreshKey,
  ]);

  useEffect(() => {
      if (location.state?.openForm) {
          navigate(
              {
                  pathname: location.pathname,
                  search: location.search,
                  hash: location.hash,
              },
              {
                  replace: true,
                  state: null,
              }
          );
      }
  }, [location, navigate]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event, confirmSimilar = false) => {
    event.preventDefault();

    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      setFormError("");

      if (editingApplicationId !== null) {
        //Identify modified fields
        const changedFields = getChangedFields(originalFormData, formData);

        //prevent unnecessary API requests
        if (Object.keys(changedFields).length === 0) {
          setFormError("No changes detected.");
          return;
        }

        //update application in PostgreSQL
        await updateApplication(editingApplicationId, changedFields, confirmSimilar);

        toast.success("Application updated successfully", {
          description: `${formData.position} at ${formData.company}`,
        });
      } else {
        // Create application in PostgreSQL
        await createApplication(formData, confirmSimilar);
        setPage(1);

        toast.success("Application created successfully", {
          description: `${formData.position} at ${formData.company}`,
        });
      }

      refreshApplications();

      resetForm();
      setIsSheetOpen(false);
    } catch (error) {
      const conflict = error.response?.data;
      if (conflict?.code === "SIMILAR_APPLICATION" && !confirmSimilar) {
        setSimilarWarning(conflict);
        return;
      }
      setSimilarWarning(null);
      setFormError(
        error.response?.data?.errors?.[0]?.message ||
          error.response?.data?.message ||
          "Unable to save application. Please try again later.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (application) => {
    setFormError("");
    setEditingApplicationId(application.id);

    const applicationData = {
      company: application.company,
      position: application.position,
      location: application.location ?? "",
      status: application.status,
      appliedDate: application.appliedDate
        ? application.appliedDate.slice(0, 10)
        : "",
      jobUrl: application.jobUrl || "",
    };

    setFormData(applicationData);
    setOriginalFormData(applicationData);

    setIsSheetOpen(true);
  };

  const handleDelete = async () => {
    if (!applicationToDelete || isDeleting) return;

    try {
      setIsDeleting(true);
      setDeleteError("");

      await deleteApplication(applicationToDelete.id);

      toast.success("Application deleted successfully", {
          description: `${applicationToDelete.position} at ${applicationToDelete.company}`,
        });

      setApplicationToDelete(null);

      refreshApplications();
    } catch (error) {
      setDeleteError(
        error.response?.data?.message ||
          "Unable to delete application. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const resetForm = () => {
    setSimilarWarning(null);
    setFormData(initialFormData);
    setOriginalFormData(null);
    setEditingApplicationId(null);
    setFormError("");
  };

  const refreshApplications = () => {
    setLoading(true);
    setError("");
    setRefreshKey((prev) => prev + 1);
  };

  const handleSort = (field) => {
    setLoading(true);
    setError("");

    if (sortBy === field) {
      setOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setOrder("asc");
    }

    setPage(1);
  };

  const handlePageChange = (newPage) => {
    if (
        newPage < 1 ||
        newPage > totalPages ||
        newPage === page ||
        loading
    ) {
        return;
    }

    setLoading(true);
    setError("");
    setPage(newPage);
  };

  const handleLimitChange = (value) => {
    if (!value || Number(value) === limit) return;

    setLoading(true);
    setError("");
    setLimit(Number(value));
    setPage(1);
  };

  const startRecord =
    totalApplications === 0
        ? 0
        : (page-1)*limit+1;

  const endRecord = Math.min(
    page*limit,
    totalApplications
  );

  const hasActiveFilters =
    Boolean(debouncedSearch.trim()) ||
    statusFilter !== "All";

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Applications
          </h2>
          {loading ? (
            <Skeleton className="mt-2 h-4 w-40"/>
          ) :(
              <p className="mt-1 text-sm text-muted-foreground">
                {totalApplications}{" "}
                {totalApplications === 1 ? "application" : "applications"}{" "}
                {debouncedSearch.trim() || statusFilter !== "All"
                  ? "found"
                  : "tracked"}
              </p>
            )}
          <p className="mt-1 text-sm text-muted-foreground">
            Track and manage all your job applications.
          </p>
        </div>

        <Button
          disabled={loading || Boolean(error)}
          onClick={() => {
            resetForm();
            setIsSheetOpen(true);
          }}
        >
          <Plus className="mr-2 size-4" />
          Add Application
        </Button>
      </div>

      {/* Applications table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base">All Applications</CardTitle>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              {/* Status filter */}
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  if (!value || value === statusFilter) return;

                  setLoading(true);
                  setError("");
                  setStatusFilter(value);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  <SelectItem value="Applied">Applied</SelectItem>
                  <SelectItem value="Interview">Interview</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                  <SelectItem value="Offer">Offer</SelectItem>
                </SelectContent>
              </Select>

              {/* Search input */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  type="text"
                  placeholder="Search applications..."
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-full rounded-md border border-input bg-transparent pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <Table aria-busy={loading}>
              <TableHeader>
                <TableRow>
                  <SortableHeader
                    label="Company"
                    field="company"
                    sortBy={sortBy}
                    order={order}
                    onSort={handleSort}
                    disabled={loading}
                  />
                  <SortableHeader
                    label="Position"
                    field="position"
                    sortBy={sortBy}
                    order={order}
                    onSort={handleSort}
                    disabled={loading}
                  />
                  <SortableHeader
                    label="Location"
                    field="location"
                    sortBy={sortBy}
                    order={order}
                    onSort={handleSort}
                    disabled={loading}
                  />
                  <SortableHeader
                    label="Status"
                    field="status"
                    sortBy={sortBy}
                    order={order}
                    onSort={handleSort}
                    disabled={loading}
                  />
                  <SortableHeader
                    label="Applied Date"
                    field="appliedDate"
                    sortBy={sortBy}
                    order={order}
                    onSort={handleSort}
                    disabled={loading}
                  />
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {/* Loading state */}
                {loading && (
                  <ApplicationTableSkeleton rows={Math.min(limit,5)}/>
                )}

                {/* Error state */}
                {!loading && error && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center">
                      <div className="space-y-3">
                        <p role="alert" className="text-sm text-destructive">
                          {error}
                        </p>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={refreshApplications}
                        >
                          Try again
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {!loading &&
                  !error &&
                  applications.map((application) => (
                    <TableRow key={application.id}>
                      <TableCell className="font-medium">
                        {application.company}
                      </TableCell>
                      <TableCell>{application.position}</TableCell>
                      <TableCell>{application.location ?? "—"}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={statusStyles[application.status]}
                        >
                          {application.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDate(application.appliedDate)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(application)}
                          aria-label="Edit application"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setDeleteError("");
                            setApplicationToDelete(application);
                          }}
                          aria-label={`Delete application at ${application.company}`}
                          className="hover: bg-destructive/10"
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                {!loading && !error && applications.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-64 text-center"
                    >
                      <div className="flex flex-col items-center justify-center gap-3 py-8">

                        <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                          {hasActiveFilters ? (
                            <SearchX className="size-6 text-muted-foreground" />
                          ) : (
                            <BriefcaseBusiness className="size-6 text-muted-foreground" />
                          )}
                        </div>

                        <div className="space-y-1">
                          <h3 className="text-base font-semibold">
                            {hasActiveFilters
                              ? "No matching applications"
                              : "No applications yet"}
                          </h3>

                          <p className="max-w-xs whitespace-normal text-sm text-muted-foreground">
                            {hasActiveFilters
                              ? "Try changing your search or filters."
                              : "Start tracking your job search by adding your first application."}
                          </p>
                        </div>

                        {hasActiveFilters ? (
                          <Button
                            variant="outline"
                            onClick={() => {
                              setSearchQuery("");
                              setStatusFilter("All");
                              setPage(1);
                            }}
                          >
                            Clear filters
                          </Button>
                        ) : (
                          <Button
                            onClick={() => {
                              resetForm();
                              setIsSheetOpen(true);
                            }}
                          >
                            <Plus className="size-4" />
                            Add Application
                          </Button>
                        )}

                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          {/* Pagination */}
            {!error && totalApplications > 0 && (
            <div className="mt-5 flex flex-col gap-4 border-t pt-4 xl:flex-row xl:items-center xl:justify-between">

                {/* Record count */}
                <p className="text-sm text-muted-foreground">
                {loading ? (
                    "Loading applications..."
                ) : (
                    <>
                    Showing{" "}
                    <span className="font-medium text-foreground">
                        {startRecord}–{endRecord}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium text-foreground">
                        {totalApplications}
                    </span>{" "}
                    applications
                    </>
                )}
                </p>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between xl:gap-6">

                {/* Rows per page */}
                <div className="flex items-center gap-2">
                    <span className="whitespace-nowrap text-sm text-muted-foreground">
                    Rows per page
                    </span>

                    <Select
                    value={String(limit)}
                    onValueChange={handleLimitChange}
                    disabled={loading}
                    >
                    <SelectTrigger className="w-20">
                        <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="5">5</SelectItem>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                    </SelectContent>
                    </Select>
                </div>

                {/* Page navigation */}
                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">

                    <span className="whitespace-nowrap text-sm font-medium">
                    Page {page} of {totalPages}
                    </span>

                    <div className="flex items-center gap-1.5">

                    {/* First page */}
                    <Button
                        variant="outline"
                        size="icon"
                        className="hidden size-8 sm:inline-flex"
                        onClick={() => handlePageChange(1)}
                        disabled={loading || page === 1}
                        aria-label="Go to first page"
                    >
                        <ChevronsLeft className="size-4" />
                    </Button>

                    {/* Previous page */}
                    <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={() => handlePageChange(page - 1)}
                        disabled={loading || page === 1}
                        aria-label="Go to previous page"
                    >
                        <ChevronLeft className="size-4" />
                    </Button>

                    {/* Next page */}
                    <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={() => handlePageChange(page + 1)}
                        disabled={loading || page >= totalPages}
                        aria-label="Go to next page"
                    >
                        <ChevronRight className="size-4" />
                    </Button>

                    {/* Last page */}
                    <Button
                        variant="outline"
                        size="icon"
                        className="hidden size-8 sm:inline-flex"
                        onClick={() => handlePageChange(totalPages)}
                        disabled={loading || page >= totalPages}
                        aria-label="Go to last page"
                    >
                        <ChevronsRight className="size-4" />
                    </Button>

                    </div>
                </div>
                </div>
            </div>
            )}
        </CardContent>
      </Card>

      {/*sheet*/}
      <Sheet
        open={isSheetOpen}
        onOpenChange={(open) => {
          if (isSubmitting) return;

          setIsSheetOpen(open);

          if (!open) {
            resetForm();
          }
        }}
      >
        <SheetContent side="right" className="max-h-dvh overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editingApplicationId !== null
                ? "Edit Application"
                : "Add Application"}
            </SheetTitle>
            <SheetDescription>
              {editingApplicationId !== null
                ? "Update your existing application details."
                : "Enter the details of the job you're applying for."}
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="space-y-4 px-4 pb-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Company</label>
              <input
                name="company"
                value={formData.company}
                onChange={handleInputChange}
                placeholder="e.g. Google"
                className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Position</label>
              <input
                name="position"
                value={formData.position}
                onChange={handleInputChange}
                placeholder="e.g. Software Engineer"
                className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Location</label>
              <input
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="e.g. Bangalore"
                className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Application Date</label>
              <input
                type="date"
                name="appliedDate"
                value={formData.appliedDate}
                onChange={handleInputChange}
                className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Job URL</label>
              <input
                type="url"
                name="jobUrl"
                value={formData.jobUrl}
                onChange={handleInputChange}
                placeholder="https://company.com/careers/job"
                className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>

              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData((prevData) => ({
                    ...prevData,
                    status: value,
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="Applied">Applied</SelectItem>
                  <SelectItem value="Interview">Interview</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                  <SelectItem value="Offer">Offer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
              >
                {formError}
              </div>
            )}
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />
                  Saving...
                </>
              ) : editingApplicationId !== null ? (
                "Update Application"
              ) : (
                "Save Application"
              )}
            </Button>
          </form>

          <SimilarApplicationDialog
            warning={similarWarning}
            formData={formData}
            editing={editingApplicationId !== null}
            pending={isSubmitting}
            onCancel={() => setSimilarWarning(null)}
            onConfirm={(event) => handleSubmit(event, true)}
          />
        </SheetContent>
      </Sheet>

      {/*Delete confirmation dialog */}
      <AlertDialog
        open={applicationToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setApplicationToDelete(null);
            setDeleteError("");
          }
        }}
      >
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            {/* Delete icon */}
            <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10">
              <Trash2 className="size-6 text-destructive" />
            </div>

            <AlertDialogTitle>Delete application?</AlertDialogTitle>

            <AlertDialogDescription className="leading-relaxed">
              Are you sure you want to delete your application for{" "}
              <span className="font-semibold text-foreground">
                {applicationToDelete?.position}
              </span>{" "}
              at{" "}
              <span className="font-semibold text-foreground">
                {applicationToDelete?.company}
              </span>
              ? All interviews associated with this application,
                including their preparation notes and feedback,
                will also be permanently deleted. This action
                cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Error message */}
          {deleteError && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {deleteError}
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>

            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              {isDeleting ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="size-4" />
                  Delete application
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default Applications;
