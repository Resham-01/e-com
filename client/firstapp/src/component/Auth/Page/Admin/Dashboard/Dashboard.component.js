import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sidebar } from "../../../../common/Sidebar/Sidebar.component";
import { Analytics } from "../Analytics/Analytics.component";
import httpClient from "../../../../utility/httpClient";
import { ErrorHandler } from "../../../../utility/ErrorHandler";
import { Notify } from "../../../../utility/toaster";
import { DateFormat } from "../../../../utility/DateFormat";
import "./Dashboard.component.css";

const statusOptions = ["pending", "processing", "shipped", "delivered", "cancelled"];

const getItemLabel = order =>
    (order.items || []).map(item => {
        const name = item.productName || item.product?.product_name || "Item";
        return item.quantity > 1 ? `${name} x${item.quantity}` : name;
    }).join(", ") || "No items";

const paymentBadgeClass = status => {
    if (status === "completed") return "bg-success";
    if (status === "refunded") return "bg-info";
    if (status === "failed") return "bg-danger";
    return "bg-warning text-dark";
};

export const AdminDashboard = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState({});
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [updatingOrderId, setUpdatingOrderId] = useState(null);

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            try {
                const [ordersResponse, statsResponse] = await Promise.all([
                    httpClient.GET("/order/admin/all", null, true),
                    httpClient.GET("/analytics/dashboard", null, true)
                ]);

                if (active) {
                    setOrders(Array.isArray(ordersResponse.data) ? ordersResponse.data : []);
                    setStats(statsResponse.data || {});
                }
            } catch (error) {
                ErrorHandler(error);
            } finally {
                if (active) setLoadingOrders(false);
            }
        };

        loadData();

        if (window.location.hash) {
            window.setTimeout(() => {
                document.querySelector(window.location.hash)?.scrollIntoView({ behavior: "smooth" });
            }, 100);
        }

        return () => {
            active = false;
        };
    }, []);

    const handleStatusChange = async (orderId, orderStatus) => {
        setUpdatingOrderId(orderId);
        try {
            await httpClient.PUT(`/order/${orderId}/status`, { orderStatus }, true);
            setOrders(previous => previous.map(order =>
                order._id === orderId ? { ...order, orderStatus } : order
            ));
            Notify.ShowSuccess("Order status updated");
        } catch (error) {
            ErrorHandler(error);
        } finally {
            setUpdatingOrderId(null);
        }
    };

    const summaryCards = [
        { label: "Total Orders", value: stats.orders?.total ?? 0, icon: "bi-bag-check", tone: "primary" },
        { label: "Revenue", value: `$${Number(stats.revenue?.total || 0).toFixed(2)}`, icon: "bi-currency-dollar", tone: "success" },
        { label: "Customers", value: stats.users?.total ?? 0, icon: "bi-people", tone: "info" },
        { label: "Products", value: stats.products?.total ?? 0, icon: "bi-box-seam", tone: "warning" }
    ];

    return (
        <div className="row pt-0 mt-0">
            <div className="col-md-3">
                <Sidebar />
            </div>

            <div className="col-md-9">
                <div className="container-fluid p-4">
                    <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
                        <h2 className="mb-2 mb-sm-0 furni-title">Admin Dashboard</h2>
                        <span className="text-muted small">Manage products, orders, and store performance</span>
                    </div>

                    <div className="admin-summary-grid mb-4">
                        {summaryCards.map(card => (
                            <div className={`admin-summary-card ${card.tone}`} key={card.label}>
                                <div className="d-flex align-items-center justify-content-between">
                                    <div>
                                        <span className="admin-summary-label">{card.label}</span>
                                        <strong className="admin-summary-value">{card.value}</strong>
                                    </div>
                                    <i className={`bi ${card.icon} admin-summary-icon`}></i>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="row mb-4">
                        <div className="col-md-4 mb-3">
                            <div className="card shadow-sm h-100 border-0 furni-admin-card">
                                <div className="card-body text-center">
                                    <h5 className="card-title text-muted">Inventory</h5>
                                    <p className="card-text display-6">{stats.products?.total ?? 0}</p>
                                    <Link to="/admin/product/view" className="btn furni-btn w-100">View All Products</Link>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-3">
                            <div className="card shadow-sm h-100 border-0 furni-admin-card">
                                <div className="card-body text-center">
                                    <h5 className="card-title text-muted">Actions</h5>
                                    <p className="card-text display-6">Add New Item</p>
                                    <Link to="/admin/product/add" className="btn furni-btn w-100">Add Product</Link>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-3">
                            <div className="card shadow-sm h-100 border-0 furni-admin-card">
                                <div className="card-body text-center">
                                    <h5 className="card-title text-muted">Orders</h5>
                                    <p className="card-text display-6">{stats.orders?.total ?? 0}</p>
                                    <button
                                        className="btn furni-btn-outline w-100"
                                        onClick={() => document.getElementById("orders-section")?.scrollIntoView({ behavior: "smooth" })}
                                    >
                                        Manage Orders
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <Analytics />

                    <div id="orders-section" className="mt-5">
                        <div className="d-flex flex-wrap justify-content-between align-items-center border-bottom pb-2 mb-3">
                            <h3 className="furni-title mb-2 mb-sm-0">User Orders & Receipts</h3>
                            <button
                                type="button"
                                className="btn btn-sm furni-btn-outline"
                                onClick={() => window.location.reload()}
                            >
                                <i className="bi bi-arrow-clockwise me-1"></i> Refresh
                            </button>
                        </div>

                        <div className="table-responsive shadow-sm rounded">
                            <table className="table table-hover bg-white mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Items</th>
                                        <th>Total</th>
                                        <th>Date</th>
                                        <th>Payment</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loadingOrders && (
                                        <tr>
                                            <td colSpan="8" className="text-center text-muted py-4">Loading orders...</td>
                                        </tr>
                                    )}

                                    {!loadingOrders && orders.length === 0 && (
                                        <tr>
                                            <td colSpan="8" className="text-center text-muted py-4">
                                                No user orders have been placed yet.
                                            </td>
                                        </tr>
                                    )}

                                    {!loadingOrders && orders.map(order => (
                                        <tr key={order._id}>
                                            <td className="fw-semibold">{order.orderNumber || `#${order._id?.slice(-6)}`}</td>
                                            <td>
                                                <div>{order.user?.userName || "N/A"}</div>
                                                <small className="text-muted">{order.user?.email || ""}</small>
                                            </td>
                                            <td>{getItemLabel(order)}</td>
                                            <td className="fw-semibold">${Number(order.totalAmount || 0).toFixed(2)}</td>
                                            <td>{DateFormat(order.createdAt)}</td>
                                            <td>
                                                <span className={`badge ${paymentBadgeClass(order.paymentStatus)}`}>
                                                    {order.paymentStatus || "pending"}
                                                </span>
                                            </td>
                                            <td>
                                                <select
                                                    className="form-select form-select-sm admin-status-select"
                                                    value={order.orderStatus || "pending"}
                                                    onChange={event => handleStatusChange(order._id, event.target.value)}
                                                    disabled={updatingOrderId === order._id}
                                                    aria-label={`Status for ${order.orderNumber || order._id}`}
                                                >
                                                    {statusOptions.map(status => (
                                                        <option key={status} value={status}>{status}</option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm furni-btn-outline"
                                                    onClick={() => navigate(`/admin/order/${order._id}`)}
                                                >
                                                    <i className="bi bi-receipt me-1"></i> Receipt
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
