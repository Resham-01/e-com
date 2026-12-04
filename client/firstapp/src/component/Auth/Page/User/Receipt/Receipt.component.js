import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import httpClient from '../../../../utility/httpClient';
import { isAuthenticated } from '../../../../utility/isAuthenticated';
import { toast } from 'react-toastify';
import './Receipt.component.css';

export const Receipt = () => {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const isAdminView = isAuthenticated()?.role === 'admin';
    const fallbackPath = isAdminView ? '/admin/dashboard' : '/orders';

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const response = await httpClient.GET(`/order/${orderId}`, null, true);
                setOrder(response.data);
            } catch (error) {
                console.error('Error fetching order:', error);
                toast.error('Failed to load order');
                navigate(fallbackPath);
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [orderId, navigate, fallbackPath]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return <div className="receipt-container"><div className="loader">Loading receipt...</div></div>;
    }

    if (!order) {
        return null;
    }

    return (
        <div className="receipt-container">
            <div className="receipt-actions">
                <button onClick={handlePrint} className="btn btn-primary">Print Receipt</button>
                <button onClick={() => navigate(fallbackPath)} className="btn btn-secondary">
                    Back to {isAdminView ? 'Dashboard' : 'Orders'}
                </button>
            </div>

            <div className="receipt" id="receipt">
                <div className="receipt-header">
                    <h1>e-shop</h1>
                    <p>123 Market Street, City, State 12345</p>
                    <p>Phone: (555) 123-4567 | Email: support@eshop.com</p>
                </div>

                <div className="receipt-info">
                    <div className="info-row">
                        <div>
                            <strong>Order Number:</strong> {order.orderNumber}
                        </div>
                        <div>
                            <strong>Date:</strong> {new Date(order.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </div>
                    </div>
                    <div className="info-row">
                        <div>
                            <strong>Payment Status:</strong> {order.paymentStatus?.toUpperCase()}
                        </div>
                        <div>
                            <strong>Order Status:</strong> {order.orderStatus?.toUpperCase()}
                        </div>
                    </div>
                    {order.transactionId && (
                        <div className="info-row">
                            <div>
                                <strong>Transaction ID:</strong> {order.transactionId}
                            </div>
                        </div>
                    )}
                </div>

                <div className="receipt-customer">
                    <h3>Customer Information</h3>
                    <p><strong>Name:</strong> {order.user?.userName || 'N/A'}</p>
                    <p><strong>Email:</strong> {order.user?.email || 'N/A'}</p>
                    {order.shippingAddress && (
                        <div className="shipping-address">
                            <strong>Shipping Address:</strong>
                            <p>
                                {order.shippingAddress.street}<br />
                                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
                                {order.shippingAddress.country}
                            </p>
                        </div>
                    )}
                </div>

                <div className="receipt-items">
                    <h3>Items Ordered</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {order.items?.map((item, index) => (
                                <tr key={index}>
                                    <td>{item.productName || item.product?.product_name}</td>
                                    <td>{item.quantity}</td>
                                    <td>${item.price?.toFixed(2)}</td>
                                    <td>${(item.price * item.quantity).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="receipt-totals">
                    <div className="total-row">
                        <span>Subtotal:</span>
                        <span>${order.subtotal?.toFixed(2)}</span>
                    </div>
                    <div className="total-row">
                        <span>Tax (10%):</span>
                        <span>${order.tax?.toFixed(2)}</span>
                    </div>
                    <div className="total-row">
                        <span>Shipping:</span>
                        <span>{order.shippingCost === 0 ? 'Free' : `$${order.shippingCost?.toFixed(2)}`}</span>
                    </div>
                    <div className="total-row grand-total">
                        <span>Total Amount:</span>
                        <span>${order.totalAmount?.toFixed(2)}</span>
                    </div>
                </div>

                <div className="receipt-footer">
                    <p>Thank you for your purchase!</p>
                    <p>For any inquiries, please contact us at support@eshop.com</p>
                </div>
            </div>
        </div>
    );
};

