import React, { useState } from "react";
import { ShoppingCart, Mic, CheckCircle2, X } from "lucide-react";

export default function App() {
  const [listening, setListening] = useState(false);
  const [speechText, setSpeechText] = useState("");
  const [cart, setCart] = useState([]);
  const [confirmation, setConfirmation] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("UPI");

  const products = [
    { id: 1, name: "Banana Chips Classic", price: 320, pack: "Carton", image: "/images/banana-chips_classic.jpg", keywords: ["classic","salted","klasik","സാൾട്ടഡ്","ക്ലാസിക്"] },
    { id: 2, name: "Banana Chips Masala", price: 335, pack: "Carton", image: "/images/banana-chips_masala.jpeg", keywords: ["masala","spicy","masale","മസാല"] },
    { id: 3, name: "Banana Chips Pepper", price: 340, pack: "Carton", image: "/images/banana-chips_pepper.jpeg", keywords: ["pepper","black pepper","miri","കുരുമുളക്"] },
  ];

  let recognition;
  if (typeof window !== "undefined" && "webkitSpeechRecognition" in window) {
    recognition = new window.webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "ml-IN";
  }

  const handleListen = () => {
    if (!recognition) return alert("Speech Recognition not supported.");

    if (!listening) {
      recognition.start();
      setListening(true);
    } else {
      recognition.stop();
      setListening(false);
    }

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSpeechText(transcript);
      parseCommand(transcript.toLowerCase());
    };
  };

  const parseCommand = (command) => {
    for (let product of products) {
      if (product.keywords.some((kw) => command.includes(kw))) {
        addToCart(product);
      }
    }

    if (command.includes("confirm") || command.includes("place order") || command.includes("ഓർഡർ")) {
      setCheckoutOpen(true);
    }
  };

  const addToCart = (item) => {
    setCart((prev) => [...prev, item]);
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(`${item.name} added to cart`));
  };

  const total = cart.reduce((acc, item) => acc + item.price, 0);

  const handlePayment = () => {
    setCheckoutOpen(false);
    setConfirmation(`✅ Payment successful via ${paymentMethod}. Order placed!`);
    window.speechSynthesis.speak(new SpeechSynthesisUtterance("Payment successful, order confirmed"));
    setCart([]); // empty cart after payment
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-100 to-yellow-50 flex flex-col">
      {/* Header */}
      <header className="bg-green-700 text-white p-4 flex justify-between items-center shadow-lg">
        <h1 className="text-2xl font-bold">Kerala Banana Chips</h1>
        <div className="flex items-center gap-3">
          <ShoppingCart className="w-6 h-6" />
          <span className="font-semibold">{cart.length} items</span>
        </div>
      </header>

      {/* Main */}
      <main className="flex flex-1 p-6 gap-6">
        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
          {products.map((p) => (
            <div key={p.id} className="rounded-2xl bg-white shadow hover:shadow-xl p-5 flex flex-col items-center transition">
              <img src={p.image} alt={p.name} className="rounded-xl mb-4 w-64 h-40 object-cover" />
              <h2 className="font-semibold text-lg mb-1 text-center">{p.name}</h2>
              <p className="text-gray-500 mb-1">{p.pack}</p>
              <p className="text-green-700 font-bold mb-3">₹{p.price}</p>
              <button
                onClick={() => addToCart(p)}
                className="bg-yellow-500 hover:bg-yellow-600 px-5 py-2 rounded-xl text-white font-semibold shadow"
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>

        {/* Cart */}
        <aside className="w-80 bg-white rounded-2xl shadow-lg p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-green-700" /> Cart Summary
            </h2>
            {cart.length === 0 && <p className="text-gray-500">No items yet.</p>}
            {cart.map((item, idx) => (
              <p key={idx} className="text-gray-800">{item.name} - ₹{item.price}</p>
            ))}
            {cart.length > 0 && (
              <>
                <hr className="my-3" />
                <p className="font-semibold text-lg">Total: ₹{total}</p>
                <button
                  onClick={() => setCheckoutOpen(true)}
                  className="mt-4 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl shadow flex items-center gap-2"
                >
                  <CheckCircle2 className="w-5 h-5" /> Checkout
                </button>
              </>
            )}
          </div>

          {confirmation && (
            <div className="mt-6 text-center text-green-700 font-semibold">
              {confirmation}
            </div>
          )}
        </aside>
      </main>

      {/* Mic Button */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2">
        <button
          onClick={handleListen}
          className={`p-5 rounded-full text-white shadow-2xl ${
            listening ? "bg-red-500 animate-pulse" : "bg-green-600 hover:bg-green-700"
          }`}
        >
          <Mic className="w-6 h-6" />
        </button>
        <p className="text-center text-sm text-gray-600 mt-2">{speechText}</p>
      </div>

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white rounded-2xl p-6 w-96 shadow-xl relative">
            <button onClick={() => setCheckoutOpen(false)} className="absolute top-3 right-3 text-gray-500 hover:text-black">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold mb-4">Checkout</h2>
            <p className="mb-4">Total Amount: <span className="font-semibold">₹{total}</span></p>

            <div className="flex flex-col gap-2">
              {["UPI", "Credit/Debit Card", "Net Banking", "Cash on Delivery"].map((method) => (
                <label key={method} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  {method}
                </label>
              ))}
            </div>

            {/* Show dynamic QR code for UPI */}
            {paymentMethod === "UPI" && (
              <div className="mt-4 flex flex-col items-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=banana@upi&pn=Banana%20Chips&am=${total}&cu=INR`}
                  alt="UPI QR Code"
                  className="rounded-lg border p-2"
                />
                <p className="text-sm text-gray-500 mt-2">
                  Scan to Pay ₹{total} via UPI
                </p>
              </div>
            )}

            <button

              onClick={handlePayment}
              className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl shadow"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
