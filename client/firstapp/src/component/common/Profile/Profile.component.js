import React, { useState } from 'react';
import { isAuthenticated } from '../../utility/isAuthenticated';
import "./Profile.component.css";

export const Profile = () => {
    let user = isAuthenticated();
    const [formData, setFormData] = useState({
        userName: user.userName || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        bio: user.bio || '',
        image: user.image?.[0] || 'https://via.placeholder.com/150'
    });
    const [isEditing, setIsEditing] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, image: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        // Here you would typically make an API call to update the user
        localStorage.setItem("user_details", JSON.stringify({
            ...user,
            ...formData,
            image: [formData.image] // Mocking the array structure
        }));

        // Notify.ShowSuccess("Profile updated successfully!"); 
        // Using alert for now if Notify is not globally available in this file context, 
        // but assuming we can import toast or similar. 
        // Let's assume standard alert or console for this mock, or if Notify is available.
        // I'll stick to simple state update for visual confirmation.
        setIsEditing(false);
        user = { ...user, ...formData, image: [formData.image] }; // Update local var for immediate re-render if needed
        alert("Profile updated successfully!");
    };

    const handleCancel = () => {
        setIsEditing(false);
        setFormData({
            userName: user.userName || '',
            email: user.email || '',
            phoneNumber: user.phoneNumber || '',
            bio: user.bio || '',
            image: user.image?.[0] || 'https://via.placeholder.com/150'
        });
    };

    return (
        <div className="furni-profile-wrapper fade-in">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-8 col-md-10">
                        <div className="furni-profile-card">
                            <div className="furni-profile-header"></div>

                            <div className="furni-profile-img-container">
                                <img
                                    src={formData.image || 'https://via.placeholder.com/150'}
                                    alt="Profile"
                                    className="furni-profile-img"
                                />
                            </div>

                            <div className="text-center mt-3">
                                <h2 className="furni-profile-name">{formData.userName}</h2>
                                <span className="furni-profile-role">{user.role || 'Member'}</span>
                            </div>

                            {isEditing ? (
                                <div className="furni-profile-edit">
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label">Username</label>
                                            <input
                                                type="text"
                                                name="userName"
                                                value={formData.userName}
                                                onChange={handleChange}
                                                className="form-control furni-input"
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">Email</label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                className="form-control furni-input"
                                                disabled
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">Phone Number</label>
                                            <input
                                                type="text"
                                                name="phoneNumber"
                                                value={formData.phoneNumber}
                                                onChange={handleChange}
                                                className="form-control furni-input"
                                            />
                                        </div>
                                        <div className="col-md-12">
                                            <label className="form-label">Bio</label>
                                            <textarea
                                                name="bio"
                                                value={formData.bio}
                                                onChange={handleChange}
                                                className="form-control furni-input"
                                                rows="3"
                                            ></textarea>
                                        </div>
                                        <div className="col-md-12">
                                            <label className="form-label">Change Profile Image</label>
                                            <input
                                                type="file"
                                                onChange={handleImageChange}
                                                className="form-control furni-input"
                                            />
                                        </div>
                                    </div>
                                    <div className="furni-btn-group">
                                        <button onClick={handleCancel} className="btn furni-btn-outline">Cancel</button>
                                        <button onClick={handleSave} className="btn furni-btn">Save Changes</button>
                                    </div>
                                </div>
                            ) : (
                                <div className="furni-profile-details">
                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="furni-detail-item">
                                                <span className="furni-detail-label">Email</span>
                                                <span className="furni-detail-value">{formData.email}</span>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="furni-detail-item">
                                                <span className="furni-detail-label">Phone</span>
                                                <span className="furni-detail-value">{formData.phoneNumber || 'Not provided'}</span>
                                            </div>
                                        </div>
                                        <div className="col-12">
                                            <div className="furni-detail-item">
                                                <span className="furni-detail-label">Bio</span>
                                                <span className="furni-detail-value">{formData.bio || 'No bio available yet.'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-center mt-4">
                                        <button onClick={() => setIsEditing(true)} className="btn furni-btn px-4">
                                            <i className="bi bi-pencil-square me-2"></i> Edit Profile
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
