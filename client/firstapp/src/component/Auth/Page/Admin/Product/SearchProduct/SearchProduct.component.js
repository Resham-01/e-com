import React, { useEffect, useState } from "react";
import { AdminLayout } from "../../AdminLayout.component";
import { Button } from "../../../../../common/Button/Button.component";
import httpClient from "../../../../../utility/httpClient";
import { ErrorHandler } from "../../../../../utility/ErrorHandler";
import { Notify } from "../../../../../utility/toaster";
import { ViewProduct } from "../View/ViewProduct.component";

const defaultForm = {
    product_name: "",
    color: '',
    minPrice: '',
    maxPrice: '',
    category: "",
    fromDate: '',
    toDate: '',
    model: '',
    salesDate: '',
    purchaseDate: '',
    multipleDateRange: "",
}

export const SearchProduct = props => {
    const [data, setData] = useState(defaultForm)
    const [allProducts, setAllProducts] = useState([])
    const [categories, setCategory] = useState([])
    const [selectedCategory, setSelectedCategory] = useState('')
    const [filteredProducts, setFilteredProducts] = useState([])
    const [searchResult, setSearchResult] = useState([])

    useEffect(() => {
        httpClient.GET("/product/search")
            .then(response => {
                var cats = []
                const products = Array.isArray(response.data) ? response.data : []
                products.forEach(item => {
                    const categoryName = item.product_category?.category_name
                    if (categoryName && !cats.includes(categoryName)) {
                        cats.push(categoryName)
                    }
                })
                setAllProducts(products)
                setCategory(cats)
            })
            .catch(err => {
                ErrorHandler(err)
            })
    }, [])

    useEffect(() => {
        if (selectedCategory === "") {
            setFilteredProducts(allProducts)
        }
        else {
            var filtered_product = allProducts.filter(item => item.product_category?.category_name === selectedCategory)
            setFilteredProducts(filtered_product)
        }
    }, [selectedCategory, allProducts])


    const handleChangeCategory = e => {
        const value = e.target.value
        setSelectedCategory(value)
        setData(pre => ({ ...pre, category: value }))
    }

    const handleSubmit = event => {
        event.preventDefault();
        httpClient.POST("/product/search_product", data, true)
        
            .then(response => {
                if (!response.data.length) {
                    return Notify.ShowInfo("No any product matched your search Query")
                }
                setSearchResult(response.data)
            })
            .catch(err => {
                ErrorHandler(err)
            })
    }

    const handleChange = e => {
        var { name, value, type, checked } = e.target;
        if (type === "checkbox") {
            value = checked
        }
        setData(pre => ({
            ...pre,
            [name]: value
        }))
    }

    const clearingData = e => {
        setSearchResult([])
        setData(defaultForm)
        setSelectedCategory('')
    }

    return (
        <>
            {
                searchResult && searchResult.length > 0 ?
                    <ViewProduct
                        searchResult={searchResult}
                        clearSearchData = {clearingData}
                    ></ViewProduct>
                    :
                    <AdminLayout
                        title="Search Products"
                        subtitle="Find products quickly using category, price, color, or dates."
                    >
                        <div className="form-container">
                            <h5>Advanced Product Search</h5>
                            <form onSubmit={handleSubmit}>

                                <div className="row">
                                    <div className="col-md-6 form-group mb-3">
                                        <label className="form-label">Category</label>
                                        <select className="form-select" name="category" onChange={handleChangeCategory}>
                                            <option value={""}>Select Category</option>
                                            {
                                                categories && categories.length && categories.map((category, index) => {
                                                    return <option key={index} value={category}>{category}</option>
                                                })
                                            }
                                        </select>
                                    </div>

                                    <div className="col-md-6 form-group mb-3">
                                        <label className="form-label">Product Name</label>
                                        <select className="form-select" name="product_name" onChange={handleChange} value={data.product_name || ""}>
                                            <option value="">Select Product</option>
                                            {
                                                filteredProducts && filteredProducts.length && filteredProducts.map(product => {
                                                    return <option key={product._id} value={product.product_name}>{product.product_name}</option>
                                                })
                                            }
                                        </select>
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="col-md-4 form-group mb-3">
                                        <label className="form-label">Color</label>
                                        <input type="text" className="form-control" name="color" onChange={handleChange} />
                                    </div>
                                    <div className="col-md-4 form-group mb-3">
                                        <label className="form-label">Minimum Price</label>
                                        <input type="number" className="form-control" name="minPrice" onChange={handleChange} />
                                    </div>
                                    <div className="col-md-4 form-group mb-3">
                                        <label className="form-label">Maximum Price</label>
                                        <input type="number" className="form-control" name="maxPrice" onChange={handleChange} />
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="col-md-6 form-group mb-3">
                                        <label className="form-label">From Date</label>
                                        <input type="date" className="form-control" name="from_date" onChange={handleChange} />
                                    </div>
                                    <div className="col-md-6 form-group mb-3">
                                        <div className="form-check mt-md-4 pt-md-2">
                                            <input type="checkbox" className="form-check-input" id="multipleDateRange" name="multipleDateRange" onChange={handleChange}></input>
                                            <label className="form-check-label" htmlFor="multipleDateRange">Multiple Date Range?</label>
                                        </div>
                                    </div>
                                </div>

                                {
                                    data.multipleDateRange &&
                                    <div className="row">
                                        <div className="col-md-6 form-group mb-3">
                                            <label className="form-label">To Date</label>
                                            <input type="date" className="form-control" name="to_date" onChange={handleChange} />
                                        </div>
                                    </div>
                                }

                                <div className="d-flex justify-content-end mt-4">
                                    <Button
                                        enabledLabel="Search Product"
                                        disabledLabel="Searching Product"
                                        isSubmitting={false}
                                        isValidForm={true}
                                        className="btn furni-btn px-4 py-2"
                                    />
                                </div>
                            </form>
                        </div>
                    </AdminLayout>
            }

        </>
    );
};
