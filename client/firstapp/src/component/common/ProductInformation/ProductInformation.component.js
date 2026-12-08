import { useState } from "react";
import { Link } from "react-router-dom";

const IMG_URL = 'http://localhost:8000/file/images';

export const ProductInformation = ({ productData, deleteProduct, deleteCallback }) => {
    const images = productData?.product_img && productData.product_img.length > 0
        ? productData.product_img
        : [];
    const [activeImage, setActiveImage] = useState(0);

    const handleDelete = (e) => {
        e.preventDefault();
        deleteCallback();
    };

    const currentImage = images[activeImage] || images[0];

    return (
        <div className="product-detail-view">
            <div className="pd-card">
                <div className="row g-4">
                    <div className="col-lg-6">
                        <div className="pd-media">
                            {currentImage ? (
                                <img
                                    className="pd-main-image"
                                    src={`${IMG_URL}/${currentImage}`}
                                    alt={productData.product_name || "Product"}
                                />
                            ) : (
                                <img
                                    className="pd-main-image"
                                    src="https://via.placeholder.com/860x500?text=No+Image+Available"
                                    alt="Product placeholder"
                                />
                            )}
                        </div>

                        {images.length > 0 && (
                            <ul className="pd-thumbs">
                                {images.map((image, index) => (
                                    <li key={index}>
                                        <img
                                            src={`${IMG_URL}/${image}`}
                                            alt={`thumbnail-${index + 1}`}
                                            onClick={() => setActiveImage(index)}
                                            style={{
                                                borderColor: index === activeImage ? "var(--primary-color)" : "transparent"
                                            }}
                                        />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="col-lg-6">
                        <h3 className="pd-title">{productData.product_name || "Product"}</h3>

                        <div className="pd-rating">
                            <span>
                                <i className="bi bi-star-fill"></i>
                                <i className="bi bi-star-fill"></i>
                                <i className="bi bi-star-fill"></i>
                                <i className="bi bi-star-fill"></i>
                                <i className="bi bi-star-half"></i>
                            </span>
                            <span className="review-no">Featured product</span>
                        </div>

                        <p className="pd-description">
                            {productData.product_description || "No description provided for this product."}
                        </p>

                        <h4 className="pd-price">
                            Price <span>NRS {productData.product_price ?? 0}</span>
                        </h4>

                        <div className="pd-meta">
                            {productData.product_category?.category_name && (
                                <span className="pd-chip">
                                    <i className="bi bi-tag"></i>
                                    {productData.product_category.category_name}
                                </span>
                            )}
                            {productData.productColor && (
                                <span className="pd-chip">
                                    <i className="bi bi-palette"></i>
                                    {productData.productColor}
                                </span>
                            )}
                            {productData.product_model && (
                                <span className="pd-chip">
                                    <i className="bi bi-upc"></i>
                                    {productData.product_model}
                                </span>
                            )}
                            {typeof productData.stock === "number" && (
                                <span className="pd-chip">
                                    <i className="bi bi-boxes"></i>
                                    Stock: {productData.stock}
                                </span>
                            )}
                        </div>

                        {deleteProduct ? (
                            <div className="pd-actions">
                                <button className="btn furni-btn-outline" type="button">
                                    <Link to={'/admin/product/view'} className="text-decoration-none" style={{ color: 'inherit' }}>
                                        Cancel
                                    </Link>
                                </button>
                                <button className="btn btn-danger" type="button" onClick={handleDelete}>
                                    <i className="bi bi-trash me-1"></i> Delete Product
                                </button>
                            </div>
                        ) : (
                            <div className="pd-actions">
                                <button className="btn furni-btn-outline" type="button">
                                    <Link to={'/admin/product/view'} className="text-decoration-none" style={{ color: 'inherit' }}>
                                        <i className="bi bi-arrow-left me-1"></i> Back to List
                                    </Link>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
