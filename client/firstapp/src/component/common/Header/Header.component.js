import React, { useState, useEffect } from 'react';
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

    const handleLogout = () => {
        localStorage.clear();
        setCartCount(0);
        navigate('/login');
    }

    return (
        <nav className="navbar navbar-expand-lg furni-navbar">
            <div className="container-fluid">
                <NavLink className="navbar-brand furni-brand" to="/">Aura</NavLink>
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
                                <li className="nav-item">
                                    <NavLink className="nav-link furni-link" to="/gallery">Gallery</NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className="nav-link furni-link" to="/stores">Stores</NavLink>
                                </li>
                            </>
                        )}
                    </ul>

                    <div className="d-flex align-items-center">
                        {!user ? (
                            <>
                                <Link to="/login" className="btn furni-btn-outline me-2">Login</Link>
                                <Link to="/register" className="btn furni-btn">Sign Up</Link>
                            </>
                        ) : (
                            <>
                                <div className="dropdown me-3">
                                    <button className="btn furni-btn dropdown-toggle" type="button" id="profileDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                                        <i className="bi bi-person-fill me-1"></i> {user.userName || 'Profile'}
                                    </button>
                                    <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="profileDropdown">
                                        {!isAdmin && <li><Link className="dropdown-item" to="/user/profile">View Profile</Link></li>}
                                        <li><hr className="dropdown-divider" /></li>
                                        <li><button className="dropdown-item text-danger" onClick={handleLogout}>Logout</button></li>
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
