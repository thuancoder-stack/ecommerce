import React, { useState, useEffect } from 'react'
import Banner from './Banner'
import HomeCategory from './HomeCategory'
import CategoryShowCase from './CategoryShowCase'
import Register from './Register'
import LocationSprade from './LocationSprade'
import AboutUs from './AboutUs'
import AppSection from './AppSection'
import Sponsor from './Sponsor'
import AIChat from '../components/AIChat'

// Dynamic Data Imports (FIREBASE ONLY)
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase/firebase.config'

const Home = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "products"));
        const fsProducts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProducts(fsProducts);
      } catch (err) {
        console.error("Home data fetch error:", err);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div>
        <Banner />
        <HomeCategory />
        <CategoryShowCase products={products} />
        <Register />
        <LocationSprade />
        <AboutUs />
        <AppSection />
        <Sponsor />
        <AIChat products={products} />
    </div>
  )
}

export default Home
