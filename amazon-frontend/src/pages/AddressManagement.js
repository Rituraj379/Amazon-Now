import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { listAddresses, deleteAddress, setDefaultAddress } from '../actions/AddressAction';
import AddressCard from '../components/AddressCard';
import AddressForm from '../components/AddressForm';
import LoadingBox from '../components/LoadingBox';
import MessageBox from '../components/MessageBox';
import '../styles/AddressManagement.css';

const AddressManagement = () => {
    const dispatch = useDispatch();
    const history = useHistory();

    const userSignin = useSelector((state) => state.userSignin);
    const { userInfo } = userSignin;

    const addressList = useSelector((state) => state.addressList);
    const { loading, addresses, error } = addressList;

    const addressDelete = useSelector((state) => state.addressDelete);
    const { loading: deleteLoading, success: deleteSuccess, error: deleteError } = addressDelete;

    const addressSetDefault = useSelector((state) => state.addressSetDefault);
    const { success: setDefaultSuccess } = addressSetDefault;

    const [view, setView] = useState('list'); // 'list', 'add', 'edit'
    const [editingAddress, setEditingAddress] = useState(null);
    const [lastDeleteError, setLastDeleteError] = useState('');

    // Redirect unauthenticated users
    useEffect(() => {
        if (!userInfo) {
            history.push('/signin?redirect=/profile/addresses');
        }
    }, [userInfo, history]);

    // Fetch addresses on mount
    useEffect(() => {
        if (userInfo) {
            dispatch(listAddresses());
        }
    }, [dispatch, userInfo]);

    // Re-fetch after successful delete
    useEffect(() => {
        if (deleteSuccess) {
            dispatch(listAddresses());
            setView('list');
        }
    }, [deleteSuccess, dispatch]);

    // Re-fetch after successful setDefault
    useEffect(() => {
        if (setDefaultSuccess) {
            dispatch(listAddresses());
        }
    }, [setDefaultSuccess, dispatch]);

    const handleAddNew = () => {
        setEditingAddress(null);
        setView('add');
        setLastDeleteError('');
    };

    const handleEdit = (address) => {
        setEditingAddress(address);
        setView('edit');
        setLastDeleteError('');
    };

    const handleDelete = (id) => {
        if (addresses.length <= 1) {
            setLastDeleteError('Cannot delete last address');
            return;
        }
        if (window.confirm('Are you sure you want to delete this address?')) {
            setLastDeleteError('');
            dispatch(deleteAddress(id));
        }
    };

    const handleSetDefault = (id) => {
        dispatch(setDefaultAddress(id));
    };

    const handleBackToList = () => {
        setView('list');
        setEditingAddress(null);
        dispatch(listAddresses());
    };

    if (!userInfo) {
        return null;
    }

    if (view === 'add') {
        return (
            <div className="address-management-container">
                <button
                    type="button"
                    className="address-management-back-btn"
                    onClick={handleBackToList}
                >
                    &larr; Back to Addresses
                </button>
                <AddressForm />
            </div>
        );
    }

    if (view === 'edit') {
        return (
            <div className="address-management-container">
                <button
                    type="button"
                    className="address-management-back-btn"
                    onClick={handleBackToList}
                >
                    &larr; Back to Addresses
                </button>
                <AddressForm existingAddress={editingAddress} />
            </div>
        );
    }

    return (
        <div className="address-management-container">
            <div className="address-management-header">
                <h1>Your Addresses</h1>
                <button
                    type="button"
                    className="address-management-add-btn"
                    onClick={handleAddNew}
                    disabled={addresses && addresses.length >= 10}
                >
                    + Add New Address
                </button>
            </div>

            {addresses && addresses.length >= 10 && (
                <MessageBox variant="info">
                    Maximum of 10 addresses reached. Delete an existing address to add a new one.
                </MessageBox>
            )}

            {lastDeleteError && (
                <MessageBox variant="danger">{lastDeleteError}</MessageBox>
            )}

            {deleteError && (
                <MessageBox variant="danger">{deleteError}</MessageBox>
            )}

            {loading || deleteLoading ? (
                <LoadingBox />
            ) : error ? (
                <MessageBox variant="danger">{error}</MessageBox>
            ) : (
                <div className="address-card-grid">
                    {addresses && addresses.length > 0 ? (
                        addresses.map((address) => (
                            <AddressCard
                                key={address._id}
                                address={address}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                onSetDefault={handleSetDefault}
                            />
                        ))
                    ) : (
                        <MessageBox variant="info">
                            No addresses found. Add your first address.
                        </MessageBox>
                    )}
                </div>
            )}
        </div>
    );
};

export default AddressManagement;
