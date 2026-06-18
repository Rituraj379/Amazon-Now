import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import LoadingBox from "../components/LoadingBox"
import MessageBox from "../components/MessageBox"
import Price from "../components/Price"
import { detailsOrder, cancelOrder } from '../actions/OrderAction'
import "../styles/OrderHistory.css"
import "../styles/OrderDetails.css"
import axios from "../Axios"
import { ORDER_PAY_RESET, ORDER_PAY_SUCCESS, ORDER_CANCEL_RESET } from '../constants/OrderConstant'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import KeyboardBackspaceIcon from '@mui/icons-material/KeyboardBackspace';
import {
    getOrderStatus, getTimeline, fmtDate, fmtTime, fmtShortDate,
    formatAddress, statusClass,
} from '../utils/orderHelpers'

const SDK_LOAD_TIMEOUT_MS = 15000;

const OrderDetails = (props) => {

    const orderID = props.match.params.id;
    const [sdkReady, setSdkReady] = useState(false);
    const [sdkError, setSdkError] = useState(false);
    const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
    const [paymentError, setPaymentError] = useState('');
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const orderDetails = useSelector((state) => state.orderDetails);
    const { order, loading, error } = orderDetails;
    const dispatch = useDispatch();

    const orderPay = useSelector((state) => state.orderPay);
    const { loading: loadingPay, error: errorPay, success: successPay } = orderPay;
    const userSignin = useSelector((state) => state.userSignin);
    const { userInfo } = userSignin;
    const paypalRef = useRef(null);
    const sdkTimeoutRef = useRef(null);
    const orderRef = useRef(order);
    orderRef.current = order;
    const tokenRef = useRef(userInfo && userInfo.token);
    tokenRef.current = userInfo && userInfo.token;
    const buttonsRenderedRef = useRef(false);

    const orderCancel = useSelector((state) => state.orderCancel);
    const { success: successCancel, error: errorCancel } = orderCancel;

    const addPayPalScript = useCallback(async () => {
        setSdkError(false);
        setSdkReady(false);
        buttonsRenderedRef.current = false;

        const existingScript = document.querySelector('script[src*="paypal.com/sdk/js"]');
        if (existingScript) {
            existingScript.remove();
        }

        try {
            const { data } = await axios.get('/api/config/paypal');
            const script = document.createElement('script');

            script.type = "text/javascript";
            script.src = `https://www.paypal.com/sdk/js?client-id=${data}&currency=USD`;
            script.async = true;

            sdkTimeoutRef.current = setTimeout(() => {
                if (!window.paypal) {
                    setSdkError(true);
                    script.remove();
                }
            }, SDK_LOAD_TIMEOUT_MS);

            script.onload = () => {
                clearTimeout(sdkTimeoutRef.current);
                setSdkReady(true);
            };

            script.onerror = () => {
                clearTimeout(sdkTimeoutRef.current);
                setSdkError(true);
            };

            document.body.appendChild(script);
        } catch (err) {
            setSdkError(true);
        }
    }, []);

    useEffect(() => {
        return () => {
            if (sdkTimeoutRef.current) {
                clearTimeout(sdkTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (!order || successPay || (order && order._id !== orderID)) {
            dispatch({
                type: ORDER_PAY_RESET
            })
            dispatch(detailsOrder(orderID));
        }
        else {
            if (!order.isPaid) {
                if (!window.paypal) {
                    addPayPalScript();
                }
                else {
                    setSdkReady(true);
                }
            }
        }
    }, [dispatch, orderID, successPay, order, addPayPalScript]);

    useEffect(() => {
        if (!sdkReady || !order || order.isPaid || !window.paypal || !paypalRef.current) {
            return;
        }

        // Render the PayPal button only once. Re-running this effect (e.g. when the
        // order object is replaced by a re-fetch) would wipe the button mid-payment
        // and cause "Window closed before response". The guard prevents that.
        if (buttonsRenderedRef.current) {
            return;
        }
        buttonsRenderedRef.current = true;

        paypalRef.current.innerHTML = '';

        window.paypal.Buttons({
            createOrder: async () => {
                // Server-side flow: ask our backend to create the PayPal order
                // (it computes the amount and talks to PayPal's REST API).
                const { data } = await axios.post(
                    `/api/orders/${orderRef.current._id}/paypal/create-order`,
                    {},
                    { headers: { Authorization: `Bearer ${tokenRef.current}` } }
                );
                return data.id;
            },
            onApprove: async (data) => {
                // Server-side capture: no client-side actions.order.capture(), which
                // avoids "Window closed before response".
                setIsPaymentProcessing(true);
                setPaymentError('');
                try {
                    await axios.post(
                        `/api/orders/${orderRef.current._id}/paypal/capture-order`,
                        { paypalOrderId: data.orderID },
                        { headers: { Authorization: `Bearer ${tokenRef.current}` } }
                    );
                    // Mark pay success so the page re-fetches the now-paid order.
                    dispatch({ type: ORDER_PAY_SUCCESS, payload: {} });
                    setIsPaymentProcessing(false);
                    // Show the success animation, then redirect to order history.
                    setPaymentSuccess(true);
                    setTimeout(() => {
                        props.history.push('/orderhistory');
                    }, 2600);
                } catch (err) {
                    console.error('PayPal capture failed:', err);
                    setIsPaymentProcessing(false);
                    const msg = err?.response?.data?.message || err?.message || 'Unknown error';
                    setPaymentError(`Payment processing failed: ${msg}. Please try again.`);
                }
            },
            onError: (err) => {
                console.error('PayPal onError:', err);
                setIsPaymentProcessing(false);
                setPaymentError('An error occurred with PayPal. Please try again.');
            },
            onCancel: () => { },
        }).render(paypalRef.current);
    }, [sdkReady, order, dispatch]);


    useEffect(() => {
        if (successCancel) {
            dispatch({ type: ORDER_CANCEL_RESET });
            dispatch(detailsOrder(orderID));
        }
    }, [successCancel, dispatch, orderID]);

    useEffect(() => {
        if (errorCancel) {
            alert(errorCancel);
            dispatch({ type: ORDER_CANCEL_RESET });
        }
    }, [errorCancel, dispatch]);

    const handleRetrySDK = () => {
        setSdkError(false);
        addPayPalScript();
    };

    const buyAgain = (item) => {
        props.history.push(`/cart/${item.product}?qty=${item.qty || 1}`);
    };

    const handleCancel = () => {
        if (window.confirm(`Cancel order ${order._id}? This cannot be undone.`)) {
            dispatch(cancelOrder(order._id));
        }
    };

    if (paymentSuccess) {
        return (
            <div className="pay-success-overlay">
                <div className="pay-success-card">
                    <div className="pay-success-check">
                        <svg viewBox="0 0 52 52" className="pay-success-svg">
                            <circle className="pay-success-circle" cx="26" cy="26" r="25" fill="none" />
                            <path className="pay-success-tick" fill="none" d="M14 27l8 8 16-16" />
                        </svg>
                    </div>
                    <h2 className="pay-success-title">Order Confirmed</h2>
                    <p className="pay-success-sub">Payment Successful</p>
                    <p className="pay-success-redirect">Redirecting to your orders…</p>
                </div>
            </div>
        );
    }

    return loading ? (<LoadingBox></LoadingBox>) :
        error ? (<MessageBox variant="danger">{error}</MessageBox>)
            : (() => {
                const status = getOrderStatus(order);
                const addr = order.shippingAddress || {};
                const timeline = getTimeline(order);

                return (
                    <div className="orders-page">
                        <nav className="ord-breadcrumb">
                            <Link to="/">Home</Link>
                            <span>›</span>
                            <Link to="/profile">Your Account</Link>
                            <span>›</span>
                            <Link to="/orderhistory">Your Orders</Link>
                            <span>›</span>
                            <span className="current">Order Details</span>
                        </nav>

                        <div className="od-header">
                            <div>
                                <h1 className="orders-title">Order Details</h1>
                                <p className="od-order-id">Order ID: {order._id}</p>
                            </div>
                            <button className="btn-outline od-back" onClick={() => props.history.push('/orderhistory')}>
                                <KeyboardBackspaceIcon fontSize="small" /> Back to orders
                            </button>
                        </div>

                        {/* Summary strip */}
                        <div className="od-summary-strip">
                            <div className="od-strip-col">
                                <span className="od-strip-label"><CalendarMonthOutlinedIcon fontSize="inherit" /> Order Placed</span>
                                <span className="od-strip-value">{fmtDate(order.createdAt)}</span>
                                <span className="od-strip-sub">{fmtTime(order.createdAt)}</span>
                            </div>
                            <div className="od-strip-col">
                                <span className="od-strip-label"><ReceiptLongOutlinedIcon fontSize="inherit" /> Total</span>
                                <span className="od-strip-value"><Price value={order.totalPrice} /></span>
                                <span className="od-strip-sub">({order.orderItems.length} item{order.orderItems.length > 1 ? "s" : ""})</span>
                            </div>
                            <div className="od-strip-col">
                                <span className="od-strip-label"><CreditCardOutlinedIcon fontSize="inherit" /> Payment Method</span>
                                <span className="od-strip-value">{order.paymentMethod}</span>
                                <span className={`od-strip-sub ${order.isPaid ? "paid" : "unpaid"}`}>
                                    {order.isPaid ? "Paid" : "Not paid"}
                                </span>
                            </div>
                            <div className="od-strip-col">
                                <span className="od-strip-label"><LocationOnOutlinedIcon fontSize="inherit" /> Shipping Address</span>
                                <span className="od-strip-value">{addr.fullName}</span>
                                <span className="od-strip-sub">{formatAddress(addr)}</span>
                            </div>
                            <div className="od-strip-col">
                                <span className="od-strip-label">Order Status</span>
                                <span className={statusClass(status)}>{status}</span>
                                {status === "Processing" && (
                                    <span className="od-cancel-link" onClick={handleCancel}>
                                        <InfoOutlinedIcon fontSize="inherit" /> Cancel Order
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="od-grid">
                            <div className="od-main">
                                {/* Delivery tracker */}
                                <div className="od-card od-delivery">
                                    <div className="od-delivery-head">
                                        <span className="od-delivery-label">Delivery Estimate</span>
                                        <span className="od-delivery-date">
                                            {fmtDate(timeline.deliveredEstimate, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                                        </span>
                                        <span className="od-delivery-note">
                                            {order.isDelivered ? "Delivered" : order.isPaid ? "On its way" : "Not yet shipped"}
                                        </span>
                                    </div>

                                    <div className="od-tracker">
                                        {timeline.steps.map((step, i) => {
                                            const done = i < timeline.activeStep;
                                            const current = i === timeline.activeStep;
                                            return (
                                                <React.Fragment key={step.key}>
                                                    {i > 0 && <span className={`od-track-line ${done ? "filled" : ""}`} />}
                                                    <div className="od-track-step">
                                                        <span className={`od-track-dot ${done ? "done" : ""} ${current ? "current" : ""}`}>
                                                            {done && <CheckCircleIcon fontSize="inherit" />}
                                                        </span>
                                                        <span className="od-track-label">{step.label}</span>
                                                        <span className="od-track-date">
                                                            {step.expected ? "Expected " : ""}{fmtShortDate(step.date)}
                                                        </span>
                                                    </div>
                                                </React.Fragment>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Items table */}
                                <div className="od-card od-items">
                                    <div className="od-items-head">
                                        <span className="oit-items">Items ({order.orderItems.length})</span>
                                        <span className="oit-price">Price</span>
                                        <span className="oit-qty">Qty</span>
                                        <span className="oit-total">Total</span>
                                        <span className="oit-actions">Actions</span>
                                    </div>
                                    {order.orderItems.map((item) => (
                                        <div className="od-item-row" key={item.product}>
                                            <div className="oit-items oit-product">
                                                <img src={item.image} alt={item.name} />
                                                <div>
                                                    <Link to={`/products/product/${item.product}`} className="oit-name">
                                                        {item.name}
                                                    </Link>
                                                    <span className="oit-sold">Sold by: Amazon Now</span>
                                                </div>
                                            </div>
                                            <div className="oit-price"><Price value={item.price} /></div>
                                            <div className="oit-qty">{item.qty}</div>
                                            <div className="oit-total"><Price value={item.price * item.qty} /></div>
                                            <div className="oit-actions">
                                                <button className="btn-yellow sm" onClick={() => buyAgain(item)}>Buy Again</button>
                                                <Link to={`/products/product/${item.product}`} className="oit-view">View Product</Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Order summary sidebar */}
                            <div className="od-side">
                                <div className="od-card od-summary">
                                    <h2>Order Summary</h2>
                                    <ul>
                                        <li><span>Subtotal ({order.orderItems.length} items)</span><span><Price value={order.itemsPrice} /></span></li>
                                        <li><span>Shipping</span><span><Price value={order.shippingPrice} /></span></li>
                                        <li><span>Tax</span><span><Price value={order.taxPrice} /></span></li>
                                    </ul>
                                    <div className="od-summary-total">
                                        <span>Order Total</span>
                                        <span className="od-total-amount"><Price value={order.totalPrice} /></span>
                                    </div>

                                    <div className="od-payment-area">
                                        {order.isPaid ? (
                                            <div className="od-secure">
                                                <CheckCircleIcon fontSize="small" /> Paid · Secure transaction
                                            </div>
                                        ) : sdkError ? (
                                            <div>
                                                <MessageBox variant="danger">
                                                    Payment service is unavailable. Please try again.
                                                </MessageBox>
                                                <button className="btn-yellow block" onClick={handleRetrySDK} type="button">
                                                    Retry
                                                </button>
                                            </div>
                                        ) : !sdkReady ? (
                                            <LoadingBox></LoadingBox>
                                        ) : (
                                            <>
                                                {errorPay && <MessageBox variant="danger">{errorPay}</MessageBox>}
                                                {paymentError && <MessageBox variant="danger">{paymentError}</MessageBox>}
                                                {isPaymentProcessing ? (
                                                    <LoadingBox></LoadingBox>
                                                ) : (
                                                    <>
                                                        <p className="od-pay-prompt">Complete your payment:</p>
                                                        <div ref={paypalRef}></div>
                                                    </>
                                                )}
                                                {loadingPay && <LoadingBox></LoadingBox>}
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="od-card od-help">
                                    <strong>Need help?</strong>
                                    <Link to="/profile" className="od-help-link">Contact Customer Support</Link>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()
}

export default OrderDetails
