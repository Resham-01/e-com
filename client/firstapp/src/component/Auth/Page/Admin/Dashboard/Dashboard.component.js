import React from "react";
import { Sidebar } from "../../../../common/Sidebar/Sidebar.component";
import { Analytics } from "../Analytics/Analytics.component";

export const AdminDashboard = props => {
    return (
        <>
            <div className="row pt-0 mt-0">
                <div className="col-md-3">
                    <Sidebar />
                </div>

                <div className="col-md-9">
                    <div className="container-fluid p-4">
                        <h2 className="mb-4 furni-title">Admin Dashboard</h2>

                        {/* Quick Actions */}
                        <div className="row mb-4">
                            <div className="col-md-4 mb-3">
                                <div className="card shadow-sm h-100 border-0" style={{ backgroundColor: '#f8f9fa' }}>
                                    <div className="card-body text-center">
                                        <h5 className="card-title text-muted">Inventory</h5>
                                        <p className="card-text display-6">Manage</p>
                                        <a href="/admin/product/view_product" className="btn furni-btn w-100">View All Products</a>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4 mb-3">
                                <div className="card shadow-sm h-100 border-0" style={{ backgroundColor: '#f8f9fa' }}>
                                    <div className="card-body text-center">
                                        <h5 className="card-title text-muted">Actions</h5>
                                        <p className="card-text display-6">Add New Item</p>
                                        <a href="/admin/product/add" className="btn furni-btn w-100">Add Product</a>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4 mb-3">
                                <div className="card shadow-sm h-100 border-0" style={{ backgroundColor: '#f8f9fa' }}>
                                    <div className="card-body text-center">
                                        <h5 className="card-title text-muted">Orders</h5>
                                        <p className="card-text display-6">Receipts</p>
                                        <button className="btn furni-btn-outline w-100" onClick={() => document.getElementById('receipt-section').scrollIntoView({ behavior: 'smooth' })}>Go to Orders</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Analytics (Existing) */}
                        <Analytics />

                        {/* Recent Orders / Receipt Generation */}
                        <div id="receipt-section" className="mt-5">
                            <h3 className="furni-title border-bottom pb-2 mb-3">Recent Orders & Receipts</h3>
                            <div className="table-responsive shadow-sm rounded">
                                <table className="table table-hover bg-white mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Customer</th>
                                            <th>Items</th>
                                            <th>Total</th>
                                            <th>Date</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {/* Mock Data for Demonstration */}
                                        <tr>
                                            <td>#ORD-7782</td>
                                            <td>John Doe</td>
                                            <td>Modern Sofa, Coffee Table</td>
                                            <td>$1,250.00</td>
                                            <td>Oct 24, 2024</td>
                                            <td>
                                                <button className="btn btn-sm btn-dark" onClick={() => alert("Printing Receipt for Order #ORD-7782...\n\n(This would open a print dialog in a real app)")}>
                                                    <i className="bi bi-receipt"></i> Generate Receipt
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>#ORD-7783</td>
                                            <td>Jane Smith</td>
                                            <td>Dining Chair set (4)</td>
                                            <td>$800.00</td>
                                            <td>Oct 25, 2024</td>
                                            <td>
                                                <button className="btn btn-sm btn-dark" onClick={() => alert("Printing Receipt for Order #ORD-7783...")}>
                                                    <i className="bi bi-receipt"></i> Generate Receipt
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>#ORD-7784</td>
                                            <td>Mike Ross</td>
                                            <td>King Size Bed Frame</td>
                                            <td>$2,100.00</td>
                                            <td>Oct 26, 2024</td>
                                            <td>
                                                <button className="btn btn-sm btn-dark" onClick={() => alert("Printing Receipt for Order #ORD-7784...")}>
                                                    <i className="bi bi-receipt"></i> Generate Receipt
                                                </button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </>
    )
}