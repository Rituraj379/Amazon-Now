import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { listAddresses } from '../actions/AddressAction';
import LoadingBox from './LoadingBox';
import '../styles/DeliverTo.css';

const DeliverTo = () => {
    const dispatch = useDispatch();
    const addressList = useSelector((state) => state.addressList);
    const { loading, addresses, error } = addressList;

    useEffect(() => {
        dispatch(listAddresses());
    }, [dispatch]);

    const getDefaultAddress = () => {
        if (!addresses || addresses.length === 0) return null;
        const defaultAddr = addresses.find((addr) => addr.isDefault === true);
        if (defaultAddr) return defaultAddr;
        // Fallback: use the address with the earliest createdAt
        const sorted = [...addresses].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
        );
        return sorted[0];
    };

    if (loading) {
        return (
            <div className="deliver-to-card">
                <h3 className="deliver-to-title">Deliver To</h3>
                <LoadingBox />
            </div>
        );
    }

    if (error) {
        return (
            <div className="deliver-to-card">
                <h3 className="deliver-to-title">Deliver To</h3>
                <p className="deliver-to-error">{error}</p>
            </div>
        );
    }

    const address = getDefaultAddress();

    if (!address) {
        return (
            <div className="deliver-to-card">
                <h3 className="deliver-to-title">Deliver To</h3>
                <p className="deliver-to-empty">No default address found</p>
                <Link to="/profile/addresses" className="deliver-to-btn">
                    Add Address
                </Link>
            </div>
        );
    }

    return (
        <div className="deliver-to-card">
            <h3 className="deliver-to-title">Deliver To</h3>
            <div className="deliver-to-address">
                <p className="deliver-to-name">{address.fullName}</p>
                <p>{address.addressLine1}</p>
                <p>
                    {address.city}, {address.state} {address.postalCode}
                </p>
                <p>{address.country}</p>
            </div>
            <Link to="/profile/addresses" className="deliver-to-btn">
                Change Address
            </Link>
        </div>
    );
};

export default DeliverTo;
