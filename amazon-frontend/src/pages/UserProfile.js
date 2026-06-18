import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { detailsUser, updateUserProfile } from '../actions/UserAction';
import { listOrderMine } from '../actions/OrderAction';
import { listAddresses } from '../actions/AddressAction';
import LoadingBox from '../components/LoadingBox';
import MessageBox from '../components/MessageBox';
import Price from '../components/Price';
import { USER_UPDATE_PROFILE_RESET } from '../constants/UserConstant';
import { getOrderStatus, statusClass, fmtDate } from '../utils/orderHelpers';
import "../styles/OrderHistory.css";
import "../styles/UserProfile.css";
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import AddIcon from '@mui/icons-material/Add';

const UserProfile = (props) => {

    const [editing, setEditing] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmpassword, setConfirmPassword] = useState('');

    const userSignin = useSelector((state) => state.userSignin);
    const userDetails = useSelector((state) => state.userDetails);
    const userUpdateProfile = useSelector((state) => state.userUpdateProfile);
    const orderMineList = useSelector((state) => state.orderMineList);
    const addressList = useSelector((state) => state.addressList);

    const { userInfo } = userSignin;
    const { loading, error, user } = userDetails;
    const { orders } = orderMineList;
    const { addresses } = addressList;
    const {
        success: successUpdate,
        error: errorUpdate,
        loading: loadingUpdate,
    } = userUpdateProfile;

    const dispatch = useDispatch();

    useEffect(() => {
        if (!user) {
            dispatch({ type: USER_UPDATE_PROFILE_RESET });
            dispatch(detailsUser(userInfo._id));
        } else {
            setName(user.name);
            setEmail(user.email);
        }
    }, [dispatch, userInfo._id, user]);

    useEffect(() => {
        dispatch(listOrderMine());
        dispatch(listAddresses());
    }, [dispatch]);

    useEffect(() => {
        if (successUpdate) {
            setEditing(false);
            setPassword('');
            setConfirmPassword('');
        }
    }, [successUpdate]);

    const updateDetails = (e) => {
        e.preventDefault();
        if (password !== confirmpassword) {
            alert('Password does not match.');
        } else {
            dispatch(updateUserProfile({ userId: user._id, name, email, password }));
        }
    };

    // ----- Derived dashboard data -----
    const stats = useMemo(() => {
        const list = orders || [];
        const counts = { all: list.length, Processing: 0, Shipped: 0, Delivered: 0 };
        list.forEach((o) => {
            const s = getOrderStatus(o);
            if (counts[s] !== undefined) counts[s] += 1;
        });
        return counts;
    }, [orders]);

    const recentOrders = useMemo(() => {
        return (orders || [])
            .slice()
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 3);
    }, [orders]);

    const memberSince = useMemo(() => {
        if (!orders || orders.length === 0) return null;
        const earliest = orders.reduce((min, o) =>
            new Date(o.createdAt) < new Date(min.createdAt) ? o : min
        );
        return earliest.createdAt;
    }, [orders]);

    const defaultAddress = useMemo(() => {
        if (!addresses || addresses.length === 0) return null;
        return addresses.find((a) => a.isDefault) || addresses[0];
    }, [addresses]);

    const phone = defaultAddress?.mobileNumber || "Not provided";

    const StatCard = ({ icon, cls, label, value, link, linkText }) => (
        <div className="acc-stat">
            <span className={`acc-stat-icon ${cls}`}>{icon}</span>
            <div className="acc-stat-body">
                <span className="acc-stat-label">{label}</span>
                <span className="acc-stat-value">{value}</span>
                <Link to={link} className="acc-stat-link">{linkText} ›</Link>
            </div>
        </div>
    );

    if (loading) return <div className="orders-page"><LoadingBox /></div>;
    if (error) return <div className="orders-page"><MessageBox variant="danger">{error}</MessageBox></div>;

    // ----- Edit profile form -----
    if (editing) {
        return (
            <div className="orders-page">
                <nav className="ord-breadcrumb">
                    <Link to="/">Home</Link>
                    <span>›</span>
                    <span className="acc-link" onClick={() => setEditing(false)}>Your Account</span>
                    <span>›</span>
                    <span className="current">Edit Profile</span>
                </nav>

                <h1 className="orders-title">Edit Profile</h1>

                <form className="acc-edit-form" onSubmit={updateDetails}>
                    {errorUpdate && <MessageBox variant="danger">{errorUpdate}</MessageBox>}
                    {successUpdate && <MessageBox variant="success">Profile updated successfully.</MessageBox>}
                    {loadingUpdate && <LoadingBox />}

                    <label htmlFor="name">Name</label>
                    <input id="name" type="text" placeholder="Enter name"
                        value={name} onChange={(e) => setName(e.target.value)} />

                    <label htmlFor="email">E-mail</label>
                    <input id="email" type="email" placeholder="Enter email"
                        value={email} onChange={(e) => setEmail(e.target.value)} />

                    <label htmlFor="password">New Password</label>
                    <input id="password" type="password" placeholder="Leave blank to keep current"
                        value={password} onChange={(e) => setPassword(e.target.value)} />

                    <label htmlFor="confirmpassword">Confirm Password</label>
                    <input id="confirmpassword" type="password" placeholder="Re-enter new password"
                        value={confirmpassword} onChange={(e) => setConfirmPassword(e.target.value)} />

                    <div className="acc-edit-actions">
                        <button type="submit" className="btn-yellow">Save Changes</button>
                        <button type="button" className="btn-outline" onClick={() => setEditing(false)}>Cancel</button>
                    </div>
                </form>
            </div>
        );
    }

    // ----- Dashboard -----
    return (
        <div className="orders-page">
            <nav className="ord-breadcrumb">
                <Link to="/">Home</Link>
                <span>›</span>
                <span className="current">Your Account</span>
            </nav>

            <h1 className="orders-title">Your Account</h1>
            <p className="acc-subtitle">Manage your orders, payments, addresses and account settings</p>

            {/* Stat cards */}
            <div className="acc-stats">
                <StatCard cls="bag" icon={<ShoppingBagOutlinedIcon />} label="Your Orders"
                    value={stats.all} link="/orderhistory" linkText="View all orders" />
                <StatCard cls="proc" icon={<AccessTimeOutlinedIcon />} label="Processing"
                    value={stats.Processing} link="/orderhistory" linkText="View orders" />
                <StatCard cls="ship" icon={<LocalShippingOutlinedIcon />} label="Shipped"
                    value={stats.Shipped} link="/orderhistory" linkText="View orders" />
                <StatCard cls="deliv" icon={<CheckCircleOutlinedIcon />} label="Delivered"
                    value={stats.Delivered} link="/orderhistory" linkText="View orders" />
            </div>

            <div className="acc-grid">
                <div className="acc-col">
                {/* Recent orders */}
                <div className="acc-card acc-recent">
                    <div className="acc-card-head">
                        <h2>Recent Orders</h2>
                        <Link to="/orderhistory" className="acc-head-link">View all orders ›</Link>
                    </div>

                    {recentOrders.length === 0 ? (
                        <div className="acc-empty">You haven't placed any orders yet.</div>
                    ) : (
                        recentOrders.map((order) => {
                            const status = getOrderStatus(order);
                            const first = order.orderItems[0];
                            const extra = order.orderItems.length - 1;
                            return (
                                <Link to={`/order/${order._id}`} className="acc-order-row" key={order._id}>
                                    <img src={first.image} alt={first.name} />
                                    <div className="acc-order-info">
                                        <span className="acc-order-name">
                                            {first.name}{extra > 0 ? ` + ${extra} more` : ""}
                                        </span>
                                        <span className="acc-order-id">Order ID: {order._id}</span>
                                        <span className="acc-order-date">{fmtDate(order.createdAt)}</span>
                                    </div>
                                    <div className="acc-order-right">
                                        <span className={statusClass(status)}>{status}</span>
                                        <span className="acc-order-price"><Price value={order.totalPrice} /></span>
                                    </div>
                                    <KeyboardArrowRightIcon className="acc-order-chevron" />
                                </Link>
                            );
                        })
                    )}
                </div>

                {/* Payment methods (demo) */}
                <div className="acc-card acc-payment">
                    <div className="acc-card-head">
                        <h2>Payment Methods</h2>
                        <span className="acc-head-link muted">Manage Payments ›</span>
                    </div>

                    <div className="acc-pay-card">
                        <span className="acc-pay-brand"><CreditCardIcon /> Visa</span>
                        <div className="acc-pay-info">
                            <span>Visa ending in 4242 <span className="acc-default-tag">Default</span></span>
                            <span className="acc-pay-exp">Expires 12/28</span>
                        </div>
                    </div>

                    <button className="acc-add-payment" type="button"
                        onClick={() => alert("Adding payment methods isn't available in this demo.")}>
                        <AddIcon fontSize="small" /> Add Payment Method
                    </button>
                </div>
                </div>

                <div className="acc-col">
                {/* Account details */}
                <div className="acc-card acc-details">
                    <div className="acc-card-head">
                        <h2>Account Details</h2>
                    </div>

                    <div className="acc-avatar-block">
                        <span className="acc-avatar"><PersonOutlineIcon /></span>
                        <span className="acc-avatar-name">{user?.name}</span>
                        <span className="acc-avatar-email">{user?.email}</span>
                        <span className="acc-link acc-edit-link" onClick={() => setEditing(true)}>Edit Profile</span>
                    </div>

                    <ul className="acc-detail-list">
                        <li><span>Name</span><span>{user?.name}</span></li>
                        <li><span>Email</span><span>{user?.email}</span></li>
                        <li><span>Phone</span><span>{phone}</span></li>
                        {memberSince && (
                            <li><span>Member Since</span><span>{fmtDate(memberSince)}</span></li>
                        )}
                    </ul>

                    <span className="acc-link acc-manage-link" onClick={() => setEditing(true)}>
                        Manage Account Details ›
                    </span>
                </div>

                {/* Addresses */}
                <div className="acc-card acc-address">
                    <div className="acc-card-head">
                        <h2>Addresses</h2>
                        <Link to="/profile/addresses" className="acc-head-link">Manage Addresses ›</Link>
                    </div>

                    {defaultAddress ? (
                        <div className="acc-address-box">
                            <div className="acc-address-top">
                                <LocationOnOutlinedIcon />
                                {defaultAddress.isDefault && <span className="acc-default-tag">Default Address</span>}
                            </div>
                            <span className="acc-address-name">{defaultAddress.fullName}</span>
                            <span>{defaultAddress.addressLine1}{defaultAddress.addressLine2 ? `, ${defaultAddress.addressLine2}` : ""}</span>
                            <span>{[defaultAddress.city, defaultAddress.state].filter(Boolean).join(", ")} {defaultAddress.postalCode}</span>
                            <span>{defaultAddress.country}</span>
                            {defaultAddress.mobileNumber && <span>{defaultAddress.mobileNumber}</span>}
                        </div>
                    ) : (
                        <div className="acc-empty">
                            No address saved.
                            <Link to="/profile/addresses" className="acc-head-link"> Add one ›</Link>
                        </div>
                    )}
                </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfile
