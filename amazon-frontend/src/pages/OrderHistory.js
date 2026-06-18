import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { listOrderMine, cancelOrder } from '../actions/OrderAction'
import { ORDER_CANCEL_RESET } from '../constants/OrderConstant'
import LoadingBox from "../components/LoadingBox"
import MessageBox from "../components/MessageBox"
import Price from "../components/Price"
import "../styles/OrderHistory.css"
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import {
    getOrderStatus, getTimeline, fmtDate, fmtShortDate,
    formatAddress, statusClass,
} from '../utils/orderHelpers';

const TABS = ["All Orders", "Processing", "Shipped", "Delivered", "Cancelled"];

const MiniTracker = ({ order }) => {
    const { steps, activeStep } = getTimeline(order);
    return (
        <div className="ord-mini-tracker">
            {steps.map((step, i) => {
                const done = i < activeStep;
                const current = i === activeStep;
                return (
                    <React.Fragment key={step.key}>
                        {i > 0 && <span className={`ord-mini-line ${done ? "filled" : ""}`} />}
                        <div className="ord-mini-step">
                            <span className={`ord-mini-dot ${done ? "done" : ""} ${current ? "current" : ""}`} />
                            <span className="ord-mini-label">{step.label}</span>
                            <span className="ord-mini-date">{fmtShortDate(step.date)}</span>
                        </div>
                    </React.Fragment>
                );
            })}
        </div>
    );
};

const OrderHistory = (props) => {

    const dispatch = useDispatch();
    const orderMineList = useSelector((state) => state.orderMineList);
    const { loading, error, orders } = orderMineList;

    const orderCancel = useSelector((state) => state.orderCancel);
    const { success: successCancel, error: errorCancel } = orderCancel;

    const [activeTab, setActiveTab] = useState("All Orders");
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("newest");

    useEffect(() => {
        dispatch(listOrderMine());
    }, [dispatch]);

    useEffect(() => {
        if (successCancel) {
            dispatch({ type: ORDER_CANCEL_RESET });
            dispatch(listOrderMine());
        }
    }, [successCancel, dispatch]);

    useEffect(() => {
        if (errorCancel) {
            alert(errorCancel);
            dispatch({ type: ORDER_CANCEL_RESET });
        }
    }, [errorCancel, dispatch]);

    const visibleOrders = useMemo(() => {
        let list = (orders || []).slice();

        if (activeTab !== "All Orders") {
            list = list.filter((o) => getOrderStatus(o) === activeTab);
        }

        const q = search.trim().toLowerCase();
        if (q) {
            list = list.filter((o) =>
                o._id.toLowerCase().includes(q) ||
                o.orderItems.some((it) => it.name.toLowerCase().includes(q))
            );
        }

        list.sort((a, b) => {
            if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
            if (sortBy === "priceHigh") return b.totalPrice - a.totalPrice;
            if (sortBy === "priceLow") return a.totalPrice - b.totalPrice;
            return new Date(b.createdAt) - new Date(a.createdAt); // newest
        });

        return list;
    }, [orders, activeTab, search, sortBy]);

    const buyAgain = (item) => {
        props.history.push(`/cart/${item.product}?qty=${item.qty || 1}`);
    };

    const handleCancel = (order) => {
        if (window.confirm(`Cancel order ${order._id}? This cannot be undone.`)) {
            dispatch(cancelOrder(order._id));
        }
    };

    return (
        <div className="orders-page">
            <nav className="ord-breadcrumb">
                <Link to="/">Home</Link>
                <span>›</span>
                <Link to="/profile">Your Account</Link>
                <span>›</span>
                <span className="current">Your Orders</span>
            </nav>

            <h1 className="orders-title">Your Orders</h1>

            <div className="orders-toolbar">
                <div className="orders-tabs">
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            className={`orders-tab ${activeTab === tab ? "active" : ""}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="orders-controls">
                    <div className="orders-search">
                        <SearchIcon fontSize="small" />
                        <input
                            type="text"
                            placeholder="Search your orders"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <select
                        className="orders-filter"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="priceHigh">Price: High to Low</option>
                        <option value="priceLow">Price: Low to High</option>
                    </select>
                </div>
            </div>

            {loading ? <LoadingBox />
                : error ? <MessageBox variant="danger">{error}</MessageBox>
                    : visibleOrders.length === 0 ? (
                        <div className="orders-empty">No orders found.</div>
                    ) : (
                        <div className="orders-list">
                            {visibleOrders.map((order) => {
                                const status = getOrderStatus(order);
                                const addr = order.shippingAddress || {};
                                const { deliveredEstimate } = getTimeline(order);
                                return (
                                    <div className="order-card" key={order._id}>
                                        <div className="order-card-head">
                                            <div className="ohc-col">
                                                <span className="ohc-label">Order Placed</span>
                                                <span className="ohc-value">{fmtDate(order.createdAt)}</span>
                                            </div>
                                            <div className="ohc-col">
                                                <span className="ohc-label">Order ID</span>
                                                <span className="ohc-value ohc-id">{order._id}</span>
                                            </div>
                                            <div className="ohc-col">
                                                <span className="ohc-label">Total</span>
                                                <span className="ohc-value"><Price value={order.totalPrice} /></span>
                                            </div>
                                            <div className="ohc-col ohc-ship">
                                                <span className="ohc-label">Ship To</span>
                                                <span className="ohc-value">
                                                    {addr.fullName}, {formatAddress(addr)}
                                                </span>
                                            </div>
                                            <div className="ohc-col">
                                                <span className="ohc-label">Order Status</span>
                                                <span className={statusClass(status)}>{status}</span>
                                            </div>
                                            <Link className="ohc-details-link" to={`/order/${order._id}`}>
                                                View Order Details <KeyboardArrowRightIcon fontSize="inherit" />
                                            </Link>
                                        </div>

                                        <div className="order-card-body">
                                            <div className="ocb-items">
                                                {order.orderItems.map((item) => (
                                                    <div className="ocb-item" key={item.product}>
                                                        <img src={item.image} alt={item.name} />
                                                        <div className="ocb-item-info">
                                                            <Link to={`/products/product/${item.product}`} className="ocb-item-name">
                                                                {item.name}
                                                            </Link>
                                                            <span className="ocb-item-meta">Qty: {item.qty}</span>
                                                            <span className="ocb-item-meta">Sold by: Amazon Now</span>
                                                        </div>
                                                        <div className="ocb-item-price"><Price value={item.price} /></div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="ocb-actions">
                                                <button className="btn-yellow" onClick={() => props.history.push(`/order/${order._id}`)}>
                                                    View Order Details
                                                </button>
                                                {status === "Delivered" ? (
                                                    <button className="btn-outline" onClick={() => buyAgain(order.orderItems[0])}>
                                                        Buy Again
                                                    </button>
                                                ) : (
                                                    <button className="btn-outline" onClick={() => props.history.push(`/order/${order._id}`)}>
                                                        Track Order
                                                    </button>
                                                )}
                                                {status === "Processing" && (
                                                    <button className="btn-outline" onClick={() => handleCancel(order)}>
                                                        Cancel Order
                                                    </button>
                                                )}
                                            </div>

                                            <div className="ocb-delivery">
                                                <span className="ocb-delivery-label">
                                                    {order.isDelivered ? "Delivered On" : "Delivery Estimate"}
                                                </span>
                                                <span className="ocb-delivery-date">
                                                    {fmtDate(deliveredEstimate, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                                                </span>
                                                <span className="ocb-delivery-note">
                                                    {order.isDelivered ? "Package was delivered"
                                                        : order.isPaid ? "On its way" : "Items will be shipped soon"}
                                                </span>
                                                <MiniTracker order={order} />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
        </div>
    );
};

export default OrderHistory
