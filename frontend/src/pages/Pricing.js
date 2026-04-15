import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { API_BASE_URL } from "../api";

const Pricing = () => {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const fetchUser = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/login");
      
      const res = await axios.get(`${API_BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
    } catch (err) {
      console.error("Fetch user error", err);
    }
  }, [navigate]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const handleUpgrade = async (planPrice) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      // 1. Create order on backend
      const { data: order } = await axios.post(
        `${API_BASE_URL}/api/payment/create-order`,
        { amount: planPrice },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 2. Open Razorpay Checkout
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID || "rzp_test_Sbkprmbmyp3fDi", 
        amount: order.amount,
        currency: order.currency,
        name: "TaskFlow Pro",
        description: "Elite Professional Subscription",
        order_id: order.id,
        handler: async (response) => {
          try {
            // 3. Verify payment on backend
            await axios.post(
              `${API_BASE_URL}/api/payment/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Upgrade Successful! You are now an Elite member.");
            fetchUser();
            navigate("/dashboard");
          } catch (err) {
            alert("Payment verification failed.");
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: {
          color: "#1e3a8a",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Upgrade error:", error.response?.data || error.message);
      alert(`Error starting payment process: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center py-20 px-6 font-sans">
      
      <div className="absolute top-10 left-10">
        <button 
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-all font-bold text-sm bg-white px-5 py-2.5 rounded-xl border border-slate-200 shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m7 7H3" /></svg>
          Back to Dashboard
        </button>
      </div>

      <div className="text-center mb-20 max-w-2xl">
        <h1 className="text-5xl font-black text-slate-900 mb-6 tracking-tight font-display">Enterprise Scaling</h1>
        <p className="text-lg font-medium text-slate-500">Professional-grade productivity tools for high-output individuals and growing teams.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
        {[
          {
            name: "Standard",
            price: "Free",
            desc: "For personal task tracking and small projects.",
            features: ["5 Workspaces", "10 Projects per Workspace", "Basic Analytics", "Community Support"],
            cta: user?.subscriptionPlan === "free" ? "Current Plan" : "Downgrade",
            highlight: false,
            priceVal: "0"
          },
          {
            name: "Elite Pro",
            price: "₹99",
            desc: "For professionals requiring limitless scaling and deep insights.",
            features: ["Unlimited Workspaces", "Unlimited Projects", "AI-Powered Insights", "Priority 24/7 Support", "Custom Team Branding"],
            cta: user?.subscriptionPlan === "pro" ? "Protocol Active" : "Upgrade to Elite",
            highlight: true,
            priceVal: "99"
          }
        ].map((plan, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`relative p-10 rounded-3xl border flex flex-col ${plan.highlight 
              ? "bg-white border-blue-600 shadow-2xl shadow-blue-900/10 ring-4 ring-blue-600/5" 
              : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            {plan.highlight && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-blue-600/30">
                Recommended for Teams
              </div>
            )}

            <div className="mb-8">
              <h3 className="text-xl font-black text-slate-900 mb-2">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-black text-slate-900">{plan.price}</span>
                {plan.price !== "Free" && <span className="text-slate-400 font-bold">/lifetime</span>}
              </div>
              <p className="text-sm font-medium text-slate-500 leading-relaxed">{plan.desc}</p>
            </div>

            <div className="space-y-4 mb-10 flex-1">
              {plan.features.map((f, fi) => (
                <div key={fi} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${plan.highlight ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-400"}`}>
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <span className="text-sm font-bold text-slate-700">{f}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => plan.highlight && user?.subscriptionPlan !== "pro" && handleUpgrade(plan.priceVal)}
              disabled={(plan.highlight && user?.subscriptionPlan === "pro") || (!plan.highlight) || loading}
              className={`w-full py-4 rounded-xl font-black text-sm transition-all ${plan.highlight && user?.subscriptionPlan !== "pro"
                ? "bg-blue-900 text-white hover:bg-blue-950 shadow-xl shadow-blue-900/20 active:scale-[0.98]" 
                : "bg-slate-50 text-slate-400 cursor-not-allowed"
              }`}
            >
              {loading && plan.highlight ? "Initializing..." : plan.cta}
            </button>
          </motion.div>
        ))}
      </div>

      <p className="mt-16 text-slate-400 text-xs font-bold uppercase tracking-widest opacity-60">
        &copy; 2026 TASKFLOW ENTERPRISE SOLUTIONS. ALL RIGHTS RESERVED.
      </p>
    </div>
  );
};

export default Pricing;
