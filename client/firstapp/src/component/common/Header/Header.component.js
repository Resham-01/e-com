import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import './Header.component.css';
import { isAuthenticated } from '../../utility/isAuthenticated';
import httpClient from '../../utility/httpClient';

export const Navbar = (props) => {
    const navigate = useNavigate();
    const user = isAuthenticated();
    const isAdmin = user && user.role === 'admin';
    const userName = user ? user.userName : null;
    const [cartCount, setCartCount] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [profileOpen, setProfileOpen] = useState(false);
    const profileRef = useRef(null);

    useEffect(() => {
        if (!userName || isAdmin) {
            setCartCount(0);
            return;
        }

        const loadCartCount = () => {
            httpClient.GET('/cart/', null, true)
                .then(response => {
                    const items = response.data?.items || [];
                    setCartCount(items.reduce((total, item) => total + (item.quantity || 0), 0));
                })
                .catch(() => setCartCount(0));
        };

        loadCartCount();
        window.addEventListener('cartChanged', loadCartCount);
        return () => window.removeEventListener('cartChanged', loadCartCount);
    }, [userName, isAdmin]);

    useEffect(() => {
        const handleOutsideClick = event => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setProfileOpen(false);
            }
        };
        const handleEscape = event => {
            if (event.key === 'Escape') {
                setProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    const handleSearchSubmit = event => {
        event.preventDefault();
        const query = searchQuery.trim();
        navigate(query ? `/product?q=${encodeURIComponent(query)}` : '/product');
        setSearchQuery('');
        document.getElementById('navbarSupportedContent')?.classList.remove('show');
    };

    const handleLogout = () => {
        localStorage.clear();
        setCartCount(0);
        navigate('/login');
    }

    return (
        <nav className="navbar navbar-expand-lg furni-navbar">
            <div className="container-fluid">
                <NavLink className="navbar-brand furni-brand" to="/">e-shop</NavLink>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        {isAdmin ? (
                            <li className="nav-item">
                                <NavLink className="nav-link furni-link" to="/admin/dashboard">Dashboard</NavLink>
                            </li>
                        ) : (
                            <>
                                <li className="nav-item">
                                    <NavLink className="nav-link furni-link" aria-current="page" to="/">Home</NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className="nav-link furni-link" to="/product">Shop</NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className="nav-link furni-link" to="/aboutus">About</NavLink>
                                </li>
                            </>
                        )}
                    </ul>

                    <div className="d-flex align-items-center">
                        {!isAdmin && (
                            <form className="d-flex furni-search me-3" onSubmit={handleSearchSubmit} role="search">
                                <input
                                    className="form-control form-control-sm furni-input"
                                    type="search"
                                    placeholder="Search products..."
                                    aria-label="Search products"
                                    value={searchQuery}
                                    onChange={event => setSearchQuery(event.target.value)}
                                />
                                <button className="btn furni-btn-sm ms-2" type="submit" aria-label="Submit search">
                                    <i className="bi bi-search"></i>
                                </button>
                            </form>
                        )}
                        {!user ? (
                            <>
                                <Link to="/login" className="btn furni-btn-outline me-2">Login</Link>
                                <Link to="/register" className="btn furni-btn">Sign Up</Link>
                            </>
                        ) : (
                            <>
                                <div className="dropdown me-3" ref={profileRef}>
                                    <button
                                        className="btn furni-btn dropdown-toggle"
                                        type="button"
                                        id="profileDropdown"
                                        aria-expanded={profileOpen}
                                        onClick={() => setProfileOpen(open => !open)}
                                    >
                                        <i className="bi bi-person-fill me-1"></i> {user.userName || 'Profile'}
                                    </button>
                                    <ul className={`dropdown-menu dropdown-menu-end ${profileOpen ? 'show' : ''}`} aria-labelledby="profileDropdown">
                                        {!isAdmin && (
                                            <li>
                                                <Link className="dropdown-item" to="/user/profile" onClick={() => setProfileOpen(false)}>
                                                    View Profile
                                                </Link>
                                            </li>
                                        )}
                                        <li><hr className="dropdown-divider" /></li>
                                        <li>
                                            <button className="dropdown-item text-danger" onClick={() => {
                                                setProfileOpen(false);
                                                handleLogout();
                                            }}>
                                                Logout
                                            </button>
                                        </li>
                                    </ul>
                                </div>

                                {!isAdmin && (
                                    <Link to="/cart" className="nav-link position-relative furni-cart-icon">
                                        <i className="bi bi-cart3 fs-4"></i>
                                        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                            {cartCount}
                                        </span>
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}
