import React, { useState } from 'react';
import { Button } from '../../common/Button/Button.component';
import 'react-toastify/dist/ReactToastify.css';
import { Link, useNavigate } from 'react-router-dom';
import { Notify } from '../../utility/toaster';
import httpClient from '../../utility/httpClient';
import { ErrorHandler } from '../../utility/ErrorHandler';
import "./Login.component.css"


const initialFormData = {
    userName: "",
    password: ""
}

export const SignIn = props => {

    const [formData, setFormData] = useState(initialFormData)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isValidForm, setIsValidForm] = useState(false);

    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    const handleChange = (event) => {
        const { name, value } = event.target;
        const updatedFormData = {
            ...formData,
            [name]: value
        };
        setFormData(updatedFormData);
        setIsValidForm(updatedFormData.userName.trim() !== '' && updatedFormData.password.trim() !== '');
    };

    const handleSubmit = event => {
        event.preventDefault()
        setIsSubmitting(true)

        httpClient.POST("auth/login", formData)
            .then(response => {
                Notify.ShowSuccess(`Welcome ${formData.userName}`)

                const userDetails = response.data.user_details;
                localStorage.setItem("user_details", JSON.stringify(userDetails))
                window.dispatchEvent(new Event("cartChanged"))

                if (userDetails.role === "admin") {
                    navigate("/admin/dashboard")
                }
                else {
                    navigate("/")
                }
            })
            .catch(err => {
                ErrorHandler(err)
                setIsSubmitting(false)
            })
    }

    const toggleShowPassword = () => {
        setShowPassword(!showPassword);
    };

    return (
        <div className='furni-auth-wrapper'>
            <div className='furni-auth-card'>
                <h1 className='text-center furni-auth-title'>Log In</h1>
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor='username' className="form-label">Username</label>
                        <input
                            type='text'
                            name="userName"
                            className='form-control furni-input'
                            onChange={handleChange}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor='password' className="form-label">Password</label>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name='password'
                            className='form-control furni-input'
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-check mb-3">
                        <input
                            type="checkbox"
                            className="form-check-input"
                            id="showPassword"
                            checked={showPassword}
                            onChange={toggleShowPassword}
                        />
                        <label className="form-check-label" htmlFor="showPassword">
                            Show Password
                        </label>
                    </div>

                    <Button
                        enabledLabel="Login"
                        disabledLabel="Logging In..."
                        isSubmitting={isSubmitting}
                        isValidForm={isValidForm}
                        className="btn furni-btn w-100"
                    ></Button>
                    <div className="d-flex justify-content-between mt-3 text-sm">
                        <p>Don't have an Account? <Link to={"/register"} className='furni-link-text'>Register</Link></p>
                        <Link to={"/forgot-password"} className='furni-link-danger'>Forgot password?</Link>
                    </div>
                </form>
            </div>
        </div>

    )
}

