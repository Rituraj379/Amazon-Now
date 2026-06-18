import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from "react-redux"
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import AssignmentReturnOutlinedIcon from '@mui/icons-material/AssignmentReturnOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import SearchIcon from '@mui/icons-material/Search';
import Rating from '../components/Rating';
import Price from '../components/Price';
import "../styles/ProductPage.css"
import LoadingBox from '../components/LoadingBox';
import MessageBox from '../components/MessageBox';
import { detailsProduct } from '../actions/ProdcutActions';
import { addToCart, buyNow as buyNowAction } from '../actions/CartAction';
import { useCartDrawer } from '../context/CartDrawerContext';

const ProductPage = (props) => {

    const dispatch = useDispatch();
    const productID = props.match.params.id;
    const { openCart } = useCartDrawer();

    const productDetails = useSelector((state) => state.productDetails);
    const { loading, error, product } = productDetails;

    const [qty, setQty] = useState(1);

    // ---- Image magnifier (Amazon-style hover zoom) ----
    const ZOOM = 2.5;        // magnification level
    const LENS = 150;        // lens square size in px
    const imgRef = useRef(null);
    const [zoom, setZoom] = useState({
        active: false,
        lensX: 0,
        lensY: 0,
        bgX: 0,
        bgY: 0,
        bgW: 0,
        bgH: 0,
    });

    const handleZoomMove = (e) => {
        const img = imgRef.current;
        if (!img) return;
        const rect = img.getBoundingClientRect();

        // cursor position within the image
        let lensX = e.clientX - rect.left - LENS / 2;
        let lensY = e.clientY - rect.top - LENS / 2;

        // keep the lens inside the image bounds
        lensX = Math.max(0, Math.min(lensX, rect.width - LENS));
        lensY = Math.max(0, Math.min(lensY, rect.height - LENS));

        setZoom({
            active: true,
            lensX,
            lensY,
            bgX: -lensX * ZOOM,
            bgY: -lensY * ZOOM,
            bgW: rect.width * ZOOM,
            bgH: rect.height * ZOOM,
        });
    };

    const handleZoomLeave = () => setZoom((z) => ({ ...z, active: false }));

    useEffect(() => {
        dispatch(detailsProduct(productID));
    }, [dispatch, productID]);

    const addToCartHandler = () => {
        dispatch(addToCart(productID, qty));
        openCart();
    }

    const buyNow = async () => {
        // Wait for the product to be fetched and stored as the buyNow item
        // before navigating. Otherwise the review page can mount while
        // buyNowItem is still null and bounce the user to an empty cart.
        try {
            await dispatch(buyNowAction(productID, qty));
            props.history.push('/checkout/review?buyNow=1');
        } catch (err) {
            console.error('Buy Now failed:', err);
        }
    }

    // Estimated delivery date (3 days from now)
    const deliveryDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
        .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    return (
        <div>
            {loading ? <LoadingBox />
                :
                error ? <MessageBox variant="danger">{error}</MessageBox>
                    :
                    (
                        <div className="pd-page">
                            <Link to="/" className="back-res">&#8592; Back to results</Link>

                            <div className="pd-grid">

                                {/* Image column */}
                                <div className="pd-image-col">
                                    <div className="pd-image-wrap">
                                        <div
                                            className="pd-image-stage"
                                            onMouseMove={handleZoomMove}
                                            onMouseEnter={handleZoomMove}
                                            onMouseLeave={handleZoomLeave}
                                        >
                                            <img
                                                ref={imgRef}
                                                className="pd-large"
                                                src={product.image}
                                                alt={product.name}
                                            />
                                            {zoom.active && (
                                                <span
                                                    className="pd-lens"
                                                    style={{
                                                        width: LENS,
                                                        height: LENS,
                                                        transform: `translate(${zoom.lensX}px, ${zoom.lensY}px)`,
                                                    }}
                                                />
                                            )}
                                        </div>
                                    </div>
                                    <div className="pd-zoom-hint">
                                        <SearchIcon fontSize="small" /> Roll over image to zoom in
                                    </div>

                                    {zoom.active && (
                                        <div
                                            className="pd-zoom-result"
                                            style={{
                                                width: LENS * ZOOM,
                                                height: LENS * ZOOM,
                                                backgroundImage: `url(${product.image})`,
                                                backgroundSize: `${zoom.bgW}px ${zoom.bgH}px`,
                                                backgroundPosition: `${zoom.bgX}px ${zoom.bgY}px`,
                                            }}
                                        />
                                    )}
                                </div>

                                {/* Info column */}
                                <div className="pd-info-col">
                                    <h1 className="pd-name">{product.name}</h1>

                                    <div className="pd-rating-row">
                                        <Rating rating={product.rating} numRev={product.numRev} />
                                    </div>

                                    <div className="pd-price">
                                        <Price value={product.price} />
                                    </div>

                                    <div className={
                                        product.stock > 10 ? "pd-stock success"
                                            : product.stock > 0 ? "pd-stock m-success"
                                                : "pd-stock error"
                                    }>
                                        <span className="pd-stock-dot"></span>
                                        {product.stock > 10 ? "In stock"
                                            : product.stock > 0 ? "Hurry! Few left in stock"
                                                : "Out of stock"}
                                    </div>

                                    <div className="pd-section">
                                        <h3 className="pd-section-title">Description</h3>
                                        <p className="pd-desc-text">{product.description}</p>
                                    </div>

                                    {product.highlights && product.highlights.length > 0 && (
                                        <div className="pd-section">
                                            <h3 className="pd-section-title">Product highlights</h3>
                                            <table className="pd-highlights">
                                                <tbody>
                                                    {product.highlights.map((h, i) => (
                                                        <tr key={i}>
                                                            <td className="pd-hl-label">{h.label}</td>
                                                            <td className="pd-hl-value">{h.value}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {product.details && (
                                        <details className="pd-more">
                                            <summary>See more details</summary>
                                            <p>{product.details}</p>
                                        </details>
                                    )}
                                </div>

                                {/* Buy box column */}
                                <div className="pd-buy-col">
                                    <div className="pd-buy-box">
                                        <div className="pd-buy-price"><Price value={product.price * qty} /></div>

                                        <p className="pd-delivery">
                                            FREE delivery <strong>{deliveryDate}</strong>
                                        </p>

                                        <div className={
                                            product.stock > 10 ? "pd-stock success"
                                                : product.stock > 0 ? "pd-stock m-success"
                                                    : "pd-stock error"
                                        }>
                                            {product.stock > 10 ? "In stock"
                                                : product.stock > 0 ? "Only a few left"
                                                    : "Currently unavailable"}
                                        </div>

                                        {product.stock > 0 && (
                                            <>
                                                <div className="pd-qty-row">
                                                    <span>Quantity:</span>
                                                    <div className="qty-select">
                                                        <select value={qty} onChange={(e) => setQty(Number(e.target.value))}>
                                                            {[...Array(product.stock).keys()].map((x) => (
                                                                <option key={x + 1} value={x + 1}>{x + 1}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>

                                                <button className="add-to-cart" onClick={addToCartHandler}>
                                                    Add to cart
                                                </button>
                                                <button className="buy-now" onClick={buyNow}>
                                                    Buy Now
                                                </button>
                                            </>
                                        )}

                                        <ul className="pd-meta">
                                            <li><span>Ships from</span><span>Amazon.com</span></li>
                                            <li><span>Sold by</span><span>Amazon.com</span></li>
                                            <li><span>Returns</span><span className="pd-link">30-day refund / replacement</span></li>
                                            <li><span>Payment</span><span className="pd-link">Secure transaction</span></li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            {/* Feature bar */}
                            <div className="pd-features">
                                <div className="pd-feature">
                                    <span className="pd-feature-icon ship"><LocalShippingOutlinedIcon /></span>
                                    <div>
                                        <strong>Free Delivery</strong>
                                        <span>On orders over ₹500</span>
                                    </div>
                                </div>
                                <div className="pd-feature">
                                    <span className="pd-feature-icon ret"><AssignmentReturnOutlinedIcon /></span>
                                    <div>
                                        <strong>30-Day Returns</strong>
                                        <span>Easy returns</span>
                                    </div>
                                </div>
                                <div className="pd-feature">
                                    <span className="pd-feature-icon lock"><LockOutlinedIcon /></span>
                                    <div>
                                        <strong>Secure Payment</strong>
                                        <span>100% secure payment</span>
                                    </div>
                                </div>
                                <div className="pd-feature">
                                    <span className="pd-feature-icon warr"><WorkspacePremiumOutlinedIcon /></span>
                                    <div>
                                        <strong>1 Year Warranty</strong>
                                        <span>Manufacturer warranty</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
            }
        </div>
    )
}

export default ProductPage
