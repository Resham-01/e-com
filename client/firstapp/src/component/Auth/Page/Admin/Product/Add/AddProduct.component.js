import React, { useState } from 'react';
import { AdminLayout } from "../../AdminLayout.component";
import { ProductForm } from "../ProductForm/ProductForm.component";
import httpClient from "../../../../../utility/httpClient";
import { ErrorHandler } from "../../../../../utility/ErrorHandler";
import { Notify } from "../../../../../utility/toaster";
import { useNavigate } from 'react-router-dom';

export const AddProduct = props => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isValidForm, setIsValidForm] = useState(true);
    const navigate = useNavigate()

    const addProduct = (product, files) => {
        // setIsSubmitting(true);
        if (!isValidForm) {
            Notify.ShowError("Please correct the errors in the form.");
            return;
        }

        setIsSubmitting(true);
        
        httpClient.UPLOAD("POST", "/product/add_product", product,files)
            .then(response => {
                Notify.ShowSuccess("Product Added Successfully");
                setIsSubmitting(false);
                navigate("/admin/product/view")
            })
            .catch(err => {
                setIsSubmitting(false);
                ErrorHandler(err);
            });






        // httpClient.POST("/product/add_product", product, true)
        //     .then(response => {
        //         Notify.ShowSuccess("Product Added Successfully");
        //         setIsSubmitting(false);
        //         navigate("/admin/product/view")
        //     })
        //     .catch(err => {
        //         setIsSubmitting(false);
        //         ErrorHandler(err);
        //     });
    };

    return (
        <AdminLayout
            title="Add Product"
            subtitle="List a new product in your store catalog."
        >
            <ProductForm
                title="Product Details"
                enabledLabel="Add Product"
                disabledLabel="Adding Product..."
                isSubmitting={isSubmitting}
                submitCallback={addProduct}
                isValidForm={isValidForm}
            ></ProductForm>
        </AdminLayout>
    );
}
