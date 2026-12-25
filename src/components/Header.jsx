import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  Settings,
  LogOut,
  LoaderCircle,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import Sidebar from "@/components/Sidebar";
import useAuth from "@/hooks/useAuth";

function Header() {
  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "U";

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setLogoutError("");
      setIsLoggingOut(true);

      await logout();
    } catch (error) {
      setLogoutError(
        error.response?.data?.message ||
          "Unable to log out. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-3 sm:h-20 sm:px-6 lg:px-8">
        {/* Mobile navigation */}
        <div className="flex shrink-0 items-center gap-3 lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation"
                >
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
          <h1 className="truncate text-sm font-semibold tracking-tight sm:text-xl">
            Job Application Tracker
          </h1>

          <p className="hidden text-sm text-muted-foreground sm:block">
            Manage your job search in one place.
          </p>
        </div>

        {/* Header actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <Button variant="ghost" size="icon" aria-label="Search">
            <Search className="size-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Notifications"
          >
            <Bell className="size-5" />
          </Button>

          <div className="mx-2 h-8 w-px bg-border" />

          {/* User profile dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  disabled={isLoggingOut}
                  aria-label={
                    isLoggingOut ? "Logging out" : "Open user menu"
                  }
                  className="h-auto gap-3 rounded-xl p-1.5"
                >
                  <Avatar className="size-9">
                    <AvatarFallback className="bg-zinc-900 text-sm font-medium text-white">
                      {isLoggingOut ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        initials
                      )}
                    </AvatarFallback>
                  </Avatar>

                  <div className="hidden text-left sm:block">
                    <p className="max-w-36 truncate text-sm font-medium">
                      {user?.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Job Seeker
                    </p>
                  </div>

                  <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
                </Button>
              }
            />

            <DropdownMenuContent
              align="end"
              className="w-64 max-w-[calc(100vw-2rem)] p-2"
            >
              {/* Account information */}
              <div className="flex items-center gap-3 px-2 py-3">
                <Avatar className="size-10 shrink-0">
                  <AvatarFallback className="bg-zinc-900 font-medium text-white">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {user?.name}
                  </p>

                  <p className="truncate text-xs text-muted-foreground">
                    {user?.email}
                  </p>
                </div>
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => navigate("/settings")}
                className="cursor-pointer gap-2 py-2.5"
              >
                <Settings className="size-4" />
                Settings
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={handleLogout}
                disabled={isLoggingOut}
                variant="destructive"
                className="cursor-pointer gap-2 py-2.5"
              >
                <LogOut className="size-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {logoutError && (
        <div
          role="alert"
          className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          {logoutError}
        </div>
      )}
    </>
  );
}

export default Header;