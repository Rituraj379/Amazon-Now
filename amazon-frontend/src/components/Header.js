import React, { useState } from 'react'
import {Link} from 'react-router-dom';
import '../styles/Header.css'
import { useSelector } from 'react-redux';

import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import SearchIcon from '@mui/icons-material/Search';

import AccountDropdown from './AccountDropdown';
import { useCartDrawer } from '../context/CartDrawerContext';

const categories = ['All', 'Mobile', 'Laptop', 'Monitor', 'Computer Accessories', 'Earphones'];

const Header = (props) => {

    const [secondDropdown, setSecondDropdown] = useState(false);
    const { openCart } = useCartDrawer();

    const showSecondDropDown = () =>{
        if(secondDropdown) setSecondDropdown(false);
        else setSecondDropdown(true);
    }

    const cart = useSelector((state) => state.cart);
    const {cartItems} = cart;

    const userSignin = useSelector((state) => state.userSignin);
    const { userInfo } = userSignin;

    const [query, setQuery] = useState('');

    return (
        <header>
            <div className="container">
                <div className="inner-content">
                    <div className="brand">
                        <Link to="/"><span className="brand-amazon">amazon</span><span className="brand-now">now</span></Link>
                    </div>

                    <div className="deliver-to">
                        <LocationOnIcon className="deliver-icon"/>
                        <div className="deliver-text">
                            <span className="deliver-line1">Deliver to</span>
                            <span className="deliver-line2">India</span>
                        </div>
                    </div>

                    <div className="search-bar">
                        <select className="search-category" aria-label="Search category">
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>

                        <input className="search-input"
                        onChange={(e)=> setQuery(e.target.value)}
                        placeholder="Search Amazon Now"
                        value={query}>
                        </input>

                        <div className="search-btn">
                            <Link to={`/searchresults/${query}`}>
                                <SearchIcon/>
                            </Link>
                        </div>
                        
                    </div>

                    <ul className="nav-links">
                        <li>
                            {
                                userInfo ? (
                                    <AccountDropdown />
                                ) :
                                (
                                    <Link to="/signin" className="account-link">
                                        <span className="account-line1">Hello, sign in</span>
                                        <span className="account-line2">Account &amp; Lists</span>
                                    </Link>
                                )
                            }
                            
                        </li>

                        <li>
                            <Link to="/orderhistory" className="account-link">
                                <span className="account-line1">Returns</span>
                                <span className="account-line2">&amp; Orders</span>
                            </Link>
                        </li>

                        <li>
                            <button type="button" className="cart-link cart-link-btn" onClick={openCart}>
                                <ShoppingCartIcon/>
                                {
                                    cartItems.length > 0 && 
                                    (<p className="badge">{cartItems.length}</p>)
                                }
                                <span className="cart-label">Cart</span>
                            </button>
                        </li>

                        {userInfo && userInfo.isAdmin && (
                            <li>
                                <div className="header-dropdown">
                                    <p onClick={showSecondDropDown}>
                                        Admin 
                                        <ArrowDropDownIcon/>
                                    </p>
                            
                                    <ul className={ secondDropdown? 'dropdown-content show' : 'dropdown-content'}>
                                        
                                        <li>
                                           <Link to="/productlist">Products</Link> 
                                        </li>
                                          
                                    </ul>
                                </div>
                            </li>
                        )}
                        
                            
                    </ul>
                </div>

                <div className="category-container">
                    <ul>
                        <li><Link to="/category/mobile">Mobile</Link></li>
                        <li><Link to="/category/laptop">Laptop</Link></li>
                        <li><Link to="/category/monitor">Monitor</Link></li>
                        <li><Link to="/category/accessories">Computer Accessories</Link></li>
                        <li><Link to="/category/earphones">Earphones</Link></li>
                    </ul>
                </div>
            </div>
        </header>
    )
}

export default Header
