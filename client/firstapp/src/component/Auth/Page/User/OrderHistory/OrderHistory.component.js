import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import httpClient from '../../../../utility/httpClient';
import { isAuthenticated } from '../../../../utility/isAuthenticated';
import { toast } from 'react-toastify';
import './OrderHistory.component.css';

export const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const user = isAuthenticated();

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await httpClient.GET('/order/my-orders', null, true);
            setOrders(response.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const cancelOrder = async (orderId) => {
        if (!window.confirm('Are you sure you want to cancel this order?')) return;

        try {
            await httpClient.PUT(`/order/${orderId}/cancel`, {}, true);
            toast.success('Order cancelled successfully');
            fetchOrders();
        } catch (error) {
            console.error('Error cancelling order:', error);
            toast.error(error.response?.data?.err || 'Failed to cancel order');
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            pending: '#ffc107',
            processing: '#17a2b8',
            shipped: '#007bff',
            delivered: '#28a745',
            cancelled: '#dc3545'
        };
        return colors[status] || '#6c757d';
    };

    if (loading) {
        return <div className="order-history-container"><div className="loader">Loading orders...</div></div>;
    }

    return (
        <div className="order-history-container">
            <h1>My Orders</h1>

            {orders.length === 0 ? (
                <div className="empty-orders">
                    <h2>No orders yet</h2>
                    <p>Start shopping to see your orders here!</p>
                    <Link to="/product" className="btn btn-primary">Browse Products</Link>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => (
                        <div key={order._id} className="order-card">
                            <div className="order-header">
                                <div>
                                    <h3>Order #{order.orderNumber}</h3>
                                    <p className="order-date">
                                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                                <div className="order-status">
                                    <span 
                                        className="status-badge"
                                        style={{ backgroundColor: getStatusColor(order.orderStatus) }}
                                    >
                                        {order.orderStatus?.toUpperCase()}
                                    </span>
                                </div>
                            </div>

                            <div className="order-items">
                                {order.items?.map((item, index) => (
                                    <div key={index} className="order-item">
                                        <div className="item-info">
                                            <h4>{item.productName || item.product?.product_name}</h4>
                                            <p>Quantity: {item.quantity} × ${item.price?.toFixed(2)}</p>
                                        </div>
                                        <div className="item-total">
                                            ${(item.price * item.quantity).toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="order-footer">
                                <div className="order-totals">
                                    <div className="total-row">
                                        <span>Subtotal:</span>
                                        <span>${order.subtotal?.toFixed(2)}</span>
                                    </div>
                                    <div className="total-row">
                                        <span>Tax:</span>
                                        <span>${order.tax?.toFixed(2)}</span>
                                    </div>
                                    <div className="total-row">
                                        <span>Shipping:</span>
                                        <span>{order.shippingCost === 0 ? 'Free' : `$${order.shippingCost?.toFixed(2)}`}</span>
                                    </div>
                                    <div className="total-row total">
                                        <span>Total:</span>
                                        <span>${order.totalAmount?.toFixed(2)}</span>
                                    </div>
                                </div>
                                <div className="order-actions">
                                    <Link 
                                        to={`/order/${order._id}`}
                                        className="btn btn-primary"
                                    >
                                        View Details
                                    </Link>
                                    {order.orderStatus !== 'delivered' && 
                                     order.orderStatus !== 'cancelled' && (
                                        <button
                                            onClick={() => cancelOrder(order._id)}
                                            className="btn btn-danger"
                                        >
                                            Cancel Order
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

