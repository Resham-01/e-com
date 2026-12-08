import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Sidebar } from "../../../common/Sidebar/Sidebar.component";
import "./AdminLayout.component.css";

export const AdminLayout = ({ title, subtitle, actions, children }) => {
    const [open, setOpen] = useState(false);
    const location = useLocation();

    useEffect(() => {
        setOpen(false);
    }, [location.pathname, location.hash]);

    return (
        <div className="admin-shell">
            <Sidebar open={open} onClose={() => setOpen(false)} />

            {open && (
                <div className="admin-sidebar-backdrop" onClick={() => setOpen(false)}></div>
            )}

            <div className="admin-main">
                <header className="admin-topbar">
                    <button
                        type="button"
                        className="admin-menu-btn"
                        onClick={() => setOpen(current => !current)}
                        aria-label="Toggle admin menu"
                    >
                        <i className="bi bi-list"></i>
                    </button>

                    <div className="admin-topbar-heading">
                        <h1>{title}</h1>
                        {subtitle && <p>{subtitle}</p>}
                    </div>

                    {actions && <div className="admin-topbar-actions">{actions}</div>}
                </header>

                <main className="admin-content">
                    {children}
                </main>
            </div>
        </div>
    );
};
