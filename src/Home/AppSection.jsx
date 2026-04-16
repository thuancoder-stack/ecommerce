import React from 'react';
import { Link } from "react-router-dom";
const btnText = "Sign Up For Free";
const title = "Shop Anytime, Anywhere";
const desc = "Take shop on your any device with our app & learn all about business what you want. Just download & install & start to shop";
const AppSection = () => {
  return <div className='app-section padding-tb'>
            <div className='container'>
                <div className='section-header text-center'>
                <Link to="/sigh-up" className='lab-btn mb-4'>{btnText}</Link>
                <h2 className='title'>{title}</h2>
                <p>{desc}</p>
                </div>
                <div className='section-wrapper'>
                     <ul className='lab-ul app-showcase'>
                        <li><img src="src/assets/images/app/01.jpg" alt="app"/></li>
                        <li><img src="src/assets/images/app/02.jpg" alt="app"/></li>
                       
                    </ul> 
                </div>
            </div>   
        </div>
  
}

export default AppSection
