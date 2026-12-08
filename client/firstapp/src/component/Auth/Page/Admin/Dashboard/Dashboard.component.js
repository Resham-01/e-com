import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AdminLayout } from "../AdminLayout.component";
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
        <AdminLayout
            title="Dashboard"
            subtitle="A snapshot of your store's performance, inventory, and recent orders."
            actions={
                <button
                    type="button"
                    className="furni-btn-outline"
                    onClick={() => window.location.reload()}
                >
                    <i className="bi bi-arrow-clockwise me-1"></i> Refresh
                </button>
            }
        >
            <div className="admin-stat-grid">
                {summaryCards.map(card => (
                    <div className={`admin-stat-card tone-${card.tone}`} key={card.label}>
                        <span className="admin-stat-icon">
                            <i className={`bi ${card.icon}`}></i>
                        </span>
                        <div className="admin-stat-body">
                            <span className="admin-stat-label">{card.label}</span>
                            <strong className="admin-stat-value">{card.value}</strong>
                        </div>
                    </div>
                ))}
            </div>

            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card furni-admin-card h-100">
                        <div className="card-body d-flex flex-column">
                            <span className="text-muted text-uppercase small fw-semibold">Inventory</span>
                            <p className="display-6 fw-bold mb-3 mt-1">{stats.products?.total ?? 0}</p>
                            <Link to="/admin/product/view" className="btn furni-btn mt-auto w-100">
                                <i className="bi bi-box-seam me-1"></i> View All Products
                            </Link>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card furni-admin-card h-100">
                        <div className="card-body d-flex flex-column">
                            <span className="text-muted text-uppercase small fw-semibold">Add New Item</span>
                            <p className="display-6 fw-bold mb-3 mt-1">Catalog</p>
                            <Link to="/admin/product/add" className="btn furni-btn mt-auto w-100">
                                <i className="bi bi-plus-square me-1"></i> Add Product
                            </Link>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card furni-admin-card h-100">
                        <div className="card-body d-flex flex-column">
                            <span className="text-muted text-uppercase small fw-semibold">Orders</span>
                            <p className="display-6 fw-bold mb-3 mt-1">{stats.orders?.total ?? 0}</p>
                            <button
                                className="btn furni-btn-outline mt-auto w-100"
                                onClick={() => document.getElementById("orders-section")?.scrollIntoView({ behavior: "smooth" })}
                            >
                                <i className="bi bi-receipt me-1"></i> Manage Orders
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <Analytics />

            <div id="orders-section" className="mt-2">
                <div className="admin-section-head">
                    <h3>User Orders &amp; Receipts</h3>
                    <span className="text-muted small">{orders.length} order{orders.length === 1 ? "" : "s"}</span>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover mb-0">
                        <thead>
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
                                        <div className="fw-semibold">{order.user?.userName || "N/A"}</div>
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
        </AdminLayout>
    );
};
