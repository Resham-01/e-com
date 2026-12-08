import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ErrorHandler } from '../../../../../utility/ErrorHandler';
import httpClient from '../../../../../utility/httpClient';
import { Button } from '../../../../../common/Button/Button.component';
import { DateFormat } from '../../../../../utility/DateFormat';

export const ProductForm = (props) => {
    const [data, setData] = useState({
        product_name: '',
        product_category: '',
        product_price: '',
        productColor: '',
        mfg: '',
        expiryDate: '',
        product_description: '',
        warrentyStatus: false,
        warrentyPeriod: '',
        product_model: '',
        discountedItem: false,
        discountedType: '',
        discountedValue: '',
        product_tag: '',
        stock: 0,
        isAvailable: true,
        filesToUpload: [],
        imagesToRemove: [] // New state for tracking images to remove
    });

    const [categories, setCategories] = useState([])
    const [isDragging, setIsDragging] = useState(false)
    const fileInputRef = useRef(null)
    const IMG_URL = 'http://localhost:8000/file/images'

    // object destruct
    const { product_name, product_category, product_price, productColor, mfg, expiryDate, product_description, warrentyStatus, warrentyPeriod, product_model, discountedItem, discountedType, discountedValue, product_tag, stock, isAvailable, filesToUpload, imagesToRemove } = data

    useEffect(() => {
        httpClient.GET("/category/view_category")
            .then(response => {
                setCategories(response.data)
            })
            .catch(err => {
                ErrorHandler(err)
            })
    }, [])

    useEffect(() => {
        if (props.productData) {
            setData(pre => ({
                ...pre,
                ...props.productData,
                product_category: props.productData.product_category?._id || props.productData.product_category || "",
                product_tag: Array.isArray(props.productData.product_tag)
                    ? props.productData.product_tag.join(",")
                    : (props.productData.product_tag || ""),
                warrentyStatus: props.productData.warrentyStatus === true,
                discountedItem: props.productData.product_discount?.discountedItem === true,
                discountedType: props.productData.product_discount?.discountedType || "",
                discountedValue: props.productData.product_discount?.discountedValue || "",
                stock: props.productData.stock ?? 0,
                isAvailable: props.productData.isAvailable !== false,
                filesToUpload: [],
                imagesToRemove: [] // Reset images to remove on update
            }))
        }
    }, [props.productData])

    useEffect(() => {
        const preventWindowDrop = event => event.preventDefault()
        window.addEventListener('dragover', preventWindowDrop)
        window.addEventListener('drop', preventWindowDrop)
        return () => {
            window.removeEventListener('dragover', preventWindowDrop)
            window.removeEventListener('drop', preventWindowDrop)
        }
    }, [])

    const addFiles = (fileList) => {
        const images = Array.from(fileList || []).filter(file => !file.type || file.type.startsWith('image/'))
        if (!images.length) return
        setData(prevState => ({
            ...prevState,
            filesToUpload: [...prevState.filesToUpload, ...images]
        }))
    }

    const handleChange = e => {
        var { name, value, type, checked, files } = e.target;

        if (files) {
            addFiles(files)
            e.target.value = ""
        }
        else if (type === "checkbox") {
            setData(prevState => ({
                ...prevState,
                [name]: checked
            }))
        }
        else {
            setData(prevState => ({
                ...prevState,
                [name]: value
            }))
        }
    };

    const handleDragOver = e => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(true)
    }

    const handleDragLeave = e => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)
    }

    const handleDrop = e => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)
        addFiles(e.dataTransfer?.files)
    }

    const toggleImageRemove = (image) => {
        setData(prevState => {
            const alreadyMarked = prevState.imagesToRemove.includes(image)
            return {
                ...prevState,
                imagesToRemove: alreadyMarked
                    ? prevState.imagesToRemove.filter(item => item !== image)
                    : [...prevState.imagesToRemove, image]
            }
        })
    }

    const handleNewImageRemove = (index) => {
        setData(prevState => ({
            ...prevState,
            filesToUpload: prevState.filesToUpload.filter((_, i) => i !== index)
        }))
    }

    const handleSubmit = e => {
        e.preventDefault();
        props.submitCallback(data, filesToUpload, imagesToRemove);
    };

    const previousImages = props.productData && props.productData.product_img && props.productData.product_img.length > 0
        ? props.productData.product_img
        : []

    const filePreviews = useMemo(
        () => filesToUpload.map(file => URL.createObjectURL(file)),
        [filesToUpload]
    )

    const imageData = previousImages.length > 0 &&
        <>
            <label className="form-label d-block">Previous Images</label>
            <div className="image-gallery">
                {
                    previousImages.map((image, index) => {
                        const marked = imagesToRemove.includes(image)
                        return (
                            <div
                                key={index}
                                className={`image-thumb ${marked ? 'is-removed' : ''}`}
                                onClick={() => toggleImageRemove(image)}
                                title={marked ? 'Click to keep this image' : 'Click to remove this image'}
                            >
                                <img src={`${IMG_URL}/${image}`} alt={`previous-${index + 1}`} />
                                <span className="image-thumb-badge">
                                    <i className={`bi ${marked ? 'bi-arrow-counterclockwise' : 'bi-x-lg'}`}></i>
                                </span>
                            </div>
                        )
                    })
                }
            </div>
            {imagesToRemove.length > 0 && (
                <small className="text-danger d-block mb-3">
                    {imagesToRemove.length} image{imagesToRemove.length === 1 ? '' : 's'} will be removed on save.
                </small>
            )}
        </>

    const newImageData = filesToUpload.length > 0 &&
        <>
            <label className="form-label d-block">New Images ({filesToUpload.length})</label>
            <div className="image-gallery">
                {
                    filesToUpload.map((file, index) => (
                        <div key={index} className="image-thumb">
                            <img src={filePreviews[index]} alt={`new-${index + 1}`} />
                            <span
                                className="image-thumb-badge is-danger"
                                onClick={() => handleNewImageRemove(index)}
                                title="Remove this image"
                            >
                                <i className="bi bi-x-lg"></i>
                            </span>
                        </div>
                    ))
                }
            </div>
        </>

    return (
        <div className="form-container">
            <h5 className='font-weight-bold furni-title mb-4'>{props.title}</h5>
            <form onSubmit={handleSubmit}>
                <div className="row">
                    <div className="col-md-6 form-group mb-3">
                        <label className="form-label" htmlFor="product_name">Product Name</label>
                        <input
                            name="product_name"
                            id="product_name"
                            value={product_name}
                            className="form-control furni-input"
                            onChange={handleChange} required />
                    </div>
                    <div className="col-md-6 form-group mb-3">
                        <label className="form-label" htmlFor="product_category">Product Category</label>
                        <select name='product_category' value={product_category} onChange={handleChange} className='form-select furni-input' required>
                            <option value="">Choose Category</option>
                            {
                                categories.map((category, index) => {
                                    return <option key={index} value={category._id}>{category.category_name}</option>
                                })
                            }
                        </select>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-4 form-group mb-3">
                        <label className="form-label" htmlFor="product_price">Product Price</label>
                        <input
                            name="product_price"
                            id="product_price"
                            value={product_price}
                            className="form-control furni-input"
                            onChange={handleChange} required />
                    </div>
                    <div className="col-md-4 form-group mb-3">
                        <label className="form-label" htmlFor="productColor">Product Color</label>
                        <input
                            name="productColor"
                            id="productColor"
                            value={productColor}
                            className="form-control furni-input"
                            onChange={handleChange} required />
                    </div>
                    <div className="col-md-4 form-group mb-3">
                        <label className="form-label" htmlFor="prodcut_model">Product Model</label>
                        <input
                            name="product_model"
                            id="prodcut_model"
                            value={product_model}
                            className="form-control furni-input"
                            onChange={handleChange} required />
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6 form-group mb-3">
                        <label className="form-label" htmlFor="stock">Stock Quantity</label>
                        <input
                            type="number"
                            name="stock"
                            id="stock"
                            min="0"
                            value={stock}
                            className="form-control furni-input"
                            onChange={handleChange} required />
                        <small className="text-muted">0 means stock is not tracked.</small>
                    </div>
                    <div className="col-md-6 form-group mb-3 form-check mt-4">
                        <input
                            type="checkbox"
                            name="isAvailable"
                            id="isAvailable"
                            className="form-check-input"
                            checked={isAvailable}
                            onChange={handleChange} />
                        <label className="form-check-label" htmlFor="isAvailable">Available for purchase</label>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6 form-group mb-3">
                        <label className="form-label" htmlFor="mfg">Manufacturing Date</label>
                        <input
                            type="date"
                            name="mfg"
                            id="mfg"
                             value={mfg ? DateFormat(mfg) : ''}
                            className="form-control furni-input"
                            onChange={handleChange} required />
                    </div>
                    <div className="col-md-6 form-group mb-3">
                        <label className="form-label" htmlFor="expiryDate">Expiry Date</label>
                        <input
                            type="date"
                            name="expiryDate"
                            id="expiryDate"
                             value={expiryDate ? DateFormat(expiryDate) : ''}
                            className="form-control furni-input"
                            onChange={handleChange} required />
                    </div>
                </div>

                <div className="form-group mb-3">
                    <label className="form-label" htmlFor="product_description">Product Description</label>
                    <textarea
                        name="product_description"
                        id="product_description"
                        value={product_description}
                        className="form-control furni-input"
                        rows="4"
                        onChange={handleChange} required></textarea>
                </div>

                <div className="form-group mb-3">
                    <label className="form-label" htmlFor="prodcut_tag">Product Tag (comma separated)</label>
                    <input
                        name="product_tag"
                        id="prodcut_tag"
                        value={product_tag}
                        className="form-control furni-input"
                        onChange={handleChange} required />
                </div>

                <div className="row mb-3">
                    <div className="col-md-6">
                        <div className="form-check mb-2">
                            <input
                            type="checkbox"
                            name="warrentyStatus"
                            className='form-check-input'
                            id="warrentyStatus"
                            checked={warrentyStatus}
                            onChange={handleChange} />
                            <label htmlFor="warrentyStatus" className='form-check-label'>Warranty Status</label>
                        </div>
                        {
                            warrentyStatus &&
                            <div className="form-group ps-4">
                                <label className="form-label" htmlFor="warrentyPeriod">Warranty Period</label>
                                <input
                                    name="warrentyPeriod"
                                    id="warrentyPeriod"
                                    value={warrentyPeriod}
                                    className="form-control furni-input"
                                    onChange={handleChange} />
                            </div>
                        }
                    </div>
                    <div className="col-md-6">
                        <div className="form-check mb-2">
                            <input
                            type="checkbox"
                            name="discountedItem"
                            className='form-check-input'
                            id="discountedItem"
                            checked={discountedItem}
                            onChange={handleChange} />
                            <label htmlFor="discountedItem" className='form-check-label'>Discounted Item</label>
                        </div>

                        {
                            discountedItem &&
                            <div className="ps-4">
                                <div className="form-group mb-2">
                                    <label className="form-label" htmlFor="discountedType">Discounted Type</label>
                                    <select
                                        name="discountedType"
                                        id="discountedType"
                                        value={discountedType}
                                        className="form-select furni-input"
                                        onChange={handleChange}>
                                        <option value="">Select Discount Type</option>
                                        <option value="percentage">Percentage</option>
                                        <option value="quantity">Quantity</option>
                                        <option value="value">Value</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="discountedValue">Discounted Value</label>
                                    <input
                                        name="discountedValue"
                                        id="discountedValue"
                                        value={discountedValue}
                                        className="form-control furni-input"
                                        onChange={handleChange} />
                                </div>
                            </div>
                        }
                    </div>
                </div>

                <div className="form-group mb-3">
                    {props.productData && imageData}
                </div>

                <div className="form-group mb-3">
                    {newImageData}
                </div>

                <div className="form-group mb-4">
                    <label className="form-label">
                        {props.productData ? "Add New Images" : "Product Images"}
                    </label>

                    <div
                        className={`upload-dropzone ${isDragging ? 'is-dragging' : ''}`}
                        onClick={() => fileInputRef.current && fileInputRef.current.click()}
                        onDragOver={handleDragOver}
                        onDragEnter={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        role="button"
                        tabIndex={0}
                        onKeyDown={event => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault()
                                fileInputRef.current && fileInputRef.current.click()
                            }
                        }}
                    >
                        <i className="bi bi-cloud-arrow-up upload-icon"></i>
                        <p className="upload-title">
                            {isDragging ? "Drop your images here" : "Drag & drop images here"}
                        </p>
                        <p className="upload-sub">or click to browse &middot; PNG, JPG, JPEG, WEBP</p>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        id="product_image"
                        className="upload-input"
                        accept="image/*"
                        multiple
                        onChange={handleChange} />

                    <small className="text-muted">
                        You can select or drop one or more images.
                        {props.productData ? " Existing images stay unless you remove them." : ""}
                    </small>
                </div>

                <Button
                    enabledLabel={props.enabledLabel}
                    disabledLabel={props.disabledLabel}
                    isSubmitting={props.isSubmitting}
                    isValidForm={props.isValidForm}
                    className="btn furni-btn px-4 py-2"
                ></Button>
            </form>
        </div>
    );
};

