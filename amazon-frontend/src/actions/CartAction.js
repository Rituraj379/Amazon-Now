import axios from "../Axios"
import { CART_ADD_ITEM, CART_CLEAR_BUY_NOW, CART_REMOVE_ITEM, CART_SAVE_PAYMENT_METHOD, CART_SAVE_SHIPPING_ADDRESS, CART_SET_BUY_NOW } from "../constants/CartConstant";

export const addToCart = (productID,qty) => async(dispatch, getState) =>{
    const {data} = await axios.get(`/api/products/${productID}`);

    dispatch({
        type: CART_ADD_ITEM,
        payload:{
            name: data.name,
            image: data.image,
            price: data.price,
            stock: data.stock,
            product: data._id,
            qty,
        }
    })


    localStorage.setItem(
        'cartItems',
        JSON.stringify(getState().cart.cartItems)
    );
};


export const removeFromCart = (productID) => (dispatch,getState) =>{
    dispatch({
        type: CART_REMOVE_ITEM,
        payload: productID
    });
    localStorage.setItem("cartItems",JSON.stringify(getState().cart.cartItems));

}


// Buy Now: a single-product direct purchase that bypasses the cart.
export const buyNow = (productID, qty) => async (dispatch) => {
    const { data } = await axios.get(`/api/products/${productID}`);

    const buyNowItem = {
        name: data.name,
        image: data.image,
        price: data.price,
        stock: data.stock,
        product: data._id,
        qty,
    };

    dispatch({
        type: CART_SET_BUY_NOW,
        payload: buyNowItem,
    });

    localStorage.setItem('buyNowItem', JSON.stringify(buyNowItem));
};


export const clearBuyNow = () => (dispatch) => {
    dispatch({ type: CART_CLEAR_BUY_NOW });
    localStorage.removeItem('buyNowItem');
};


// Import a cart handed off from the external "Amazon Now" app (port 5173).
// Items arrive shaped as { id, name, price, img, qty } and are mapped to this
// app's cart item shape, then persisted so checkout can continue here.
export const importCart = (incomingItems) => (dispatch, getState) => {
    const mapped = (incomingItems || [])
        .filter((i) => i && (i.id !== undefined && i.id !== null))
        .map((i) => ({
            name: i.name || 'Imported item',
            image: i.image || i.img || '',
            price: Number(i.price) || 0,
            stock: Number(i.stock) || 99,
            product: String(i.product || i.id),
            qty: Number(i.qty) || 1,
        }));

    mapped.forEach((item) => {
        dispatch({ type: CART_ADD_ITEM, payload: item });
    });

    localStorage.setItem('cartItems', JSON.stringify(getState().cart.cartItems));
};


export const saveShippingAddress = (data) => (dispatch) => {
    dispatch({
        type: CART_SAVE_SHIPPING_ADDRESS,
        payload: data
    });

    localStorage.setItem('shippingAddress', JSON.stringify(data));
}


export const savePaymentMethod = (data) => (dispatch) => {
    dispatch({
        type: CART_SAVE_PAYMENT_METHOD,
        payload: data
    });
}
