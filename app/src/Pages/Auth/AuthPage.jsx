import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';



const AuthPage = () => {


const isAuth = useSelector((state) => state.auth.isAuth)

const navigate = useNavigate()

if(isAuth) {navigate('/')};

    
    return (
        <div className='auth'>
        <div className = 'auth__container'>
            <Outlet/>
        </div>
        </div>
    );
};

export default AuthPage;
