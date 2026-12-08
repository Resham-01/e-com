import React from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { isAuthenticated } from '../../utility/isAuthenticated';
import './Sidebar.component.css';

const navSections = [
    {
        label: 'Overview',
        items: [
            { to: '/admin/dashboard', icon: 'bi-grid-1x2-fill', label: 'Dashboard', end: true }
        ]
    },
    {
        label: 'Catalog',
        items: [
            { to: '/admin/product/view', icon: 'bi-box-seam', label: 'All Products' },
            { to: '/admin/product/add', icon: 'bi-plus-square', label: 'Add Product' },
            { to: '/admin/product/search', icon: 'bi-search', label: 'Search Products' },
            { to: '/admin/category/view', icon: 'bi-tags', label: 'Categories' },
            { to: '/admin/category/add', icon: 'bi-tag', label: 'Add Category' }
        ]
    },
    {
        label: 'Sales',
        items: [
            { to: '/admin/dashboard#orders-section', icon: 'bi-receipt', label: 'Orders', hash: true }
        ]
    }
];

export const Sidebar = ({ open, onClose }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const user = isAuthenticated();
    const adminName = user && user.userName ? user.userName : 'Administrator';
    const initial = adminName.trim().charAt(0).toUpperCase() || 'A';
    const onOrders = location.pathname === '/admin/dashboard' && location.hash === '#orders-section';

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    return (
        <aside className={`admin-sidebar ${open ? 'is-open' : ''}`}>
            <div className="admin-sidebar-brand">
                <span className="admin-brand-logo">
                    <i className="bi bi-bag-heart-fill"></i>
                </span>
                <div className="admin-brand-text">
                    <span className="admin-brand-name">e-shop</span>
                    <span className="admin-brand-sub">Admin Panel</span>
                </div>
                <button type="button" className="admin-sidebar-close" onClick={onClose} aria-label="Close menu">
                    <i className="bi bi-x-lg"></i>
                </button>
            </div>

            <nav className="admin-nav">
                {navSections.map(section => (
                    <div className="admin-nav-group" key={section.label}>
                        <span className="admin-nav-label">{section.label}</span>
                        {section.items.map(item => (
                            item.hash ? (
                                <Link
                                    key={item.to}
                                    to={item.to}
                                    className={`admin-nav-link ${onOrders ? 'active' : ''}`}
                                    onClick={onClose}
                                >
                                    <i className={`bi ${item.icon}`}></i>
                                    <span>{item.label}</span>
                                </Link>
                            ) : (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    end={item.end}
                                    className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
                                    onClick={onClose}
                                >
                                    <i className={`bi ${item.icon}`}></i>
                                    <span>{item.label}</span>
                                </NavLink>
                            )
                        ))}
                    </div>
                ))}
            </nav>

            <div className="admin-sidebar-footer">
                <div className="admin-user">
                    <span className="admin-user-avatar">{initial}</span>
                    <div className="admin-user-meta">
                        <span className="admin-user-name">{adminName}</span>
                        <span className="admin-user-role">Store administrator</span>
                    </div>
                </div>
                <button type="button" className="admin-logout-btn" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right"></i>
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};
