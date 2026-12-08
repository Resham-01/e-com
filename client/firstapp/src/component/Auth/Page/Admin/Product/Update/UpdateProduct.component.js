import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import httpClient from '../../../../../utility/httpClient';
import { ErrorHandler } from '../../../../../utility/ErrorHandler';
import { Notify } from '../../../../../utility/toaster';
import { AdminLayout } from '../../AdminLayout.component';
import { Loader } from '../../../../../common/Loader/Loader.component';
import { ProductForm } from '../ProductForm/ProductForm.component';

export const UpdateProduct = props => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isValidForm] = useState(true);
    const [product, setProduct] = useState({})
    const [isLoading, setIsLoading] = useState(false)
    const navigate = useNavigate()
    const { product_id } = useParams()
    
    useEffect(() => {
        setIsLoading(true)
        httpClient.GET(`/product/product_details/${product_id}`)
            .then(response => {
                setProduct(response.data)
            })
            .catch(err => {
                ErrorHandler(err)
            })
            .finally(() => {
                setIsLoading(false)
            })
    }, [product_id])

    const updateProduct = (product, files, imagesToRemove) => {
        setIsSubmitting(true);
        httpClient.UPLOAD("PUT", `/product/update_product/${product_id}`, { ...product, imagesToRemove }, files)
            .then(response => {
                Notify.ShowSuccess("Product Updated Successfully");
                navigate("/admin/product/view")
            })
            .catch(err => {
                ErrorHandler(err);
            })
            .finally(() => {
                setIsSubmitting(false);
            });
    };

    const goBack = () => {
        navigate(-1); // Navigates to the previous page
    };

    return (
        <AdminLayout
            title="Update Product"
            subtitle="Edit the details of an existing product."
        >
            <button type="button" className="admin-back-btn" onClick={goBack}>
                <i className="bi bi-arrow-left"></i> Back
            </button>
            {
                isLoading
                    ? <Loader />
                    : <ProductForm
                        title="Product Details"
                        enabledLabel="Update Product"
                        disabledLabel="Updating Product..."
                        isSubmitting={isSubmitting}
                        submitCallback={updateProduct}
                        isValidForm={isValidForm}
                        productData={product}
                    ></ProductForm>
            }
        </AdminLayout>
    );
}


