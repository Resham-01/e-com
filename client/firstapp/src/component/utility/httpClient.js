import axios from "axios"

const BaseURL = "http://localhost:8000"

const myAxios = axios.create({
    baseURL: BaseURL,
});

const getHeader = (isSecured) => {
    let options = {
        "Content-Type": "application/json"
    }
    if (isSecured) {
        let token = null
        try {
            token = JSON.parse(localStorage.getItem("user_details") || "{}").token
        } catch { }
        options["Authorization"] = token || null
    }
    return options
}

const GET = (url, data, isSecured = false) => {
    return myAxios.get(url, {
        headers: getHeader(isSecured)
    })
}

const POST = (url, data, isSecured = false) => {
    return myAxios.post(url, data, {
        headers: getHeader(isSecured)
    })
}

const PUT = (url, data, isSecured = false) => {
    return myAxios.put(url, data, {
        headers: getHeader(isSecured)
    })
}

const DELETE = (url, isSecured = false) => {
    return myAxios.delete(url, {
        headers: getHeader(isSecured)
    })
}


const UPLOAD = (method, url, data, files = []) => {
    const xhr = new XMLHttpRequest()
    const formData = new FormData()

    for (const key in data) {
        if (key === "filesToUpload" || key === "imagesToRemove") continue
        const value = data[key]
        if (value === undefined || value === null) continue
        formData.append(key, value)
    }

    if (files.length) {
        files.forEach(item => formData.append("img", item))
    }

    const parseResponse = () => {
        try {
            return JSON.parse(xhr.responseText)
        } catch {
            return xhr.responseText
        }
    }

    return new Promise((resolve, reject) => {
        xhr.onreadystatechange = () => {
            if (xhr.readyState !== 4) return
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve({ data: parseResponse() })
            } else {
                reject({ response: { data: parseResponse() } })
            }
        }

        let token = null
        try {
            token = JSON.parse(localStorage.getItem("user_details") || "{}").token
        } catch { }

        xhr.open(method, `${BaseURL}${url}?token=${token || ""}`, true)
        xhr.send(formData)
    })
}


const httpClient = {
    GET,
    POST,
    PUT,
    DELETE,
    UPLOAD
}

export default httpClient;
