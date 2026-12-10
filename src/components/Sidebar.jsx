import { NavLink } from "react-router-dom";

const navItems = [
    { name: "Dashboard", path: "/", icon: "⌂" },
    { name: "Applications", path: "/applications", icon: "▣" },
    { name: "Analytics", path: "/analytics", icon: "▥" },
    { name: "Settings", path: "/settings", icon: "⚙" },
];

function Sidebar() {
    return (
        <aside className="sidebar">
            <h2 className="logo">JobTrack</h2>

            <nav>
                {navItems.map((item) =>(
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/"}
                        className={({ isActive }) => 
                            isActive ? "nav-link active" : "nav-link"
                        }
                    >
                        <span>{item.icon}</span>
                        {item.name}

                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}

export default Sidebar;