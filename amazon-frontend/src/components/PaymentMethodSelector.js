import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { savePaymentMethod } from '../actions/CartAction';
import '../styles/PaymentMethodSelector.css';

const PaymentMethodSelector = () => {
    const dispatch = useDispatch();
    const cart = useSelector((state) => state.cart);
    const { paymentMethod } = cart;

    const selectedMethod =
        paymentMethod || localStorage.getItem('paymentMethod') || 'PayPal';

    const handleMethodChange = (e) => {
        const method = e.target.value;
        dispatch(savePaymentMethod(method));
        localStorage.setItem('paymentMethod', method);
    };

    return (
        <div className="payment-selector-card">
            <h3 className="payment-selector-title">Payment Method</h3>
            <div className="payment-selector-options">
                <label className="payment-option">
                    <input
                        type="radio"
                        name="paymentMethod"
                        value="PayPal"
                        checked={selectedMethod === 'PayPal'}
                        onChange={handleMethodChange}
                    />
                    <span className="payment-option-label">PayPal</span>
                </label>
                <label className="payment-option">
                    <input
                        type="radio"
                        name="paymentMethod"
                        value="Credit/Debit Card"
                        checked={selectedMethod === 'Credit/Debit Card'}
                        onChange={handleMethodChange}
                    />
                    <span className="payment-option-label">Credit/Debit Card</span>
                </label>
            </div>
        </div>
    );
};

export default PaymentMethodSelector;
