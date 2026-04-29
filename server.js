const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

// 🔐 ضع بيانات بوت تليجرام هنا
const TELEGRAM_BOT_TOKEN = "PUT_YOUR_TOKEN_HERE";
const CHAT_ID = "PUT_YOUR_CHAT_ID_HERE";

/**
 * API يستقبل حدث من الموقع بعد موافقة المستخدم
 */
app.post("/event", async (req, res) => {
  try {
    const { consent, location } = req.body;

    // لازم موافقة المستخدم
    if (!consent) {
      return res.status(403).json({ error: "Consent required" });
    }

    // IP المستخدم
    const ip =
      req.headers["x-forwarded-for"] || req.socket.remoteAddress;

    // نوع الجهاز / المتصفح
    const userAgent = req.headers["user-agent"];

    // تجهيز الرسالة
    const message = `
🚨 New Event Logged

IP: ${ip}
Device: ${userAgent}

Location:
Latitude: ${location?.lat || "N/A"}
Longitude: ${location?.lng || "N/A"}
Accuracy: ${location?.accuracy || "N/A"}

Time: ${new Date().toISOString()}
`;

    // إرسال إلى تيليجرام
    await axios.get(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        params: {
          chat_id: CHAT_ID,
          text: message,
        },
      }
    );

    res.json({ status: "ok" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

// تشغيل السيرفر
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
