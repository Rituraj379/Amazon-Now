import React from 'react';

const AddressCard = ({ address, onEdit, onDelete, onSetDefault }) => {
    return (
        <div className="address-card">
            {address.isDefault && (
                <span className="address-card-badge">DEFAULT</span>
            )}
            <div className="address-card-details">
                <p className="address-card-name">{address.fullName}</p>
                <p className="address-card-line">{address.addressLine1}</p>
                {address.addressLine2 && (
                    <p className="address-card-line">{address.addressLine2}</p>
                )}
                <p className="address-card-line">
                    {address.city}, {address.state} {address.postalCode}
                </p>
                <p className="address-card-line">{address.country}</p>
                {address.mobileNumber && (
                    <p className="address-card-phone">Phone: {address.mobileNumber}</p>
                )}
            </div>
            <div className="address-card-actions">
                <button
                    type="button"
                    className="address-card-btn address-card-edit-btn"
                    onClick={() => onEdit(address)}
                >
                    Edit
                </button>
                <button
                    type="button"
                    className="address-card-btn address-card-delete-btn"
                    onClick={() => onDelete(address._id)}
                >
                    Delete
                </button>
                {!address.isDefault && (
                    <button
                        type="button"
                        className="address-card-btn address-card-default-btn"
                        onClick={() => onSetDefault(address._id)}
                    >
                        Set as Default
                    </button>
                )}
            </div>
        </div>
    );
};

export default AddressCard;
