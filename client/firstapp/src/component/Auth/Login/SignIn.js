import React, { useState } from 'react';
import { Button } from '../../common/Button/Button.component';
import 'react-toastify/dist/ReactToastify.css';
import { Link, useNavigate } from 'react-router-dom';
import { Notify } from '../../utility/toaster';
import httpClient from '../../utility/httpClient';
import { ErrorHandler } from '../../utility/ErrorHandler';
import "../Auth.css"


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
        <div className='auth-page'>
            <div className='auth-shell'>
                <aside className='auth-visual'>
                    <span className='auth-orb auth-orb-1'></span>
                    <span className='auth-orb auth-orb-2'></span>
                    <span className='auth-orb auth-orb-3'></span>
                    <div className='auth-visual-content'>
                        <Link to='/' className='auth-brand'>
                            <i className="bi bi-bag-heart-fill"></i> e-shop
                        </Link>
                        <h2 className='auth-visual-title'>Welcome back</h2>
                        <p className='auth-visual-text'>
                            Sign in to pick up right where you left off and continue your shopping journey with us.
                        </p>
                        <ul className='auth-features'>
                            <li><i className="bi bi-shield-check"></i> Secure &amp; private account</li>
                            <li><i className="bi bi-lightning-charge-fill"></i> Fast, one-tap checkout</li>
                            <li><i className="bi bi-truck"></i> Track every order in real time</li>
                        </ul>
                    </div>
                </aside>

                <div className='auth-form-panel'>
                    <div className='auth-form-inner'>
                        <h1 className='auth-heading'>Log In</h1>
                        <p className='auth-sub'>Enter your details to access your account.</p>

                        <form onSubmit={handleSubmit} noValidate>
                            <div className='auth-field'>
                                <label htmlFor='username' className='auth-label'>Username</label>
                                <div className='auth-input-wrap'>
                                    <i className="bi bi-person auth-icon"></i>
                                    <input
                                        type='text'
                                        id='username'
                                        name="userName"
                                        className='auth-input'
                                        placeholder='Enter your username'
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className='auth-field'>
                                <label htmlFor='password' className='auth-label'>Password</label>
                                <div className='auth-input-wrap'>
                                    <i className="bi bi-lock auth-icon"></i>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        id='password'
                                        name='password'
                                        className='auth-input has-toggle'
                                        placeholder='Enter your password'
                                        onChange={handleChange}
                                    />
                                    <button
                                        type='button'
                                        className='auth-password-toggle'
                                        onClick={toggleShowPassword}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                    </button>
                                </div>
                            </div>

                            <div className='auth-row'>
                                <label className='auth-check'>
                                    <input
                                        type="checkbox"
                                        checked={showPassword}
                                        onChange={toggleShowPassword}
                                    />
                                    <span>Show password</span>
                                </label>
                                <Link to={"/forgot-password"} className='auth-link-accent'>Forgot password?</Link>
                            </div>

                            <Button
                                enabledLabel="Login"
                                disabledLabel="Logging In..."
                                isSubmitting={isSubmitting}
                                isValidForm={isValidForm}
                                className="btn auth-submit"
                            ></Button>

                            <p className='auth-switch'>
                                Don't have an account? <Link to={"/register"} className='auth-link'>Create one</Link>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </div>

    )
}

