// Indian Rupee (INR) currency helpers.
// The app displays prices in the "INR 2,852⁴⁷" style, where the rupee amount
// uses Indian digit grouping and the paise are shown as a superscript.

// Breaks an amount into its display parts.
export const formatINRParts = (amount) => {
    const num = Number(amount) || 0;
    const fixed = Math.abs(num).toFixed(2);
    const [intPart, fracPart] = fixed.split('.');
    return {
        symbol: 'INR',
        sign: num < 0 ? '-' : '',
        int: Number(intPart).toLocaleString('en-IN'),
        frac: fracPart,
    };
};

// Plain string form, e.g. "INR 2,852.47" (useful for alt text / titles).
export const formatINR = (amount) => {
    const { symbol, sign, int, frac } = formatINRParts(amount);
    return `${symbol} ${sign}${int}.${frac}`;
};
