import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { listAddresses } from '../actions/AddressAction';
import { createdOrder } from '../actions/OrderAction';
import { clearBuyNow } from '../actions/CartAction';
import { ORDER_CREATE_RESET } from '../constants/OrderConstant';
import LoadingBox from '../components/LoadingBox';
import MessageBox from '../components/MessageBox';
import Price from '../components/Price';
import '../styles/ReviewOrder.css';

const ReviewOrder = (props) => {
    const dispatch = useDispatch();

    const userSignin = useSelector((state) => state.userSignin);
    const { userInfo } = userSignin;

    const addressList = useSelector((state) => state.addressList);
    const { loading: addressLoading, addresses } = addressList;

    const cart = useSelector((state) => state.cart);
    const { cartItems, paymentMethod, buyNowItem } = cart;

    // "Buy Now" is a single-product purchase that ignores the rest of the cart.
    const isBuyNow = new URLSearchParams(props.location.search).get('buyNow') === '1';
    const items = isBuyNow ? (buyNowItem ? [buyNowItem] : []) : cartItems;

    const orderCreate = useSelector((state) => state.orderCreate);

    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const [error, setError] = useState('');
    const timeoutRef = useRef(null);
    // Once an order is successfully placed we navigate to the confirmation
    // page. Clearing the buyNow item empties `items`, which would otherwise
    // trip the redirect guard below and bounce the user to /cart. This flag
    // tells the guard to stand down once we're on our way to /order/:id.
    const orderPlacedRef = useRef(false);

    // Fetch addresses on mount
    useEffect(() => {
        if (userInfo) {
            dispatch(listAddresses());
        }
    }, [dispatch, userInfo]);

    // Redirect guards
    useEffect(() => {
        if (orderPlacedRef.current) return; // order placed; heading to confirmation
        if (!addressLoading) {
            if (items.length === 0) {
                props.history.push('/cart');
                return;
            }
            if (!addresses || addresses.length === 0) {
                props.history.push('/cart');
                return;
            }
            if (!paymentMethod) {
                props.history.push('/cart');
                return;
            }
        }
    }, [addressLoading, items, addresses, paymentMethod, props.history]);

    // Find default address
    const defaultAddress = addresses
        ? addresses.find((addr) => addr.isDefault) || addresses[0]
        : null;

    // Price calculations
    const itemsPrice = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shippingPrice = itemsPrice > 500 ? 0 : 40;
    const taxPrice = +(0.15 * itemsPrice).toFixed(2);
    const totalPrice = +(itemsPrice + shippingPrice + taxPrice).toFixed(2);

    // Watch orderCreate state for success/failure
    useEffect(() => {
        if (orderCreate.success && orderCreate.order) {
            // Mark the order as placed BEFORE clearing the buyNow item so the
            // redirect guard won't bounce us to /cart when `items` empties.
            orderPlacedRef.current = true;
            // Clear timeout on success
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
            if (isBuyNow) {
                dispatch(clearBuyNow());
            }
            dispatch({ type: ORDER_CREATE_RESET });
            props.history.push(`/order/${orderCreate.order._id}`);
        } else if (orderCreate.error) {
            // Clear timeout on failure
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
            setIsPlacingOrder(false);
            setError(orderCreate.error);
        }
    }, [orderCreate, dispatch, props.history, isBuyNow]);

    // 30-second timeout when placing order
    useEffect(() => {
        if (isPlacingOrder) {
            timeoutRef.current = setTimeout(() => {
                setIsPlacingOrder(false);
                setError('Order request timed out. Please try again.');
            }, 30000);
        }

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
        };
    }, [isPlacingOrder]);

    const placeOrderHandler = () => {
        if (isPlacingOrder) return; // Ignore duplicate clicks

        setError('');

        if (!userInfo) {
            setError('You must be signed in to place an order.');
            return;
        }
        if (!defaultAddress) {
            setError('Please add a shipping address before placing your order.');
            return;
        }
        if (items.length === 0) {
            setError('Your cart is empty. Add items before placing an order.');
            return;
        }
        if (!paymentMethod) {
            setError('Please select a payment method before placing your order.');
            return;
        }

        setIsPlacingOrder(true);

        const orderPayload = {
            orderItems: items,
            shippingAddress: {
                fullName: defaultAddress.fullName,
                mobileNumber: defaultAddress.mobileNumber,
                addressLine1: defaultAddress.addressLine1,
                addressLine2: defaultAddress.addressLine2 || '',
                city: defaultAddress.city,
                state: defaultAddress.state,
                postalCode: defaultAddress.postalCode,
                country: defaultAddress.country,
                landmark: defaultAddress.landmark || '',
            },
            paymentMethod,
            itemsPrice,
            shippingPrice,
            taxPrice,
            totalPrice,
        };

        dispatch(createdOrder(orderPayload));
    };

    if (addressLoading) {
        return <LoadingBox />;
    }

    return (
        <div className="review-order-container">
            <h1 className="review-order-title">Review Your Order</h1>

            {error && <MessageBox variant="danger">{error}</MessageBox>}

            <div className="review-order-content">
                <div className="review-order-details">
                    {/* Shipping Info Card */}
                    <div className="review-order-card">
                        <h2>Shipping Info</h2>
                        {defaultAddress ? (
                            <div className="review-order-shipping-info">
                                <p><strong>Name:</strong> {defaultAddress.fullName}</p>
                                <p><strong>Address:</strong> {defaultAddress.addressLine1}</p>
                                <p><strong>City:</strong> {defaultAddress.city}, {defaultAddress.state} {defaultAddress.postalCode}</p>
                                <p><strong>Country:</strong> {defaultAddress.country}</p>
                            </div>
                        ) : (
                            <p>No shipping address found.</p>
                        )}
                    </div>

                    {/* Payment Method Card */}
                    <div className="review-order-card">
                        <h2>Payment Method</h2>
                        <p><strong>Method:</strong> {paymentMethod}</p>
                    </div>

                    {/* Order Items List */}
                    <div className="review-order-card">
                        <h2>Order Items</h2>
                        {items.length === 0 ? (
                            <MessageBox>Your cart is empty.</MessageBox>
                        ) : (
                            <ul className="review-order-items">
                                {items.map((item) => (
                                    <li key={item.product} className="review-order-item">
                                        <div className="review-order-item-image">
                                            <img src={item.image} alt={item.name} />
                                        </div>
                                        <div className="review-order-item-name">
                                            <Link to={`/products/product/${item.product}`}>
                                                {item.name}
                                            </Link>
                                        </div>
                                        <div className="review-order-item-qty">
                                            Qty: {item.qty}
                                        </div>
                                        <div className="review-order-item-price">
                                            <Price value={item.price} />
                                        </div>
                                        <div className="review-order-item-total">
                                            <Price value={item.price * item.qty} />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Order Summary */}
                <div className="review-order-summary">
                    <div className="review-order-card">
                        <h2>Order Summary</h2>
                        <ul className="review-order-summary-list">
                            <li>
                                <span>Items</span>
                                <span><Price value={itemsPrice} /></span>
                            </li>
                            <li>
                                <span>Shipping</span>
                                <span><Price value={shippingPrice} /></span>
                            </li>
                            <li>
                                <span>Tax</span>
                                <span><Price value={taxPrice} /></span>
                            </li>
                            <li className="review-order-summary-total">
                                <span><strong>Total</strong></span>
                                <span><strong><Price value={totalPrice} /></strong></span>
                            </li>
                        </ul>
                        <button
                            type="button"
                            className="review-order-place-btn"
                            onClick={placeOrderHandler}
                            disabled={isPlacingOrder || items.length === 0}
                        >
                            {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                        </button>
                        {isPlacingOrder && <LoadingBox />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReviewOrder;
