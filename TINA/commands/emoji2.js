
module.exports.config = {
  name: "emojivoice2",
  version: "10.0",
  hasPermssion: 0,
  credits: "RAHAT KHAN",
  description: "Emoji দিলে কিউট মেয়ের ভয়েস পাঠাবে 😍",
  commandCategory: "noprefix",
  usages: "⛔ ☠️ ❤️‍🔥",
  cooldowns: 5
};

const axios = require("axios");
const fs = require("fs");
const path = require("path");

const emojiAudioMap = {
  "⛔": "https://files.catbox.moe/rw5nkj.mp3",
  "☠️": "https://files.catbox.moe/mgzf37.mp3",
  "❤️‍🔥": "https://files.catbox.moe/6ynt95.mp3"
};

module.exports.handleEvent = async ({ api, event }) => {
  const { threadID, messageID, body } = event;

  if (!body) return;

  const emoji = body.trim();
  const audioUrl = emojiAudioMap[emoji];

  if (!audioUrl) return;

  const cacheDir = path.join(__dirname, "cache");

  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  const filePath = path.join(
    cacheDir,
    `${Date.now()}_${Math.random().toString(36).slice(2)}.mp3`
  );

  try {
    const response = await axios.get(audioUrl, {
      responseType: "arraybuffer",
      timeout: 30000
    });

    fs.writeFileSync(filePath, response.data);

    api.sendMessage(
      {
        attachment: fs.createReadStream(filePath)
      },
      threadID,
      (err) => {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }

        if (err) {
          console.error("Audio send error:", err);
        }
      },
      messageID
    );

  } catch (error) {
    console.error("Audio download error:", error.message);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    api.sendMessage(
      "ইমুজি দিয়ে লাভ নাই\nযাও মুড়ি খাও জান😘",
      threadID,
      messageID
    );
  }
};

module.exports.run = () => {};
