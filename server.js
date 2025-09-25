import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// ✅ Payment route
app.post("/api/pay", async (req, res) => {
  try {
    const { phone, amount, provider, apiType, mode } = req.body; 
    if (!phone || !amount || !provider || !apiType) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    let url, key;

    // 🔹 MODEMPAY
    if (apiType === "modemPay") {
      if (mode === "sandbox") {
        url = process.env.MODEMPAY_SANDBOX_URL;
        key = process.env.MODEMPAY_SANDBOX_SECRET;
      } else {
        url = process.env.MODEMPAY_LIVE_URL;
        key = process.env.MODEMPAY_LIVE_SECRET;
      }

      const response = await fetch(`${url}/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${key}`
        },
        body: JSON.stringify({ phone, amount, currency: "XOF", provider })
      });

      const data = await response.json();
      return res.json({
        success: response.ok,
        transactionId: data.transactionId || "TX-" + Date.now(),
        raw: data
      });
    }

    // 🔹 MONEYFUSION
    else if (apiType === "moneyFusion") {
      if (mode === "sandbox") {
        url = process.env.MONEYFUSION_SANDBOX_URL;
        key = process.env.MONEYFUSION_SANDBOX_KEY;
      } else {
        url = process.env.MONEYFUSION_LIVE_URL;
        key = process.env.MONEYFUSION_LIVE_KEY;
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${key}`
        },
        body: JSON.stringify({ phone, amount, currency: "XOF", provider })
      });

      const data = await response.json();
      return res.json({
        success: response.ok,
        transactionId: data.transactionId || "TX-" + Date.now(),
        raw: data
      });
    }

    // ❌ Unknown API type
    else {
      return res.status(400).json({ success: false, message: "Unknown API type" });
    }

  } catch (error) {
    console.error("Payment Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on port ${PORT}`));
