import React from 'react';
import Footer from '../Main/Components/Footer/Footer';
import Header from '../Main/Components/Header/Header';
import { Outlet, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';



const AuthPage = () => {


const isAuth = useSelector((state) => state.auth.isAuth)

const navigate = useNavigate()

if(isAuth) {navigate('/')};

    
    return (
        <div className='auth'>
        <Header></Header>
        <div className = 'auth__container'>
            <Outlet/>
        </div>
        <Footer></Footer>
        </div>
    );
};

export default AuthPage;
