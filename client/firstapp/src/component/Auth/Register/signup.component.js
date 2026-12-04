import React, { useEffect, useState, useCallback } from 'react';
import { Button } from '../../common/Button/Button.component';
import { Link, useNavigate } from "react-router-dom";
import { Notify } from '../../utility/toaster';
import httpClient from '../../utility/httpClient';
import { ErrorHandler } from '../../utility/ErrorHandler';
import "../Auth.css"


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
    const [showPassword, setShowPassword] = useState(false)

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
        <div className='auth-page'>
            <div className='auth-shell auth-shell-wide'>
                <aside className='auth-visual'>
                    <span className='auth-orb auth-orb-1'></span>
                    <span className='auth-orb auth-orb-2'></span>
                    <span className='auth-orb auth-orb-3'></span>
                    <div className='auth-visual-content'>
                        <Link to='/' className='auth-brand'>
                            <i className="bi bi-bag-heart-fill"></i> e-shop
                        </Link>
                        <h2 className='auth-visual-title'>Create your account</h2>
                        <p className='auth-visual-text'>
                            Join thousands of happy shoppers and unlock a smarter, faster way to shop online.
                        </p>
                        <ul className='auth-features'>
                            <li><i className="bi bi-tag-fill"></i> Exclusive member-only deals</li>
                            <li><i className="bi bi-box-seam"></i> Easy order tracking</li>
                            <li><i className="bi bi-shield-lock-fill"></i> Safe &amp; secure checkout</li>
                        </ul>
                    </div>
                </aside>

                <div className='auth-form-panel'>
                    <div className='auth-form-inner'>
                        <h1 className='auth-heading'>Register</h1>
                        <p className='auth-sub'>Create your account in just a few steps.</p>

                        <form onSubmit={handleSubmit} noValidate>
                            <div className='auth-form-grid'>
                                <div className='auth-field'>
                                    <label htmlFor='userName' className='auth-label'>Username</label>
                                    <div className='auth-input-wrap'>
                                        <i className="bi bi-person auth-icon"></i>
                                        <input
                                            type='text'
                                            id='userName'
                                            name="userName"
                                            value={formData.userName}
                                            className='auth-input'
                                            placeholder='e.g. johndoe'
                                            onChange={handleChange}
                                        />
                                    </div>
                                    {errors.userName && <div className='auth-error'><i className="bi bi-exclamation-circle"></i>{errors.userName}</div>}
                                </div>

                                <div className='auth-field'>
                                    <label htmlFor='email' className='auth-label'>Email Address</label>
                                    <div className='auth-input-wrap'>
                                        <i className="bi bi-envelope auth-icon"></i>
                                        <input
                                            type='email'
                                            id='email'
                                            name="email"
                                            value={formData.email}
                                            className='auth-input'
                                            placeholder='you@gmail.com'
                                            onChange={handleChange}
                                        />
                                    </div>
                                    {errors.email && <div className='auth-error'><i className="bi bi-exclamation-circle"></i>{errors.email}</div>}
                                </div>
                            </div>

                            <div className='auth-field'>
                                <label htmlFor='dob' className='auth-label'>Date Of Birth</label>
                                <div className='auth-input-wrap'>
                                    <i className="bi bi-calendar-event auth-icon"></i>
                                    <input
                                        type='date'
                                        id='dob'
                                        name="dob"
                                        value={formData.dob}
                                        className='auth-input'
                                        onChange={handleChange}
                                    />
                                </div>
                                {errors.dob && <div className='auth-error'><i className="bi bi-exclamation-circle"></i>{errors.dob}</div>}
                            </div>

                            <div className='auth-field'>
                                <label htmlFor='temporaryAddress' className='auth-label'>Temporary Address</label>
                                <div className='auth-input-wrap'>
                                    <i className="bi bi-geo-alt auth-icon"></i>
                                    <input
                                        type='text'
                                        id='temporaryAddress'
                                        name="temporaryAddress"
                                        value={formData.temporaryAddress}
                                        className='auth-input'
                                        onChange={handleChange}
                                        placeholder="Enter address or use live location"
                                    />
                                </div>
                                <button
                                    type="button"
                                    className='auth-location-btn'
                                    onClick={handleLocation}
                                    title="Get Live Location"
                                >
                                    <i className="bi bi-crosshair"></i> Use My Location
                                </button>
                                {errors.temporaryAddress && <div className='auth-error'><i className="bi bi-exclamation-circle"></i>{errors.temporaryAddress}</div>}
                            </div>

                            <div className='auth-field'>
                                <label htmlFor='permanentAddress' className='auth-label'>Permanent Address</label>
                                <div className='auth-input-wrap'>
                                    <i className="bi bi-house-door auth-icon"></i>
                                    <input
                                        type='text'
                                        id='permanentAddress'
                                        name="permanentAddress"
                                        value={formData.permanentAddress}
                                        className='auth-input'
                                        onChange={handleChange}
                                        placeholder='Enter your permanent address'
                                    />
                                </div>
                                {errors.permanentAddress && <div className='auth-error'><i className="bi bi-exclamation-circle"></i>{errors.permanentAddress}</div>}
                            </div>

                            <div className='auth-form-grid'>
                                <div className='auth-field'>
                                    <label htmlFor='password' className='auth-label'>New Password</label>
                                    <div className='auth-input-wrap'>
                                        <i className="bi bi-lock auth-icon"></i>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id='password'
                                            name='password'
                                            value={formData.password}
                                            className='auth-input has-toggle'
                                            placeholder='Create a password'
                                            onChange={handleChange}
                                        />
                                        <button
                                            type='button'
                                            className='auth-password-toggle'
                                            onClick={() => setShowPassword(prev => !prev)}
                                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        >
                                            <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                        </button>
                                    </div>
                                    {errors.password && <div className='auth-error'><i className="bi bi-exclamation-circle"></i>{errors.password}</div>}
                                </div>

                                <div className='auth-field'>
                                    <label htmlFor='confirmpassword' className='auth-label'>Confirm Password</label>
                                    <div className='auth-input-wrap'>
                                        <i className="bi bi-shield-lock auth-icon"></i>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id='confirmpassword'
                                            name='confirmpassword'
                                            value={formData.confirmpassword}
                                            className='auth-input'
                                            placeholder='Re-enter your password'
                                            onChange={handleChange}
                                        />
                                    </div>
                                    {errors.confirmpassword && <div className='auth-error'><i className="bi bi-exclamation-circle"></i>{errors.confirmpassword}</div>}
                                </div>
                            </div>

                            <div className='mt-2'>
                                <Button
                                    enabledLabel="Register"
                                    disabledLabel="Registering..."
                                    isSubmitting={isSubmitting}
                                    isValidForm={isValidForm}
                                    className="btn auth-submit"
                                ></Button>
                            </div>

                            <p className='auth-switch'>
                                Already have an account? <Link to={"/login"} className='auth-link'>Log in</Link>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}


