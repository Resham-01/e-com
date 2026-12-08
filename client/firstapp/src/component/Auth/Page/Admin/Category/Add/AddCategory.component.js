import { useState } from "react"
import { AdminLayout } from "../../AdminLayout.component"
import { CategoryForm } from "../CategoryForm/CategoryForm.component"
import httpClient from "../../../../../utility/httpClient"
import { ErrorHandler } from "../../../../../utility/ErrorHandler"
import { Notify } from "../../../../../utility/toaster"
import { useNavigate } from "react-router-dom"

export const AddCategory = props => {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isValidForm, setIsValidForm] = useState(true)
    const navigate = useNavigate()

    const add = category => {
        setIsSubmitting(true)
        httpClient.POST("/category/add_category", category, true)
            .then(response => {
                setIsSubmitting(false)
                Notify.ShowSuccess("Category Added Successfully")
                navigate("/admin/category/view")
            })
            .catch(err => {
                setIsSubmitting(false)
                ErrorHandler(err)
            })
    }

    return (
        <AdminLayout
            title="Add Category"
            subtitle="Create a new category to group related products."
        >
            <CategoryForm
                title="Category Details"
                enabledLabel="Add Category"
                disabledLabel="Adding Category..."
                isSubmitting={isSubmitting}
                submitCallback={add}
                isValidForm={isValidForm}
            ></CategoryForm>
        </AdminLayout>
    )
}

