import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import httpClient from '../../../../utility/httpClient';
import { toast } from 'react-toastify';
import './Payment.component.css';

export const Payment = () => {
    const [paymentData, setPaymentData] = useState({
        method: 'card',
        cardNumber: '',
        cardName: '',
        expiryDate: '',
        cvv: '',
        transactionId: ''
    });
    const [order, setOrder] = useState(null);
    const [processing, setProcessing] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (location.state?.order) {
            setOrder(location.state.order);
        } else if (location.state?.orderId) {
            fetchOrder(location.state.orderId);
        } else {
            toast.error('No order found');
            navigate('/cart');
        }
    }, []);

    const fetchOrder = async (orderId) => {
        try {
            const response = await httpClient.GET(`/order/${orderId}`, null, true);
            setOrder(response.data);
        } catch (error) {
            console.error('Error fetching order:', error);
            toast.error('Failed to load order');
            navigate('/cart');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPaymentData({
            ...paymentData,
            [name]: value
        });
    };

    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || '';
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        if (parts.length) {
            return parts.join(' ');
        } else {
            return v;
        }
    };

    const handleCardNumberChange = (e) => {
        const formatted = formatCardNumber(e.target.value);
        setPaymentData({
            ...paymentData,
            cardNumber: formatted
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setProcessing(true);

        try {
            // Generate a mock transaction ID
            const transactionId = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();

            const response = await httpClient.POST('/order/payment', {
                orderId: order._id,
                transactionId
            }, true);

            toast.success('Payment processed successfully!');
            navigate(`/order/${order._id}`);
        } catch (error) {
            console.error('Error processing payment:', error);
            toast.error(error.response?.data?.err || 'Payment failed');
        } finally {
            setProcessing(false);
        }
    };

    if (!order) {
        return <div className="payment-container"><div className="loader">Loading...</div></div>;
    }

    return (
        <div className="payment-container">
            <h1>Payment</h1>

            <div className="payment-content">
                <div className="payment-form-section">
                    <div className="order-info">
                        <h2>Order #{order.orderNumber}</h2>
                        <p>Total Amount: <strong>${order.totalAmount?.toFixed(2)}</strong></p>
                    </div>

                    <div className="payment-method-toggle mb-4 d-flex justify-content-center">
                        <button
                            className={`btn ${paymentData.method === 'card' ? 'btn-primary' : 'btn-outline-primary'} me-2`}
                            onClick={() => setPaymentData({ ...paymentData, method: 'card' })}
                            type="button"
                        >
                            <i className="bi bi-credit-card me-2"></i>Pay with Card
                        </button>
                        <button
                            className={`btn ${paymentData.method === 'wallet' ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => setPaymentData({ ...paymentData, method: 'wallet' })}
                            type="button"
                        >
                            <i className="bi bi-wallet2 me-2"></i>Pay with Wallet
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {paymentData.method === 'card' ? (
                            <div className="form-section fade-in">
                                <h3>Card Information</h3>
                                <div className="form-group">
                                    <label>Card Number *</label>
                                    <input
                                        type="text"
                                        name="cardNumber"
                                        value={paymentData.cardNumber}
                                        onChange={handleCardNumberChange}
                                        placeholder="1234 5678 9012 3456"
                                        maxLength="19"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Cardholder Name *</label>
                                    <input
                                        type="text"
                                        name="cardName"
                                        value={paymentData.cardName}
                                        onChange={handleChange}
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Expiry Date *</label>
                                        <input
                                            type="text"
                                            name="expiryDate"
                                            value={paymentData.expiryDate}
                                            onChange={handleChange}
                                            placeholder="MM/YY"
                                            maxLength="5"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>CVV *</label>
                                        <input
                                            type="text"
                                            name="cvv"
                                            value={paymentData.cvv}
                                            onChange={handleChange}
                                            placeholder="123"
                                            maxLength="4"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="form-section fade-in text-center py-4">
                                <i className="bi bi-wallet2 display-1 text-furni-primary mb-3"></i>
                                <h3>Your Wallet</h3>
                                <p className="text-muted">Available Balance</p>
                                <h2 className="text-success mb-4">$2,500.00</h2>
                                {order.totalAmount > 2500 ? (
                                    <div className="alert alert-danger">Insufficient balance</div>
                                ) : (
                                    <div className="alert alert-success">
                                        <i className="bi bi-check-circle me-2"></i>
                                        Sufficient balance to pay <strong>${order.totalAmount?.toFixed(2)}</strong>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="payment-security mt-4">
                            <p>🔒 Your payment transaction is secure</p>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg w-100 mt-3"
                            disabled={processing || (paymentData.method === 'wallet' && order.totalAmount > 2500)}
                        >
                            {processing ? 'Processing...' : `Pay $${order.totalAmount?.toFixed(2)}`}
                        </button>
                    </form>
                </div>

                <div className="order-summary-section">
                    <div className="summary-card">
                        <h2>Order Summary</h2>
                        <div className="summary-items">
                            {order.items?.map((item, index) => (
                                <div key={index} className="summary-item">
                                    <span>{item.productName || item.product?.product_name} x {item.quantity}</span>
                                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="summary-totals">
                            <div className="summary-row">
                                <span>Subtotal:</span>
                                <span>${order.subtotal?.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Tax:</span>
                                <span>${order.tax?.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Shipping:</span>
                                <span>{order.shippingCost === 0 ? 'Free' : `$${order.shippingCost?.toFixed(2)}`}</span>
                            </div>
                            <div className="summary-row total">
                                <span>Total:</span>
                                <span>${order.totalAmount?.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

