/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React from 'react'
import { useAuth } from '../context/authContext'
import {Navigate} from 'react-router-dom'
const PrivateRouter = ({children}) => {
    const { user, loading } = useAuth()
    
    if (loading) {
        return <div>Loading ...</div>
    }
    return user ? children : <Navigate to="/login" />
}

export default PrivateRouter