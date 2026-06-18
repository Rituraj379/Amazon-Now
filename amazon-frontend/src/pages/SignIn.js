import React, {useState, useEffect} from 'react'
import { useDispatch, useSelector } from 'react-redux';
import {Link} from 'react-router-dom'
import { signin } from '../actions/UserAction';
import { listAddresses } from '../actions/AddressAction';
import { savePaymentMethod } from '../actions/CartAction';
import LoadingBox from '../components/LoadingBox';
import MessageBox from '../components/MessageBox';
import "../styles/SignIn.css"

const SignIn = (props) => {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const redirect = props.location.search
        ? props.location.search.split('=')[1]
        : '/';

    const userSignin = useSelector((state) => state.userSignin);
    const { userInfo, loading, error } = userSignin;

    const dispatch = useDispatch();

    const signInHandler = (e) => {
        e.preventDefault();

        dispatch(signin(email,password));
    }

    useEffect(()=>{
        if(userInfo){
            // Auto-provision for demo user (Req 9.1, 9.2, 9.3, 9.4)
            if(userInfo.email === 'demo@example.com'){
                dispatch(listAddresses());
                if(!localStorage.getItem('paymentMethod')){
                    dispatch(savePaymentMethod('PayPal'));
                    localStorage.setItem('paymentMethod', 'PayPal');
                }
            }
            props.history.push(redirect);
        }
    }, [props.history, redirect, userInfo, dispatch])
    



    return (
        <div className="signin-container">
            <form className="form" onSubmit={signInHandler}>
                <div>
                    <h1>Sign In</h1>
                </div>
                {loading && <LoadingBox></LoadingBox>}
                {error && <MessageBox variant="danger">{error}</MessageBox>}
                <div className="form-ip-sec">
                    <label htmlFor="email">E-mail:</label>
                    <input type="email" id="email"
                    placeholder="Enter email"
                    required
                    onChange={(e) => setEmail(e.target.value)}>
                    </input>
                </div>

                <div className="form-ip-sec">
                    <label htmlFor="password">Password:</label>
                    <input type="password" id="password"
                    placeholder="Enter password"
                    required
                    onChange={(e) => setPassword(e.target.value)}>
                    </input>
                </div>
                <div>
                    <label/>
                    <button className="submit-btn" type="submit">
                        Sign In
                    </button>
                </div>
                <div className="new-user-register">
                    <label/>
                    <div>
                        New user?
                        <Link to={`/register?redirect=${redirect}`}>
                            Create Account
                        </Link>
                    </div>
                </div>
            </form>
        </div>
    )
}

export default SignIn
