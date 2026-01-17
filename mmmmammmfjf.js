const TelegramBot = require("node-telegram-bot-api");
const nodemailer = require("nodemailer");
const express = require("express");

// ===== الإعدادات (غيّر سطر واحد فقط) =====
const BOT_TOKEN = "8276387848:AAGKcmKlVYajvUTfyguM6xluGsBR4OhJv6I"; // ← هذا السطر فقط
const GMAIL_USER = "yourgmail@gmail.com";
const GMAIL_PASS = "APP_PASSWORD";
const WHATSAPP_EMAIL = "abuse@whatsapp.com";
const PORT = process.env.PORT || 3000;

// ===== تشغيل البوت =====
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// ===== إعداد البريد =====
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: GMAIL_USER, pass: GMAIL_PASS },
});

// ===== تخزين مؤقت =====
const temp = {};

// ===== أوامر =====
bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, "👋 مرحبًا\nلإرسال بلاغ اكتب:\n/report");
});

bot.onText(/\/report/, (msg) => {
  temp[msg.chat.id] = {};
  bot.sendMessage(msg.chat.id, "📞 أرسل رقم الواتساب:");
});

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  if (!temp[chatId] || text.startsWith("/")) return;

  if (!temp[chatId].phone) {
    temp[chatId].phone = text;
    return bot.sendMessage(chatId, "📝 اكتب وصف البلاغ:");
  }

  if (!temp[chatId].desc) {
    temp[chatId].desc = text;

    const report = `
WhatsApp Abuse Report (Drug Activity)

Reported Number:
${temp[chatId].phone}

Description:
${temp[chatId].desc}
    `;

    try {
      await transporter.sendMail({
        from: GMAIL_USER,
        to: WHATSAPP_EMAIL,
        subject: "Illegal Drug Activity Report on WhatsApp",
        text: report,
      });
      bot.sendMessage(chatId, "✅ تم إرسال البلاغ.");
    } catch {
      bot.sendMessage(chatId, "❌ فشل الإرسال.");
    }
    delete temp[chatId];
  }
});

// ===== سيرفر =====
const app = express();
app.get("/", (_, res) => res.send("Bot is running"));
app.listen(PORT);