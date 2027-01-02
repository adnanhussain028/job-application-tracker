import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    BriefcaseBusiness,
    ChartNoAxesCombined,
    Settings,
    Briefcase,
    CalendarDays,
} from "lucide-react";

const navItems = [
    {
        name: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
    },
    {
        name: "Applications",
        path: "/applications",
        icon: BriefcaseBusiness,
    },
    {
    name: "Interviews",
    path: "/interviews",
    icon: CalendarDays,
    },
    {
        name: "Analytics",
        path: "/analytics",
        icon: ChartNoAxesCombined,
    },
    {
        name: "Settings",
        path: "/settings",
        icon: Settings,
    },
];

function Sidebar({ onNavigate }) {
    return (
        <aside className="flex h-full w-64 shrink-0 flex-col bg-zinc-950 px-4 py-6 text-zinc-100">
            {/* Brand */}
            <div className="mb-10 flex items-center gap-3 px-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-zinc-950">
                    <Briefcase size={20} />
                </div>

                <span className="text-xl font-semibold tracking-tight">
                    JobTrack
                </span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1">
                <p className="mb-3 px-3 text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Workspace
                </p>

                {navItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/"}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                    isActive
                                        ? "bg-zinc-800 text-white"
                                        : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                                }`
                            }
                        >
                            <Icon size={18} />
                            {item.name}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="border-t border-zinc-800 pt-4">
                <p className="px-3 text-xs text-zinc-500">
                    JobTrack . Your career workspace
                </p>
            </div>
        </aside>
    );
}

export default Sidebar;