import React, { useEffect, useState } from "react"
import { AdminLayout } from "../../AdminLayout.component"
import { useNavigate, useParams } from "react-router-dom"
import httpClient from "../../../../../utility/httpClient"
import { ErrorHandler } from "../../../../../utility/ErrorHandler"
import { Loader } from "../../../../../common/Loader/Loader.component"
import './ProductDetails.component.css'
import { ProductInformation } from "../../../../../common/ProductInformation/ProductInformation.component"

export const ProductDetails = props => {
    const [product, setProudct] = useState({})
    const { product_id } = useParams()
    const [isLoading, setIsLoading] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        setIsLoading(true)
        httpClient.GET(`/product/product_details/${product_id}`)
            .then(response => {
                setProudct(response.data)
            })
            .catch(err => {
                ErrorHandler(err)
            })
            .finally(() => {
                setIsLoading(false)
            })
    }, [product_id])



    return (
        <AdminLayout
            title="Product Details"
            subtitle="Review the full information and images for this product."
        >
            <button type="button" className="admin-back-btn" onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left"></i> Back
            </button>
            {
                isLoading
                    ? <Loader />
                    :
                    <ProductInformation
                        productData={product}
                    ></ProductInformation>
            }
        </AdminLayout>
    )
}