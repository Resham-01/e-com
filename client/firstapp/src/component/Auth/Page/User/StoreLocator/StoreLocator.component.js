import React, { useState, useEffect } from 'react';
import httpClient from '../../../../utility/httpClient';
import { toast } from 'react-toastify';
import './StoreLocator.component.css';

export const StoreLocator = () => {
    const [stores, setStores] = useState([]);
    const [userLocation, setUserLocation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [locationError, setLocationError] = useState(null);
    const [manualLocation, setManualLocation] = useState({
        latitude: '',
        longitude: ''
    });

    useEffect(() => {
        fetchStores();
        getCurrentLocation();
    }, []);

    const getCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    });
                },
                (error) => {
                    setLocationError('Unable to get your location. Please enter manually.');
                    console.error('Geolocation error:', error);
                }
            );
        } else {
            setLocationError('Geolocation is not supported by your browser.');
        }
    };

    const fetchStores = async () => {
        try {
            const response = await httpClient.GET('/store/');
            setStores(response.data);
        } catch (error) {
            console.error('Error fetching stores:', error);
            toast.error('Failed to load stores');
        } finally {
            setLoading(false);
        }
    };

    const findNearestStores = async () => {
        if (!userLocation && (!manualLocation.latitude || !manualLocation.longitude)) {
            toast.error('Please provide your location');
            return;
        }

        const location = userLocation || {
            latitude: parseFloat(manualLocation.latitude),
            longitude: parseFloat(manualLocation.longitude)
        };

        try {
            const response = await httpClient.GET(
                `/store/nearest?latitude=${location.latitude}&longitude=${location.longitude}&maxDistance=50`
            );
            setStores(response.data);
            toast.success(`Found ${response.data.length} nearby store(s)`);
        } catch (error) {
            console.error('Error finding nearest stores:', error);
            toast.error('Failed to find nearest stores');
        }
    };

    const formatHours = (hours) => {
        if (hours.closed) return 'Closed';
        return `${hours.open} - ${hours.close}`;
    };

    if (loading) {
        return <div className="store-locator-container"><div className="loader">Loading stores...</div></div>;
    }

    return (
        <div className="store-locator-container">
            <h1>Find a Store Near You</h1>

            <div className="location-section">
                <div className="location-input">
                    <h3>Enter Your Location</h3>
                    <div className="input-group">
                        <label>Latitude:</label>
                        <input
                            type="number"
                            step="any"
                            value={manualLocation.latitude}
                            onChange={(e) => setManualLocation({ ...manualLocation, latitude: e.target.value })}
                            placeholder="e.g., 40.7128"
                        />
                    </div>
                    <div className="input-group">
                        <label>Longitude:</label>
                        <input
                            type="number"
                            step="any"
                            value={manualLocation.longitude}
                            onChange={(e) => setManualLocation({ ...manualLocation, longitude: e.target.value })}
                            placeholder="e.g., -74.0060"
                        />
                    </div>
                    <button onClick={findNearestStores} className="btn btn-primary">
                        Find Nearest Stores
                    </button>
                    <button onClick={getCurrentLocation} className="btn btn-secondary">
                        Use My Current Location
                    </button>
                </div>

                {userLocation && (
                    <div className="current-location">
                        <p><strong>Current Location:</strong></p>
                        <p>Lat: {userLocation.latitude.toFixed(4)}, Lng: {userLocation.longitude.toFixed(4)}</p>
                    </div>
                )}

                {locationError && (
                    <div className="location-error">
                        <p>{locationError}</p>
                    </div>
                )}
            </div>

            <div className="stores-list">
                <h2>Stores {stores[0]?.distance && `(Sorted by Distance)`}</h2>
                {stores.length === 0 ? (
                    <p className="no-stores">No stores found. Please try a different location.</p>
                ) : (
                    stores.map((store) => (
                        <div key={store._id} className="store-card">
                            <div className="store-header">
                                <h3>{store.storeName}</h3>
                                {store.distance && (
                                    <span className="distance-badge">{store.distance} km away</span>
                                )}
                            </div>
                            <div className="store-details">
                                <div className="store-address">
                                    <p><strong>Address:</strong></p>
                                    <p>
                                        {store.address?.street}<br />
                                        {store.address?.city}, {store.address?.state} {store.address?.zipCode}<br />
                                        {store.address?.country}
                                    </p>
                                </div>
                                {store.phone && (
                                    <p><strong>Phone:</strong> {store.phone}</p>
                                )}
                                {store.email && (
                                    <p><strong>Email:</strong> {store.email}</p>
                                )}
                            </div>
                            <div className="store-hours">
                                <h4>Opening Hours</h4>
                                <div className="hours-grid">
                                    <div><strong>Monday:</strong> {formatHours(store.openingHours?.monday || {})}</div>
                                    <div><strong>Tuesday:</strong> {formatHours(store.openingHours?.tuesday || {})}</div>
                                    <div><strong>Wednesday:</strong> {formatHours(store.openingHours?.wednesday || {})}</div>
                                    <div><strong>Thursday:</strong> {formatHours(store.openingHours?.thursday || {})}</div>
                                    <div><strong>Friday:</strong> {formatHours(store.openingHours?.friday || {})}</div>
                                    <div><strong>Saturday:</strong> {formatHours(store.openingHours?.saturday || {})}</div>
                                    <div><strong>Sunday:</strong> {formatHours(store.openingHours?.sunday || {})}</div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

