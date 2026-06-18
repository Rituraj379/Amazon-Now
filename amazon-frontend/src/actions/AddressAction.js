import axios from "../Axios"
import {
    ADDRESS_LIST_REQUEST,
    ADDRESS_LIST_SUCCESS,
    ADDRESS_LIST_FAIL,
    ADDRESS_CREATE_REQUEST,
    ADDRESS_CREATE_SUCCESS,
    ADDRESS_CREATE_FAIL,
    ADDRESS_UPDATE_REQUEST,
    ADDRESS_UPDATE_SUCCESS,
    ADDRESS_UPDATE_FAIL,
    ADDRESS_DELETE_REQUEST,
    ADDRESS_DELETE_SUCCESS,
    ADDRESS_DELETE_FAIL,
    ADDRESS_SET_DEFAULT_REQUEST,
    ADDRESS_SET_DEFAULT_SUCCESS,
    ADDRESS_SET_DEFAULT_FAIL,
} from "../constants/AddressConstant"

export const listAddresses = () => async (dispatch, getState) => {
    dispatch({ type: ADDRESS_LIST_REQUEST });

    const {
        userSignin: { userInfo },
    } = getState();

    try {
        const { data } = await axios.get('/api/users/addresses', {
            headers: { Authorization: `Bearer ${userInfo.token}` },
        });
        dispatch({ type: ADDRESS_LIST_SUCCESS, payload: data });
    } catch (error) {
        const message =
            error.response && error.response.data.message
                ? error.response.data.message
                : error.message;
        dispatch({ type: ADDRESS_LIST_FAIL, payload: message });
    }
};

export const createAddress = (addressData) => async (dispatch, getState) => {
    dispatch({ type: ADDRESS_CREATE_REQUEST });

    const {
        userSignin: { userInfo },
    } = getState();

    try {
        const { data } = await axios.post('/api/users/addresses', addressData, {
            headers: { Authorization: `Bearer ${userInfo.token}` },
        });
        dispatch({ type: ADDRESS_CREATE_SUCCESS, payload: data });
    } catch (error) {
        const message =
            error.response && error.response.data.message
                ? error.response.data.message
                : error.message;
        dispatch({ type: ADDRESS_CREATE_FAIL, payload: message });
    }
};

export const updateAddress = (id, addressData) => async (dispatch, getState) => {
    dispatch({ type: ADDRESS_UPDATE_REQUEST });

    const {
        userSignin: { userInfo },
    } = getState();

    try {
        const { data } = await axios.put(`/api/users/addresses/${id}`, addressData, {
            headers: { Authorization: `Bearer ${userInfo.token}` },
        });
        dispatch({ type: ADDRESS_UPDATE_SUCCESS, payload: data });
    } catch (error) {
        const message =
            error.response && error.response.data.message
                ? error.response.data.message
                : error.message;
        dispatch({ type: ADDRESS_UPDATE_FAIL, payload: message });
    }
};

export const deleteAddress = (id) => async (dispatch, getState) => {
    dispatch({ type: ADDRESS_DELETE_REQUEST });

    const {
        userSignin: { userInfo },
    } = getState();

    try {
        await axios.delete(`/api/users/addresses/${id}`, {
            headers: { Authorization: `Bearer ${userInfo.token}` },
        });
        dispatch({ type: ADDRESS_DELETE_SUCCESS });
    } catch (error) {
        const message =
            error.response && error.response.data.message
                ? error.response.data.message
                : error.message;
        dispatch({ type: ADDRESS_DELETE_FAIL, payload: message });
    }
};

export const setDefaultAddress = (id) => async (dispatch, getState) => {
    dispatch({ type: ADDRESS_SET_DEFAULT_REQUEST });

    const {
        userSignin: { userInfo },
    } = getState();

    try {
        const { data } = await axios.put(`/api/users/addresses/${id}/default`, {}, {
            headers: { Authorization: `Bearer ${userInfo.token}` },
        });
        dispatch({ type: ADDRESS_SET_DEFAULT_SUCCESS, payload: data });
    } catch (error) {
        const message =
            error.response && error.response.data.message
                ? error.response.data.message
                : error.message;
        dispatch({ type: ADDRESS_SET_DEFAULT_FAIL, payload: message });
    }
};
