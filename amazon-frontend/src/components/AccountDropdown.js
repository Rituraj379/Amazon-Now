import React, { useState, useEffect, useRef } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { signout } from '../actions/UserAction';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

const AccountDropdown = () => {
    const [open, setOpen] = useState(false);
    const dispatch = useDispatch();
    const history = useHistory();
    const location = useLocation();
    const dropdownRef = useRef(null);

    const userSignin = useSelector((state) => state.userSignin);
    const { userInfo } = userSignin;

    // Close dropdown on route change
    useEffect(() => {
        setOpen(false);
    }, [location.pathname]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleDropdown = () => {
        setOpen((prev) => !prev);
    };

    const handleLogout = () => {
        dispatch(signout());
        setOpen(false);
        history.push('/');
    };

    const handleItemClick = () => {
        setOpen(false);
    };

    // When user is not signed in, render nothing
    if (!userInfo) {
        return null;
    }

    return (
        <div className="header-dropdown" ref={dropdownRef}>
            <p onClick={toggleDropdown}>
                {userInfo.name}
                <ArrowDropDownIcon />
            </p>

            <ul className={open ? 'dropdown-content show' : 'dropdown-content'}>
                <li>
                    <Link to="/orderhistory" onClick={handleItemClick}>My Orders</Link>
                </li>
                <li>
                    <Link to="/profile/addresses" onClick={handleItemClick}>My Addresses</Link>
                </li>
                <li>
                    <Link to="/profile" onClick={handleItemClick}>Profile</Link>
                </li>
                <li>
                    <Link to="/" onClick={handleLogout}>Logout</Link>
                </li>
            </ul>
        </div>
    );
};

export default AccountDropdown;
