import React, { useEffect, useState, useCallback } from 'react';
import { Button } from '../../common/Button/Button.component';
import { Link, useNavigate } from "react-router-dom";
import { Notify } from '../../utility/toaster';
import httpClient from '../../utility/httpClient';
import { ErrorHandler } from '../../utility/ErrorHandler';
import "./Register.component.css"


const initialFormData = {
    userName: "",
    email: "",
    dob: "",
    temporaryAddress: "",
    permanentAddress: "",
    password: "",
    confirmpassword: ""
}

const initialErrors = {
    userName: "",
    email: "",
    dob: "",
    temporaryAddress: "",
    permanentAddress: "",
    password: "",
    confirmpassword: ""
};



export const SignUp = (props) => {
    const [formData, setFormData] = useState(initialFormData)
    const [errors, setErrors] = useState(initialErrors)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isValidForm, setIsValidForm] = useState(true)

    const navigate = useNavigate()

    const validateForm = useCallback(() => {
        let newErrors = { ...initialErrors };
        let isValid = true;

        if (!formData.userName) {
            newErrors.userName = "Required field";
            isValid = false;
        } else if (!/^[a-z]/.test(formData.username)) {
            newErrors.userName = "username must start with lowercase";
            isValid = false;
        } else if (formData.userName.length < 4) {
            newErrors.userName = "Username must be at least 4 characters";
            isValid = false;
        } else if (/[!@#$_\-@]/.test(formData.userName)) {
            newErrors.userName = "Username must not have any special character";
            isValid = false;
        }

        if (!formData.email) {
            newErrors.email = "Required field";
            isValid = false;
        } else if (/[A-Z]/.test(formData.email)) {
            newErrors.email = "Email must not contain any uppercase alphabet";
            isValid = false;
        } else if (!/[@]gmail[.]com$/.test(formData.email)) {
            newErrors.email = "Email must end with @gmail.com";
            isValid = false;
        }

        if (!formData.password) {
            newErrors.password = "Required field";
            isValid = false;
        } else if (!/[a-z]/.test(formData.password)) {
            newErrors.password = "Password must contain at least one lowercase alphabet";
            isValid = false;
        } else if (!/[A-Z]/.test(formData.password)) {
            newErrors.password = "Password must contain at least one uppercase alphabet";
            isValid = false;
        } else if (!/[!@#$%&*]/.test(formData.password)) {
            newErrors.password = "Password must contain at least one special character";
            isValid = false;
        } else if (!/[1-9]/.test(formData.password)) {
            newErrors.password = "Password must contain at least one number";
            isValid = false;
        } else if (formData.password.length < 8) {
            newErrors.password = "Password must contain at least 8 characters";
            isValid = false;
        } else if (formData.password.length > 15) {
            newErrors.password = "Password must not contain more than 15 characters";
            isValid = false;
        } else if (formData.confirmpassword && formData.password !== formData.confirmpassword) {
            newErrors.password = "Password doesn't match with Confirm Password";
            isValid = false;
        }

        if (!formData.confirmpassword) {
            newErrors.confirmpassword = "Required field";
            isValid = false;
        } else if (formData.confirmpassword !== formData.password) {
            newErrors.confirmpassword = "Confirm Password doesn't match with Password";
            isValid = false;
        }

        setErrors(newErrors);
        setIsValidForm(isValid);
    }, [formData]);


    useEffect(() => {
        console.log("form data: ", formData)
        validateForm();
    }, [formData, validateForm])


    const handleChange = e => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        })
    }



    const handleSubmit = event => {
        event.preventDefault()
        // toast.info("Registering.....")
        // axios.post(`${BaseURL}/auth/register`, formData, {
        //     headers: {
        //         "Content-Type": "application/json"
        //     }
        // })
        setIsSubmitting(true)
        httpClient.POST("auth/register", formData)
            .then(response => {
                Notify.ShowSuccess(`Welcome ${response.data.userName}, your registration was successful. Please log in.`)
                navigate("/login")
            })
            .catch(err => {
                ErrorHandler(err)
            })
            .finally(() => setIsSubmitting(false))
    }

    const handleLocation = () => {
        if ("geolocation" in navigator) {
            const toastId = Notify.ShowSuccess("Fetching location...", { autoClose: false });
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    try {
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                        const data = await response.json();
                        if (data && data.display_name) {
                            setFormData(prev => ({
                                ...prev,
                                temporaryAddress: data.display_name
                            }));
                            Notify.ShowSuccess("Location fetched successfully!");
                        }
                    } catch (error) {
                        console.error("Error fetching address", error);
                        Notify.ShowError("Failed to fetch address details.");
                    }
                },
                (error) => {
                    console.error("Geolocation error", error);
                    Notify.ShowError("Failed to get location. Please allow location access.");
                }
            );
        } else {
            Notify.ShowError("Geolocation is not supported by your browser.");
        }
    };

    return (
        <div className='furni-auth-wrapper'>
            <div className='furni-auth-card mw-100' style={{ maxWidth: '600px' }}>
                <h1 className='text-center furni-auth-title'>Register</h1>
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor='userName' className="form-label">Username</label>
                        <input
                            type='text'
                            name="userName"
                            value={formData.userName}
                            className='form-control furni-input'
                            onChange={handleChange}
                        />
                        {errors.userName && <div className="error text-danger small mt-1">{errors.userName}</div>}
                    </div>

                    <div className="mb-3">
                        <label htmlFor='email' className="form-label">Email Address</label>
                        <input
                            type='email'
                            name="email"
                            value={formData.email}
                            className='form-control furni-input'
                            onChange={handleChange}
                        />
                        {errors.email && <div className="error text-danger small mt-1">{errors.email}</div>}
                    </div>

                    <div className="mb-3">
                        <label htmlFor='dob' className="form-label">Date Of Birth</label>
                        <input
                            type='date'
                            name="dob"
                            value={formData.dob}
                            className='form-control furni-input'
                            onChange={handleChange}
                        />
                        {errors.dob && <div className="error text-danger small mt-1">{errors.dob}</div>}
                    </div>

                    <div className="mb-3">
                        <label htmlFor='temporaryAddress' className="form-label">Temporary Address</label>
                        <div className="input-group">
                            <input
                                type='text'
                                name="temporaryAddress"
                                value={formData.temporaryAddress}
                                className='form-control furni-input'
                                onChange={handleChange}
                                placeholder="Enter address or use live location"
                            />
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={handleLocation}
                                title="Get Live Location"
                            >
                                <i className="bi bi-geo-alt-fill"></i> Use My Location
                            </button>
                        </div>
                        {errors.temporaryAddress && <div className="error text-danger small mt-1">{errors.temporaryAddress}</div>}
                    </div>

                    <div className="mb-3">
                        <label htmlFor='permanentAddress' className="form-label">Permanent Address</label>
                        <input
                            type='text'
                            name="permanentAddress"
                            value={formData.permanentAddress}
                            className='form-control furni-input'
                            onChange={handleChange}
                        />
                        {errors.permanentAddress && <div className="error text-danger small mt-1">{errors.permanentAddress}</div>}
                    </div>

                    <div className="mb-3">
                        <label htmlFor='password' className="form-label">New Password</label>
                        <input
                            type='password'
                            name='password'
                            value={formData.password}
                            className='form-control furni-input'
                            onChange={handleChange}
                        />
                        {errors.password && <div className="error text-danger small mt-1">{errors.password}</div>}
                    </div>

                    <div className="mb-4">
                        <label htmlFor='confirmpassword' className="form-label">Confirm Password</label>
                        <input
                            type='password'
                            name='confirmpassword'
                            value={formData.confirmpassword}
                            className='form-control furni-input'
                            onChange={handleChange}
                        />
                        {errors.confirmpassword && <div className="error text-danger small mt-1">{errors.confirmpassword}</div>}
                    </div>

                    <Button
                        enabledLabel="Register"
                        // disabledLabel="Registering..."
                        isSubmitting={isSubmitting}
                        isValidForm={isValidForm}
                        className="btn furni-btn w-100"
                    ></Button>
                    <p className="mt-3 text-center">Already have an account? <Link to={"/login"} className='furni-link-text'>Login</Link></p>
                </form>
            </div>
        </div>
    )
}


