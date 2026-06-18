import React, { createContext, useCallback, useContext, useState } from 'react';

const CartDrawerContext = createContext({
    isOpen: false,
    openCart: () => {},
    closeCart: () => {},
    toggleCart: () => {},
});

export const CartDrawerProvider = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);

    const openCart = useCallback(() => setIsOpen(true), []);
    const closeCart = useCallback(() => setIsOpen(false), []);
    const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

    return (
        <CartDrawerContext.Provider value={{ isOpen, openCart, closeCart, toggleCart }}>
            {children}
        </CartDrawerContext.Provider>
    );
};

export const useCartDrawer = () => useContext(CartDrawerContext);

export default CartDrawerContext;
