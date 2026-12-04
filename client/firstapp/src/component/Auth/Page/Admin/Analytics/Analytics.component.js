import { useState, useEffect } from 'react';
import httpClient from '../../../../utility/httpClient';
import { toast } from 'react-toastify';
import './Analytics.component.css';

export const Analytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState({
        startDate: '',
        endDate: ''
    });
    const [salesReport, setSalesReport] = useState(null);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const response = await httpClient.GET('/analytics/dashboard', null, true);
            setAnalytics(response.data);
        } catch (error) {
            console.error('Error fetching analytics:', error);
            toast.error('Failed to load analytics');
        } finally {
            setLoading(false);
        }
    };

    const fetchSalesReport = async () => {
        if (!dateRange.startDate || !dateRange.endDate) {
            toast.error('Please select both start and end dates');
            return;
        }

        try {
            const response = await httpClient.GET(
                `/analytics/sales-report?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`,
                null,
                true
            );
            setSalesReport(response.data);
            toast.success('Sales report generated');
        } catch (error) {
            console.error('Error fetching sales report:', error);
            toast.error('Failed to generate sales report');
        }
    };

    if (loading) {
        return <div className="analytics-container"><div className="loader">Loading analytics...</div></div>;
    }

    if (!analytics) {
        return <div className="analytics-container"><p>No analytics data available</p></div>;
    }

    return (
        <div className="analytics-container">
            <h1>Analytics Dashboard</h1>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>Total Orders</h3>
                    <div className="stat-value">{analytics.orders?.total || 0}</div>
                    <div className="stat-details">
                        <span>Today: {analytics.orders?.today || 0}</span>
                        <span>This Week: {analytics.orders?.week || 0}</span>
                        <span>This Month: {analytics.orders?.month || 0}</span>
                    </div>
                </div>

                <div className="stat-card revenue">
                    <h3>Total Revenue</h3>
                    <div className="stat-value">${(analytics.revenue?.total || 0).toFixed(2)}</div>
                    <div className="stat-details">
                        <span>Today: ${(analytics.revenue?.today || 0).toFixed(2)}</span>
                        <span>This Week: ${(analytics.revenue?.week || 0).toFixed(2)}</span>
                        <span>This Month: ${(analytics.revenue?.month || 0).toFixed(2)}</span>
                        <span>Average Order: ${(analytics.revenue?.averageOrderValue || 0).toFixed(2)}</span>
                    </div>
                </div>

                <div className="stat-card">
                    <h3>Total Users</h3>
                    <div className="stat-value">{analytics.users?.total || 0}</div>
                    <div className="stat-details">
                        <span>New Today: {analytics.users?.newToday || 0}</span>
                    </div>
                </div>

                <div className="stat-card">
                    <h3>Products</h3>
                    <div className="stat-value">{analytics.products?.total || 0}</div>
                    <div className="stat-details">
                        <span>Low Stock: {analytics.products?.lowStock || 0}</span>
                    </div>
                </div>
            </div>

            <div className="analytics-section">
                <h2>Order Status Breakdown</h2>
                <div className="status-breakdown">
                    {analytics.orderStatusBreakdown?.map((status) => (
                        <div key={status._id} className="status-item">
                            <span className="status-label">{status._id || 'Unknown'}:</span>
                            <span className="status-count">{status.count}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="analytics-section">
                <h2>Top Selling Products</h2>
                <div className="top-products">
                    {analytics.topProducts?.length > 0 ? (
                        <table>
                            <thead>
                                <tr>
                                    <th>Product Name</th>
                                    <th>Units Sold</th>
                                    <th>Revenue</th>
                                </tr>
                            </thead>
                            <tbody>
                                {analytics.topProducts.map((product, index) => (
                                    <tr key={index}>
                                        <td>{product.productName}</td>
                                        <td>{product.totalSold}</td>
                                        <td>${product.revenue?.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p>No sales data available</p>
                    )}
                </div>
            </div>

            <div className="analytics-section">
                <h2>Sales Over Time (Last 30 Days)</h2>
                <div className="sales-chart">
                    {analytics.salesOverTime?.length > 0 ? (
                        <div className="chart-container">
                            {analytics.salesOverTime.map((day, index) => {
                                const maxRevenue = Math.max(...analytics.salesOverTime.map(d => d.revenue));
                                const height = (day.revenue / maxRevenue) * 100;
                                return (
                                    <div key={index} className="chart-bar">
                                        <div 
                                            className="bar" 
                                            style={{ height: `${height}%` }}
                                            title={`${day._id}: $${day.revenue.toFixed(2)}`}
                                        ></div>
                                        <span className="bar-label">{day._id.split('-')[2]}</span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p>No sales data available</p>
                    )}
                </div>
            </div>

            <div className="analytics-section">
                <h2>Sales Report</h2>
                <div className="report-filters">
                    <div className="filter-group">
                        <label>Start Date:</label>
                        <input
                            type="date"
                            value={dateRange.startDate}
                            onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                        />
                    </div>
                    <div className="filter-group">
                        <label>End Date:</label>
                        <input
                            type="date"
                            value={dateRange.endDate}
                            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                        />
                    </div>
                    <button onClick={fetchSalesReport} className="btn btn-primary">
                        Generate Report
                    </button>
                </div>

                {salesReport && (
                    <div className="sales-report">
                        <div className="report-summary">
                            <h3>Summary</h3>
                            <div className="summary-stats">
                                <div>
                                    <strong>Total Orders:</strong> {salesReport.summary?.totalOrders || 0}
                                </div>
                                <div>
                                    <strong>Total Revenue:</strong> ${(salesReport.summary?.totalRevenue || 0).toFixed(2)}
                                </div>
                                <div>
                                    <strong>Total Items Sold:</strong> {salesReport.summary?.totalItems || 0}
                                </div>
                                <div>
                                    <strong>Average Order Value:</strong> ${(salesReport.summary?.averageOrderValue || 0).toFixed(2)}
                                </div>
                            </div>
                        </div>

                        {salesReport.orders && salesReport.orders.length > 0 && (
                            <div className="report-orders">
                                <h3>Orders ({salesReport.orders.length})</h3>
                                <div className="orders-table">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Order #</th>
                                                <th>Customer</th>
                                                <th>Date</th>
                                                <th>Total</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {salesReport.orders.slice(0, 10).map((order) => (
                                                <tr key={order._id}>
                                                    <td>{order.orderNumber}</td>
                                                    <td>{order.user?.userName || 'N/A'}</td>
                                                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                                    <td>${order.totalAmount?.toFixed(2)}</td>
                                                    <td>{order.orderStatus}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

