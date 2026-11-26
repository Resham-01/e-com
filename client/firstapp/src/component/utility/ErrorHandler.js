import { Notify } from "./toaster"

export const ErrorHandler = (err) => {
    let errMsg = "Something went wrong"
    const data = typeof err === "string" ? err : err?.response?.data

    if (data && typeof data === "object") {
        if (data.msg) {
            errMsg = data.msg
        } else if (typeof data.err === "string") {
            errMsg = data.err
        } else if (data.err?.message) {
            errMsg = data.err.message
        } else if (data.err?.errors) {
            errMsg = Object.values(data.err.errors).map(item => item.message).join(", ")
        }
    } else if (typeof data === "string" && data) {
        errMsg = data
    } else if (err?.message) {
        errMsg = err.message
    }

    Notify.ShowError(errMsg)
}

