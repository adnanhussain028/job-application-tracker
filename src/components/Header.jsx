import { useState } from "react";
import { Search, Bell, ChevronDown, Menu } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from "@/components/ui/sheet";
import Sidebar from "@/components/Sidebar";

function Header() {
    const [open, setOpen] = useState(false);
    return (
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-3 sm:h-20 sm:px-6 lg:px-8">
            {/* Mobile navigation */}
            <div className="flex shrink-0 items-center gap-3 lg:hidden">
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetTrigger
                        render={
                            <Button variant="ghost" size="icon" aria-label="Open navigation">
                                <Menu className="size-5" />
                            </Button>
                        }
                    />

                    <SheetContent
                        side="left"
                        className="w-64 border-0 bg-zinc-950 p-0 text-zinc-100"
                    >
                        <Sidebar onNavigate={() => setOpen(false)} />

                    </SheetContent>
                </Sheet>
            </div>

            {/* Page title */}
            <div className="min-w-0 flex-1">
                <h1 className="truncate whitespace-nowrap text-sm font-semibold tracking-tight sm:text-xl">
                    Job Application Tracker
                </h1>
                <p className=" text-sm text-muted-foreground sm:block">
                    Manage your job search in one place.
                </p>
            </div>

            {/* Header actions */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-3">
                <Button variant="ghost" size="icon" aria-label="Search">
                    <Search className="size-5" />
                </Button>

                <Button variant="ghost" size="icon" aria-label="Notifications">
                    <Bell className="size-5" />
                </Button>

                <div className="mx-2 h-8 w-px bg-border"></div>

                {/* User profile */}
                <div className="flex items-center gap-3">
                    <Avatar className="size-9">
                        <AvatarFallback className="bg-zinc-900 text-white">
                            A
                        </AvatarFallback>
                    </Avatar>

                    <div className="hidden sm:block">
                        <p className="text-sm font-medium">Adnan</p>
                        <p className="text-xs text-muted-foreground">Job Seeker</p>
                    </div>

                    <ChevronDown className="size-4 text-muted-foreground" />
                </div>
            </div>
        </header>
    )
}

export default Header;
