import { useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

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


const statusStyles = {
    Applied: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    Interview: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    Rejected: "bg-red-500/10 text-red-600 border-red-500/20",
    Offer: "bg-green-500/10 text-green-600 border-green-500/20",
};

function formatDate(dateString) {
    if (!dateString) return "_";

    return new Intl.DateTimeFormat("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(`${dateString}T00:00:00`));
}

function Applications() {
    const [applications, setApplications] = useState([
        {
            id: 1,
            company: "Google",
            position: "Software Engineer",
            location: "Bangalore",
            status: "Interview",
            appliedDate: "2026-12-10",
        },
        {
            id: 2,
            company: "Nvidia",
            position: "Software Engineer",
            location: "Bangalore",
            status: "Applied",
            appliedDate: "2026-12-10",
        },
        {
            id: 3,
            company: "Meta",
            position: "Software Engineer",
            location: "Bangalore",
            status: "Rejected",
            appliedDate: "2026-12-10",
        },
        {
            id: 4,
            company: "Adobe",
            position: "Software Engineer",
            location: "Bangalore",
            status: "Offer",
            appliedDate: "2026-12-10",
        },
        {
            id: 5,
            company: "Oracle",
            position: "Software Engineer",
            location: "Bangalore",
            status: "Applied",
            appliedDate: "2026-12-10",
        },
    ]);

    const [searchQuery, setSearchQuery] = useState(" ");
    const [statusFilter, setStatusFilter] = useState("All");
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [formData, setFormData] = useState({
        company: "",
        position: "",
        location: "",
        status: "Applied",
        appliedData: "",
        jobUrl: "",
    });

    const [editingApplicationId, setEditingApplicationId] = useState(null);

    const handleInputChange = (event) => {
        const {name , value} = event.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const filteredApplications = applications.filter((application) => {
        const query = searchQuery.toLowerCase();

        const matchesSearch = 
            application.company.toLowerCase().includes(query) ||
            application.position.toLowerCase().includes(query) ||
            application.location.toLowerCase().includes(query) ||
            application.status.toLowerCase().includes(query);

        const matchesStatus = 
            statusFilter === "All" || application.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const handleSubmit = (event) => {
        event.preventDefault();

        if(editingApplicationId != null){
            //Update existing application
            setApplications((prevApplications) =>
                prevApplications.map((application) =>
                    application.id === editingApplicationId
                        ? { ...application, ...formData }
                        : application
                )
            );
        } else {
            // Add new Application
            const newApplication = {
                id: Date.now(),
                ...formData,
            };

            setApplications((prevApplications) => [
                ...prevApplications,
                newApplication,
            ]);
        }

        // Reset form
        setFormData({
            company: "",
            position: "",
            location: "",
            status: "Applied",
            appliedData: "",
            jobUrl: "",
        });

        setEditingApplicationId(null);
        setIsSheetOpen(false);
    };

    const handleEdit = (application) => {
        setEditingApplicationId(application.id);

        setFormData({
            company: application.company,
            position: application.position,
            location: application.position,
            status: application.status,
            appliedData: application.appliedDate
                ? new Date(application.appliedDate).toISOString().slice(0,10)
                : "",
            jobUrl: application.jobUrl || "",
        });

        setIsSheetOpen(true);
    };

    const handleDelete = (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this application?"
        );

        if(!confirmed) return;

        setApplications((prevApplications) => 
            prevApplications.filter((application) => application.id !== id)
        );
    };

    return (
        <div className="space-y-6">
            {/* Page Heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Applications
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {applications.length} applications tracked
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Track and manage all your job applications.
                    </p>
                </div>

                <Button onClick={() => setIsSheetOpen(true)}>
                    <Plus className="mr-2 size-4" />
                    Add Application
                </Button>
            </div>

            {/* Applications table */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <CardTitle className="text-base">
                            All Applications
                        </CardTitle>
                        
                        
                        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                        {/* Status filter */}
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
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
                            onChange={(event) => setSearchQuery(event.target.value)}
                            className="h-9 w-full rounded-md border border-input bg-transparent pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                            />
                        </div>
                        </div>

                    </div>
                </CardHeader>

                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Company</TableHead>
                                    <TableHead>Position</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Applied Date</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {filteredApplications.map((application) => (
                                    <TableRow key={application.id}>
                                        <TableCell className="font-medium">
                                            {application.company}
                                        </TableCell>
                                        <TableCell>{application.position}</TableCell>
                                        <TableCell>{application.location}</TableCell>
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
                                                <Pencil className="size-4"/>

                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDelete(application.id)}
                                                aria-label="Delete application"
                                            >
                                                <Trash2 className="size-4 text-destructive"/>

                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {filteredApplications.length ===0 && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="h-24 text-center text-muted-foreground"
                                        >
                                            No applications found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
            

            {/*sheet*/}
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent side="right" className="max-h-dvh overflow-y-auto">
                    <SheetHeader>
                    <SheetTitle>Add Application</SheetTitle>
                        <SheetDescription>
                            Enter the details of the job you're applying for.
                        </SheetDescription>
                    </SheetHeader>

                    <form onSubmit={handleSubmit} className="space-y-4 px-4">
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
                    <Button type="submit" className="w-full">
                        Save Application
                    </Button>
                    </form>
                </SheetContent>
            </Sheet>
        </div>
    );
}

export default Applications;