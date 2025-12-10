import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  items: { type: Array, required: true },
  amount: { type: Number, required: true },
  deliveryInfo: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipcode: { type: String, required: true },
    country: { type: String, required: true }
  },
  status: { type: String, default: "Food Processing" },
  date: { type: Date, default: Date.now },
  payment: {
    method: { type: String, required: true }, // "cod" or "card"
    cardholder: { type: String },             // optional for COD
    last4: { type: String }                   // optional for COD
  }
});

const orderModel = mongoose.models.order || mongoose.model("order", orderSchema);

export default orderModel;
