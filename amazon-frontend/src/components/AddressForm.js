import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { createAddress, updateAddress } from '../actions/AddressAction';
import '../styles/AddressForm.css';

const COUNTRIES = [
    'India',
    'United States',
    'United Kingdom',
    'Canada',
    'Australia',
    'Germany',
    'France',
    'Japan',
    'China',
    'Brazil',
    'Mexico',
    'South Korea',
    'Italy',
    'Spain',
    'Netherlands',
    'Singapore',
    'New Zealand',
    'South Africa',
    'United Arab Emirates',
    'Saudi Arabia',
];

const validateField = (name, value) => {
    switch (name) {
        case 'fullName':
            if (!value.trim()) return 'Full name is required';
            if (value.trim().length < 2 || value.trim().length > 100)
                return 'Full name must be between 2 and 100 characters';
            if (!/^[a-zA-Z\s]+$/.test(value.trim()))
                return 'Full name must contain only letters and spaces';
            return '';
        case 'mobileNumber':
            if (!value.trim()) return 'Mobile number is required';
            if (!/^\d+$/.test(value.trim()))
                return 'Mobile number must contain only digits';
            if (value.trim().length < 10 || value.trim().length > 15)
                return 'Mobile number must be between 10 and 15 digits';
            return '';
        case 'addressLine1':
            if (!value.trim()) return 'Address line 1 is required';
            if (value.trim().length < 5 || value.trim().length > 200)
                return 'Address line 1 must be between 5 and 200 characters';
            return '';
        case 'addressLine2':
            if (value.trim().length > 200)
                return 'Address line 2 must not exceed 200 characters';
            return '';
        case 'city':
            if (!value.trim()) return 'City is required';
            if (value.trim().length < 2 || value.trim().length > 100)
                return 'City must be between 2 and 100 characters';
            return '';
        case 'state':
            if (!value.trim()) return 'State is required';
            if (value.trim().length < 2 || value.trim().length > 100)
                return 'State must be between 2 and 100 characters';
            return '';
        case 'postalCode':
            if (!value.trim()) return 'Postal code is required';
            if (!/^[a-zA-Z0-9]+$/.test(value.trim()))
                return 'Postal code must be alphanumeric';
            if (value.trim().length < 3 || value.trim().length > 10)
                return 'Postal code must be between 3 and 10 characters';
            return '';
        case 'country':
            if (!value.trim()) return 'Country is required';
            if (!COUNTRIES.includes(value))
                return 'Please select a valid country';
            return '';
        case 'landmark':
            if (value.trim().length > 100)
                return 'Landmark must not exceed 100 characters';
            return '';
        default:
            return '';
    }
};

const AddressForm = ({ existingAddress }) => {
    const dispatch = useDispatch();
    const history = useHistory();

    const addressCreate = useSelector((state) => state.addressCreate);
    const { loading: createLoading, success: createSuccess, error: createError } = addressCreate;

    const addressUpdate = useSelector((state) => state.addressUpdate);
    const { loading: updateLoading, success: updateSuccess, error: updateError } = addressUpdate;

    const [formData, setFormData] = useState({
        fullName: '',
        mobileNumber: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        country: '',
        landmark: '',
    });

    const [errors, setErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        if (existingAddress) {
            setFormData({
                fullName: existingAddress.fullName || '',
                mobileNumber: existingAddress.mobileNumber || '',
                addressLine1: existingAddress.addressLine1 || '',
                addressLine2: existingAddress.addressLine2 || '',
                city: existingAddress.city || '',
                state: existingAddress.state || '',
                postalCode: existingAddress.postalCode || '',
                country: existingAddress.country || '',
                landmark: existingAddress.landmark || '',
            });
        }
    }, [existingAddress]);

    useEffect(() => {
        if (createSuccess || updateSuccess) {
            setSuccessMessage('Address saved successfully!');
            const timer = setTimeout(() => {
                history.push('/profile/addresses');
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [createSuccess, updateSuccess, history]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        const error = validateField(name, value);
        setErrors((prev) => ({ ...prev, [name]: error }));
    };

    const validateForm = () => {
        const newErrors = {};
        Object.keys(formData).forEach((field) => {
            const error = validateField(field, formData[field]);
            if (error) {
                newErrors[field] = error;
            }
        });
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (isDefault) => {
        if (!validateForm()) return;

        const addressData = { ...formData, isDefault };

        if (existingAddress && existingAddress._id) {
            dispatch(updateAddress(existingAddress._id, addressData));
        } else {
            dispatch(createAddress(addressData));
        }
    };

    const isLoading = createLoading || updateLoading;
    const errorMessage = createError || updateError;

    return (
        <div className="address-form-container">
            <form className="address-form" onSubmit={(e) => e.preventDefault()}>
                <h1>{existingAddress ? 'Edit Address' : 'Add New Address'}</h1>

                {successMessage && (
                    <div className="address-form-success">{successMessage}</div>
                )}

                {errorMessage && (
                    <div className="address-form-error">{errorMessage}</div>
                )}

                <div className="address-form-field">
                    <label htmlFor="fullName">Full Name *</label>
                    <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        placeholder="Enter full name"
                        value={formData.fullName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-required="true"
                        aria-invalid={!!errors.fullName}
                        aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                    />
                    {errors.fullName && (
                        <span id="fullName-error" className="field-error" role="alert">
                            {errors.fullName}
                        </span>
                    )}
                </div>

                <div className="address-form-field">
                    <label htmlFor="mobileNumber">Mobile Number *</label>
                    <input
                        type="text"
                        id="mobileNumber"
                        name="mobileNumber"
                        placeholder="Enter mobile number"
                        value={formData.mobileNumber}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-required="true"
                        aria-invalid={!!errors.mobileNumber}
                        aria-describedby={errors.mobileNumber ? 'mobileNumber-error' : undefined}
                    />
                    {errors.mobileNumber && (
                        <span id="mobileNumber-error" className="field-error" role="alert">
                            {errors.mobileNumber}
                        </span>
                    )}
                </div>

                <div className="address-form-field">
                    <label htmlFor="addressLine1">Address Line 1 *</label>
                    <input
                        type="text"
                        id="addressLine1"
                        name="addressLine1"
                        placeholder="Enter street address"
                        value={formData.addressLine1}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-required="true"
                        aria-invalid={!!errors.addressLine1}
                        aria-describedby={errors.addressLine1 ? 'addressLine1-error' : undefined}
                    />
                    {errors.addressLine1 && (
                        <span id="addressLine1-error" className="field-error" role="alert">
                            {errors.addressLine1}
                        </span>
                    )}
                </div>

                <div className="address-form-field">
                    <label htmlFor="addressLine2">Address Line 2</label>
                    <input
                        type="text"
                        id="addressLine2"
                        name="addressLine2"
                        placeholder="Apartment, suite, etc. (optional)"
                        value={formData.addressLine2}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.addressLine2}
                        aria-describedby={errors.addressLine2 ? 'addressLine2-error' : undefined}
                    />
                    {errors.addressLine2 && (
                        <span id="addressLine2-error" className="field-error" role="alert">
                            {errors.addressLine2}
                        </span>
                    )}
                </div>

                <div className="address-form-row">
                    <div className="address-form-field">
                        <label htmlFor="city">City *</label>
                        <input
                            type="text"
                            id="city"
                            name="city"
                            placeholder="Enter city"
                            value={formData.city}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-required="true"
                            aria-invalid={!!errors.city}
                            aria-describedby={errors.city ? 'city-error' : undefined}
                        />
                        {errors.city && (
                            <span id="city-error" className="field-error" role="alert">
                                {errors.city}
                            </span>
                        )}
                    </div>

                    <div className="address-form-field">
                        <label htmlFor="state">State *</label>
                        <input
                            type="text"
                            id="state"
                            name="state"
                            placeholder="Enter state"
                            value={formData.state}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-required="true"
                            aria-invalid={!!errors.state}
                            aria-describedby={errors.state ? 'state-error' : undefined}
                        />
                        {errors.state && (
                            <span id="state-error" className="field-error" role="alert">
                                {errors.state}
                            </span>
                        )}
                    </div>
                </div>

                <div className="address-form-row">
                    <div className="address-form-field">
                        <label htmlFor="postalCode">Postal Code *</label>
                        <input
                            type="text"
                            id="postalCode"
                            name="postalCode"
                            placeholder="Enter postal code"
                            value={formData.postalCode}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-required="true"
                            aria-invalid={!!errors.postalCode}
                            aria-describedby={errors.postalCode ? 'postalCode-error' : undefined}
                        />
                        {errors.postalCode && (
                            <span id="postalCode-error" className="field-error" role="alert">
                                {errors.postalCode}
                            </span>
                        )}
                    </div>

                    <div className="address-form-field">
                        <label htmlFor="country">Country *</label>
                        <select
                            id="country"
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-required="true"
                            aria-invalid={!!errors.country}
                            aria-describedby={errors.country ? 'country-error' : undefined}
                        >
                            <option value="">Select a country</option>
                            {COUNTRIES.map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>
                        {errors.country && (
                            <span id="country-error" className="field-error" role="alert">
                                {errors.country}
                            </span>
                        )}
                    </div>
                </div>

                <div className="address-form-field">
                    <label htmlFor="landmark">Landmark</label>
                    <input
                        type="text"
                        id="landmark"
                        name="landmark"
                        placeholder="Nearby landmark (optional)"
                        value={formData.landmark}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-invalid={!!errors.landmark}
                        aria-describedby={errors.landmark ? 'landmark-error' : undefined}
                    />
                    {errors.landmark && (
                        <span id="landmark-error" className="field-error" role="alert">
                            {errors.landmark}
                        </span>
                    )}
                </div>

                <div className="address-form-buttons">
                    <button
                        type="button"
                        className="address-save-btn"
                        onClick={() => handleSubmit(false)}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Saving...' : 'Save Address'}
                    </button>
                    <button
                        type="button"
                        className="address-save-default-btn"
                        onClick={() => handleSubmit(true)}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Saving...' : 'Save As Default'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddressForm;
