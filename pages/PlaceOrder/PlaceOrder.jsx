import React, { useContext, useEffect, useMemo, useState } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../Context/StoreContext";
import { useLocation, useNavigate } from "react-router-dom";

//hello

const formatCurrency = (value) =>
  `${Number(value).toLocaleString("en-EG")} EGP`;

const PlaceOrder = () => {
  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: ""
  });

  const { getTotalCartAmount, placeOrder, deliveryFeeAmount, cartItems, food_list } =
    useContext(StoreContext);
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state || {};
  const effectiveCartItems = locationState.cartItems || cartItems || {};

  const subtotal = locationState.subtotal ?? getTotalCartAmount();
  const deliveryFee = locationState.deliveryFee ?? (subtotal === 0 ? 0 : deliveryFeeAmount);
  const grandTotal = locationState.total ?? subtotal + deliveryFee;

  const orderItems = useMemo(() => {
    return food_list
      .filter((item) => (effectiveCartItems[item.food_id] || 0) > 0)
      .map((item) => ({
        ...item,
        quantity: effectiveCartItems[item.food_id]
      }));
  }, [food_list, effectiveCartItems]);

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [cardDetails, setCardDetails] = useState({ name: "", number: "", expiry: "", cvv: "" });
  const [paymentError, setPaymentError] = useState("");

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    const hasItems = Object.values(effectiveCartItems || {}).some((count) => count > 0);
    if (!hasItems) navigate("/");
  }, [effectiveCartItems, navigate]);

  const handleCardInput = (event) => {
    const { name, value } = event.target;
    setCardDetails((prev) => ({ ...prev, [name]: value }));
  };

  const getTrimmedCardDetails = () => ({
    name: cardDetails.name.trim(),
    number: cardDetails.number.replace(/\s+/g, ""),
    expiry: cardDetails.expiry.trim(),
    cvv: cardDetails.cvv.trim()
  });

  const validateCardDetails = () => {
    if (paymentMethod !== "card") return true;
    const trimmed = getTrimmedCardDetails();
    if (!trimmed.name) { setPaymentError("Cardholder name is required."); return false; }
    if (!/^\d{12,19}$/.test(trimmed.number)) { setPaymentError("Enter a valid card number (12-19 digits)."); return false; }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(trimmed.expiry)) { setPaymentError("Expiration must be in MM/YY format."); return false; }
    if (!/^\d{3,4}$/.test(trimmed.cvv)) { setPaymentError("CVV must be 3 or 4 digits."); return false; }
    setPaymentError(""); return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateCardDetails()) return;

    const trimmedCard = getTrimmedCardDetails();
    const paymentInfo =
      paymentMethod === "card"
        ? { method: "card", cardholder: trimmedCard.name, last4: trimmedCard.number.slice(-4) }
        : { method: "cod" };

    const totals = { subtotal, deliveryFee, grandTotal };

    try {
      const orderId = await placeOrder(data, paymentInfo, orderItems, totals);
      if (orderId) navigate("/order-tracking", { state: { orderId } });
    } catch (err) {
      console.error("Failed to place order:", err);
      alert(err.message);
    }
  };

  return (
    <div className="place-order">
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <input type="text" name="firstName" value={data.firstName} onChange={onChangeHandler} placeholder="First name" />
        <input type="text" name="lastName" value={data.lastName} onChange={onChangeHandler} placeholder="Last name" />
        <input type="email" name="email" value={data.email} onChange={onChangeHandler} placeholder="Email" />
        <input type="text" name="phone" value={data.phone} onChange={onChangeHandler} placeholder="Phone" />
        <input type="text" name="street" value={data.street} onChange={onChangeHandler} placeholder="Street" />
        <input type="text" name="city" value={data.city} onChange={onChangeHandler} placeholder="City" />
        <input type="text" name="state" value={data.state} onChange={onChangeHandler} placeholder="State" />
        <input type="text" name="zipcode" value={data.zipcode} onChange={onChangeHandler} placeholder="Zip code" />
        <input type="text" name="country" value={data.country} onChange={onChangeHandler} placeholder="Country" />
      </div>

      <div className="place-order-right">
        <h2>Order Summary</h2>
        {orderItems.map(item => (
          <div key={item.food_id}>
            <span>{item.food_name} × {item.quantity}</span>
            <span>{formatCurrency(item.food_price * item.quantity)}</span>
          </div>
        ))}
        <p>Subtotal: {formatCurrency(subtotal)}</p>
        <p>Delivery: {formatCurrency(deliveryFee)}</p>
        <p>Total: {formatCurrency(grandTotal)}</p>

        <div className="payment-options">
          <button onClick={() => { setPaymentMethod("cod"); setPaymentError(""); }}>Cash on Delivery</button>
          <button onClick={() => setPaymentMethod("card")}>Pay with Card</button>
          {paymentMethod === "card" && (
            <>
              <input type="text" name="name" value={cardDetails.name} onChange={handleCardInput} placeholder="Cardholder name" />
              <input type="text" name="number" value={cardDetails.number} onChange={handleCardInput} placeholder="Card number" />
              <input type="text" name="expiry" value={cardDetails.expiry} onChange={handleCardInput} placeholder="MM/YY" />
              <input type="text" name="cvv" value={cardDetails.cvv} onChange={handleCardInput} placeholder="CVV" />
              {paymentError && <p>{paymentError}</p>}
            </>
          )}
        </div>

        <button onClick={handlePlaceOrder}>Place Order</button>
      </div>
    </div>
  );
};

export default PlaceOrder;
