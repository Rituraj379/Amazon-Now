import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { importCart } from '../actions/CartAction';
import LoadingBox from '../components/LoadingBox';
import MessageBox from '../components/MessageBox';

// Landing route that receives a cart handed off from the external "Amazon Now"
// app (running on port 5173). It reads the `cart` query param, imports the items
// into this app's Redux cart, then forwards the shopper into the normal flow.
const ImportCart = (props) => {
    const dispatch = useDispatch();
    const [error, setError] = useState('');

    useEffect(() => {
        try {
            const params = new URLSearchParams(props.location.search);
            const raw = params.get('cart');

            if (!raw) {
                props.history.replace('/cart');
                return;
            }

            const items = JSON.parse(decodeURIComponent(raw));

            if (!Array.isArray(items) || items.length === 0) {
                props.history.replace('/cart');
                return;
            }

            dispatch(importCart(items));
            // Send them to the cart so they can review the handed-off items
            // and continue with this app's checkout.
            props.history.replace('/cart');
        } catch (e) {
            setError('Could not import your Amazon Now cart. Please try again.');
        }
    }, [dispatch, props.location.search, props.history]);

    return (
        <div style={{ padding: '40px', textAlign: 'center' }}>
            {error ? (
                <MessageBox variant="danger">{error}</MessageBox>
            ) : (
                <>
                    <h2>Bringing your Amazon Now cart over…</h2>
                    <LoadingBox />
                </>
            )}
        </div>
    );
};

export default ImportCart;
