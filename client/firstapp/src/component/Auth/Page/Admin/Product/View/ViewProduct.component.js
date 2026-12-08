import React, { useEffect, useState } from "react";
import httpClient from "../../../../../utility/httpClient";
import { ErrorHandler } from "../../../../../utility/ErrorHandler";
import { AdminLayout } from "../../AdminLayout.component";
import { Loader } from "../../../../../common/Loader/Loader.component";
import { DateFormat } from "../../../../../utility/DateFormat";
import { Link } from "react-router-dom";
import "./ViewProduct.component.css";

const IMG_URL = 'http://localhost:8000/file/images';

export const ViewProduct = props => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        setIsLoading(true);
        if (props.searchResult) {
            console.log("props is: ", props.searchResult);
            setProducts(props.searchResult);
            setFilteredProducts(props.searchResult); // Initialize both products and filteredProducts
            setIsLoading(false);
        } else {
            httpClient.GET("/product/view_product")
                .then(response => {
                    setProducts(response.data);
                    setFilteredProducts(response.data); // Initialize filteredProducts with the full product list
                })
                .catch(err => {
                    ErrorHandler(err);
                })
                .finally(() => {
                    setIsLoading(false);
                });
        }
    }, [props.searchResult]);

    // Handle search query input
    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);

        // Filter products based on the search query
        const filtered = products.filter(product =>
            product.product_name.toLowerCase().includes(query) ||
            (product.product_category?.category_name.toLowerCase() || "").includes(query) ||
            product.product_price.toString().includes(query) ||
            product.productColor.toLowerCase().includes(query) ||
            DateFormat(product.mfg, 'LLL ').toLowerCase().includes(query) ||
            DateFormat(product.expiryDate, 'LLL ').toLowerCase().includes(query)
        );

        setFilteredProducts(filtered);
    };

    return (
        <AdminLayout
            title={props.searchResult ? "Search Results" : "Products"}
            subtitle={
                props.searchResult
                    ? "Products matching your search criteria."
                    : "Browse, edit, and manage everything in your catalog."
            }
            actions={
                !props.searchResult && (
                    <Link to="/admin/product/add" className="furni-btn">
                        <i className="bi bi-plus-lg me-1"></i> Add Product
                    </Link>
                )
            }
        >
            <div className="admin-search-bar">
                <i className="bi bi-search"></i>
                <input
                    type="text"
                    placeholder="Search by product name, category, price, color, or date"
                    value={searchQuery}
                    onChange={handleSearch}
                />
            </div>

            {isLoading ? (
                <Loader />
            ) : (
                <>
                    <div className="admin-section-head">
                        <h3>{props.searchResult ? "Matched Products" : "All Products"}</h3>
                        <span className="text-muted small">
                            {(searchQuery ? filteredProducts : products).length} product
                            {(searchQuery ? filteredProducts : products).length === 1 ? "" : "s"}
                        </span>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <thead>
                                <tr>
                                    <th>S.No</th>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Color</th>
                                    <th>MFG Date</th>
                                    <th>Expiry Date</th>
                                    <th>Created At</th>
                                    <th>Image</th>
                                    <th className="text-end">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(searchQuery ? filteredProducts : products).map((product, index) => {
                                    const firstImage = product.product_img?.[0];

                                    return (
                                        <tr key={index}>
                                            <td className="text-muted">{index + 1}</td>
                                            <td>
                                                <Link className="fw-semibold text-decoration-none" to={`/admin/product/view_details/${product._id}`}>
                                                    {product.product_name}
                                                </Link>
                                            </td>
                                            <td>
                                                {product.product_category
                                                    ? product.product_category.category_name
                                                    : " "}
                                            </td>
                                            <td className="fw-semibold">${product.product_price}</td>
                                            <td>{product.productColor}</td>
                                            <td>{DateFormat(product.mfg, 'LLL ')}</td>
                                            <td>{DateFormat(product.expiryDate, 'LLL ')}</td>
                                            <td>{DateFormat(product.createdAt, 'LLL ')}</td>
                                            <td>
                                                {firstImage ? (
                                                    <img
                                                        src={`${IMG_URL}/${firstImage}`}
                                                        alt={product.product_name}
                                                        width="56"
                                                        height="56"
                                                    />
                                                ) : (
                                                    <span className="text-muted small">No image</span>
                                                )}
                                            </td>
                                            <td className="text-end">
                                                <Link
                                                    to={`/admin/product/update/${product._id}`}
                                                    className="btn btn-sm furni-btn-outline me-2"
                                                    title="Edit product"
                                                >
                                                    <i className="bi bi-pencil-square"></i>
                                                </Link>
                                                <Link
                                                    to={`/admin/product/delete/${product._id}`}
                                                    className="btn btn-sm btn-outline-danger"
                                                    title="Delete product"
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {(searchQuery ? filteredProducts : products).length === 0 && (
                            <div className="admin-empty">No products found.</div>
                        )}
                    </div>
                    {
                        props.searchResult &&
                        <button onClick={props.clearSearchData} className="btn furni-btn-outline mt-3">
                            <i className="bi bi-arrow-left me-1"></i> Search Again
                        </button>
                    }
                </>
            )}
        </AdminLayout>
    );
};
