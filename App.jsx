// App.jsx
import React, { useState } from "react";
import { Route, Routes } from "react-router-dom";

// --- CONTEXT ---
import StoreContextProvider from "./pages/Context/StoreContext.jsx";

// --- PAGES & COMPONENTS ---
import Home from "./pages/Home/Home.jsx";
import Cart from "./pages/Cart/Cart.jsx";
import PlaceOrder from "./pages/PlaceOrder/PlaceOrder.jsx";
import MyOrders from "./pages/MyOrders/MyOrders.jsx";
import OrderTracking from "./pages/OrderTracking/OrderTracking.jsx";
import Favourites from "./pages/Favourites/Favourites.jsx";
import Donation from "./pages/Donation/Donation.jsx";

import Navbar from "./components/Navbar/Navbar.jsx";
import Footer from "./components/Footer/Footer.jsx";
import LoginPopup from "./components/LoginPopup/LoginPopup.jsx";

const App = () => {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <StoreContextProvider>
      {showLogin && <LoginPopup setShowLogin={setShowLogin} />}
      <div className="app">
        <Navbar setShowLogin={setShowLogin} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<PlaceOrder />} />
          <Route path="/myorder" element={<MyOrders />} />
          <Route path="/order-tracking" element={<OrderTracking />} />
          <Route path="/favourites" element={<Favourites />} />
          <Route path="/donation" element={<Donation />} />
        </Routes>
      </div>
      <Footer />
    </StoreContextProvider>
  );
};

export default App;
