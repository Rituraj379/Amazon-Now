import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { addToCart, removeFromCart } from '../actions/CartAction';
import { listAddresses } from '../actions/AddressAction';
import { useCartDrawer } from '../context/CartDrawerContext';
import Price from './Price';
import '../styles/CartDrawer.css';

const CartDrawer = () => {
    const dispatch = useDispatch();
    const history = useHistory();
    const { isOpen, closeCart } = useCartDrawer();

    const cart = useSelector((state) => state.cart);
    const { cartItems } = cart;

    const userSignin = useSelector((state) => state.userSignin);
    const { userInfo } = userSignin;

    const addressList = useSelector((state) => state.addressList);
    const { addresses } = addressList;

    const itemCount = cartItems.reduce((a, c) => a + c.qty, 0);
    const subtotal = cartItems.reduce((a, c) => a + c.price * c.qty, 0);

    // Close the drawer with the Escape key and lock body scroll while open.
    useEffect(() => {
        if (!isOpen) return undefined;

        const onKeyDown = (e) => {
            if (e.key === 'Escape') closeCart();
        };
        document.addEventListener('keydown', onKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = '';
        };
    }, [isOpen, closeCart]);

    useEffect(() => {
        if (isOpen && userInfo) {
            dispatch(listAddresses());
        }
    }, [isOpen, userInfo, dispatch]);

    const checkOut = () => {
        closeCart();
        if (!userInfo) {
            history.push('/signin?redirect=/checkout/review');
            return;
        }
        if (!addresses || addresses.length === 0) {
            history.push('/profile/addresses');
            return;
        }
        history.push('/checkout/review');
    };

    return (
        <>
            <div
                className={`cart-drawer-overlay ${isOpen ? 'open' : ''}`}
                onClick={closeCart}
            />

            <aside
                className={`cart-drawer ${isOpen ? 'open' : ''}`}
                role="dialog"
                aria-label="Shopping cart"
                aria-hidden={!isOpen}
            >
                <div className="cart-drawer-header">
                    <h2>
                        <ShoppingCartIcon className="cart-drawer-cart-icon" />
                        Shopping Cart List ({itemCount})
                    </h2>
                    <button
                        type="button"
                        className="cart-drawer-close"
                        onClick={closeCart}
                        aria-label="Close cart"
                    >
                        <CloseIcon />
                    </button>
                </div>

                <div className="cart-drawer-body">
                    {cartItems.length === 0 ? (
                        <div className="cart-drawer-empty">
                            <ShoppingCartIcon className="cart-drawer-empty-icon" />
                            <p>Your cart is empty.</p>
                        </div>
                    ) : (
                        <ul className="cart-drawer-list">
                            {cartItems.map((item) => (
                                <li key={item.product} className="cart-drawer-item">
                                    <div className="cdi-image">
                                        <img src={item.image} alt={item.name} />
                                    </div>
                                    <div className="cdi-details">
                                        <p className="cdi-name">{item.name}</p>
                                        <p className="cdi-price">
                                            <Price value={item.price} />
                                        </p>
                                        <div className="cdi-controls">
                                            <select
                                                value={item.qty}
                                                onChange={(e) =>
                                                    dispatch(
                                                        addToCart(
                                                            item.product,
                                                            Number(e.target.value)
                                                        )
                                                    )
                                                }
                                            >
                                                {[...Array(item.stock).keys()].map((x) => (
                                                    <option key={x + 1} value={x + 1}>
                                                        {x + 1}
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                type="button"
                                                className="cdi-remove"
                                                onClick={() =>
                                                    dispatch(removeFromCart(item.product))
                                                }
                                                aria-label={`Remove ${item.name}`}
                                            >
                                                <DeleteOutlineIcon fontSize="small" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="cdi-line-total">
                                        <Price value={item.price * item.qty} />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="cart-drawer-footer">
                    <div className="cart-drawer-subtotal">
                        <span>SUBTOTAL BALANCE:</span>
                        <strong>
                            <Price value={subtotal} />
                        </strong>
                    </div>
                    <button
                        type="button"
                        className="cart-drawer-checkout"
                        onClick={checkOut}
                        disabled={cartItems.length === 0}
                    >
                        PROCEED TO CHECKOUT
                    </button>
                </div>
            </aside>
        </>
    );
};

export default CartDrawer;
