import React from 'react'
import Header from './Header'
import { BrowserRouter as Router, Switch, Route, Redirect } from "react-router-dom";
import Home from '../pages/Home';
import ProductPage from '../pages/ProductPage'
import Cart from '../pages/Cart';
import SignIn from '../pages/SignIn'
import Register from "../pages/Register"
import PlaceOrder from '../pages/PlaceOrder';
import OrderDetails from "../pages/OrderDetails"
import OrderHistory from '../pages/OrderHistory';
import UserProfile from '../pages/UserProfile';
import PrivateRoute from './PrivateRoute';
import SearchResults from '../pages/SearchResults';
import AllProducts from '../pages/Admin/AllProducts';
import CategoryBasedPage from '../pages/CategoryBasedPage';
import AddressManagement from '../pages/AddressManagement';
import ReviewOrder from '../pages/ReviewOrder';
import ImportCart from '../pages/ImportCart';
import CartDrawer from './CartDrawer';
import { CartDrawerProvider } from '../context/CartDrawerContext';


const App = () => {


    return (
        <>

        <Router>
            <CartDrawerProvider>
            <Header/>
            <CartDrawer/>

            <Switch>
                
                <Route path="/" component={Home} exact></Route>

                <Route exact path="/cart/:id?" component={Cart}></Route>
                <Route exact path="/import-cart" component={ImportCart}></Route>
                <Route exact path="/signin" component={SignIn}></Route>
                <Route exact path="/register" component={Register}></Route>
                <Route path="/products/product/:id" component={ProductPage}></Route>
                <Redirect from="/shipping" to="/cart" />
                <Redirect from="/payment" to="/cart" />
                <Route path="/placeorder" component={PlaceOrder}></Route>
                <Route path="/order/:id" component={OrderDetails}></Route>
                <Route path="/orderhistory" component={OrderHistory}></Route>
                <PrivateRoute path="/checkout/review" component={ReviewOrder}></PrivateRoute>
                <PrivateRoute path="/profile/addresses" component={AddressManagement}></PrivateRoute>
                <PrivateRoute path="/profile" component={UserProfile}></PrivateRoute>
                <Route path="/searchresults/:query" component={SearchResults} exact></Route>
                

                <Route path="/category/:cat" component={CategoryBasedPage} exact></Route>


                {/* Admin sectiojn routes */}

                <Route path="/productlist" component={AllProducts}></Route>

            </Switch>
            
            
            

            </CartDrawerProvider>
        </Router>

        </>
        
    )
}

export default App
