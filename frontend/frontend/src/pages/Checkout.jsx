import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { CheckCircle2, AlertTriangle, MapPin } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { createOrder } from "@/lib/api";

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const [status, setStatus] = useState("idle"); // idle | placing | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [order, setOrder] = useState(null);
  const navigate = useNavigate();

  async function handlePlaceOrder() {
    setStatus("placing");
    try {
      const payload = items.map((i) => ({
        product_id: i.product.id,
        quantity: i.quantity,
      }));
      const result = await createOrder(payload);
      setOrder(result);
      setStatus("success");
      clearCart();
    } catch (err) {
      setErrorMsg(
        err.message === "insufficient_stock"
          ? `Only ${err.available} left in stock — someone may have just bought it.`
          : "Something went wrong placing your order.",
      );
      setStatus("error");
    }
  }

  if (status === "success") return <SuccessState order={order} />;

  if (items.length === 0 && status === "idle") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-5 py-28 text-center">
        <p className="font-display text-lg text-ink">Your basket is empty</p>
        <Link
          to="/shop"
          className="text-sm font-medium text-market-green underline"
        >
          Back to storefront
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-10">
      <h1 className="font-display text-2xl font-semibold text-ink">Checkout</h1>
      <p className="mb-8 text-sm text-ink-soft">
        Review your order before confirming.
      </p>

      <div className="rounded-2xl border border-sage-line bg-white p-5">
        <div className="mb-4 flex items-center gap-2 text-sm text-ink-soft">
          <MapPin size={15} /> Delivering to your saved neighborhood address
        </div>
        <ul className="flex flex-col divide-y divide-sage-line">
          {items.map(({ product, quantity }) => (
            <li
              key={product.id}
              className="flex items-center justify-between py-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={product.image_url}
                  alt=""
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div>
                  <p className="text-sm font-medium text-ink">{product.name}</p>
                  <p className="text-xs text-ink-soft">Qty {quantity}</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-ink">
                ₹{product.price * quantity}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-sage-line pt-4">
          <span className="font-display text-lg font-semibold text-ink">
            Total
          </span>
          <span className="font-display text-lg font-semibold text-market-green">
            ₹{totalPrice}
          </span>
        </div>
      </div>

      <AnimatePresence>
        {status === "error" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 flex items-center gap-2 rounded-xl bg-tomato-soft px-4 py-3 text-sm text-tomato"
          >
            <AlertTriangle size={16} /> {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handlePlaceOrder}
        disabled={status === "placing"}
        className="mt-6 w-full rounded-full bg-market-green py-3.5 text-sm font-semibold text-paper transition hover:bg-market-green-light disabled:opacity-70"
      >
        {status === "placing"
          ? "Placing order…"
          : `Confirm order · ₹${totalPrice}`}
      </motion.button>
    </div>
  );
}

function SuccessState({ order }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex max-w-md flex-col items-center gap-4 px-5 py-28 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
      >
        <CheckCircle2 size={56} className="text-leaf" strokeWidth={1.5} />
      </motion.div>
      <h1 className="font-display text-2xl font-semibold text-ink">
        Order confirmed
      </h1>
      <p className="text-sm text-ink-soft">
        Order{" "}
        <span className="font-medium text-ink">#{order?.id?.slice(-6)}</span> is
        on its way from your neighborhood vendor.
      </p>
      <Link
        to="/shop"
        className="mt-2 rounded-full bg-market-green px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-market-green-light"
      >
        Continue shopping
      </Link>
    </motion.div>
  );
}
