import React from 'react';
import '../styles/Price.css';
import { formatINRParts, formatINR } from '../utils/currency';

// Renders a price in the "INR 2,852⁴⁷" style with superscript paise.
const Price = ({ value, className = '' }) => {
    const { symbol, sign, int, frac } = formatINRParts(value);
    return (
        <span className={`inr-price ${className}`.trim()} title={formatINR(value)}>
            <span className="inr-symbol">{symbol}</span>
            <span className="inr-int">{sign}{int}</span>
            <sup className="inr-frac">{frac}</sup>
        </span>
    );
};

export default Price;
