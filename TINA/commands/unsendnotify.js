const fs = require("fs");
const axios = require("axios");
const path = require("path");

module.exports.config = {
  name: "unsendnotify",
  version: "1.0.7",
  hasPermission: 0,
  permission: 0,
  credits: "RAHAT KHAN",
  description: "Unsend হলে টেক্সট ও মিডিয়া আলাদা রিপোর্ট পাঠাবে",
  prefix: false,
  usePrefix: false,
  commandCategory: "group",
  usages: "",
  cooldowns: 0
};

// যে গ্রুপে রিপোর্ট যাবে
const notifyGroupTID = "1083997097997358";

const cacheDir = path.join(__dirname, "unsendCache");

if (!fs.existsSync(cacheDir)) {
  fs.mkdirSync(cacheDir, { recursive: true });
}

if (!global._unsendData) {
  global._unsendData = {};
}

module.exports.handleEvent = async function ({ api, event }) {
  try {
    const {
      messageID,
      threadID,
      senderID,
      type,
      body,
      attachments
    } = event;

    // মেসেজ সংরক্ষণ
    if (type === "message") {
      if (!messageID) return;

      const savedAttachments = [];

      if (Array.isArray(attachments) && attachments.length > 0) {
        for (let i = 0; i < attachments.length; i++) {
          const item = attachments[i];

          if (!item.url) continue;

          try {
            const ext =
              item.type === "photo" ? "jpg" :
              item.type === "video" ? "mp4" :
              item.type === "audio" ? "mp3" :
              item.type === "animated_image" ? "gif" : "bin";

            const filename = `${messageID}_${i}_${Date.now()}.${ext}`;
            const filepath = path.join(cacheDir, filename);

            const response = await axios.get(item.url, {
              responseType: "arraybuffer",
              timeout: 30000
            });

            fs.writeFileSync(filepath, Buffer.from(response.data));

            savedAttachments.push({
              type: item.type,
              path: filepath,
              filename
            });
          } catch (err) {
            console.log("Media Save Error:", err.message);
          }
        }
      }

      global._unsendData[messageID] = {
        senderID,
        threadID,
        body: body || "",
        attachments: savedAttachments,
        time: Date.now()
      };

      return;
    }

    // Unsend হলে রিপোর্ট
    if (type === "message_unsend") {
      const oldMsg = global._unsendData[messageID];

      if (!oldMsg) return;

      let name = "Unknown";
      let groupName = "Unknown Group";

      try {
        const userInfo = await api.getUserInfo(oldMsg.senderID);
        name = userInfo?.[oldMsg.senderID]?.name || "Unknown";
      } catch (err) {
        console.log("User Info Error:", err.message);
      }

      try {
        const threadInfo = await api.getThreadInfo(oldMsg.threadID);
        groupName = threadInfo?.threadName || "Unnamed Group";
      } catch (err) {
        console.log("Group Info Error:", err.message);
      }

      const time = new Date(oldMsg.time).toLocaleString("en-BD", {
        timeZone: "Asia/Dhaka"
      });

      // টেক্সট রিপোর্ট
      if (oldMsg.body.trim() !== "") {
        const msgReport =
          `🚨 একটি মেসেজ Unsend হয়েছে!\n\n` +
          `━━━━━━━━━━━━━━\n\n` +
          `👤 𝐍𝐚𝐦𝐞: ${name}\n\n` +
          `🆔 𝐔𝐢𝐝: ${oldMsg.senderID}\n\n` +
          `🕒 𝐓𝐢𝐦𝐞: ${time}\n\n` +
          `👥 𝐆𝐜: ${groupName}\n\n` +
          `🆔 𝐓𝐢𝐝: ${oldMsg.threadID}\n\n` +
          `💬 𝐌𝐬𝐠: ${oldMsg.body}`;

        try {
          await api.sendMessage(msgReport, notifyGroupTID);
        } catch (err) {
          console.log("Text Report Error:", err.message);
        }
      }

      // ছবি / ভিডিও / অডিও রিপোর্ট
      if (oldMsg.attachments.length > 0) {
        const mediaTypes = oldMsg.attachments.map(file => {
          const icon =
            file.type === "photo" ? "📷" :
            file.type === "video" ? "🎥" :
            file.type === "audio" ? "🎵" :
            file.type === "animated_image" ? "🎞️" : "📎";

          return `${icon} ${file.filename}`;
        });

        const mediaReport =
          `🚨 একটি মেসেজ Unsend হয়েছে!\n\n` +
          `━━━━━━━━━━━━━━\n\n` +
          `👤 𝐍𝐚𝐦𝐞: ${name}\n\n` +
          `🆔 𝐔𝐢𝐝: ${oldMsg.senderID}\n\n` +
          `🕒 𝐓𝐢𝐦𝐞: ${time}\n\n` +
          `👥 𝐆𝐜: ${groupName}\n\n` +
          `🆔 𝐓𝐢𝐝: ${oldMsg.threadID}\n\n` +
          `📎 𝐌𝐬𝐠: ${mediaTypes.join(", ")}`;

        const files = [];

        try {
          for (const file of oldMsg.attachments) {
            if (fs.existsSync(file.path)) {
              files.push(fs.createReadStream(file.path));
            }
          }

          if (files.length > 0) {
            await new Promise(resolve => setTimeout(resolve, 3000));

            await api.sendMessage(
              {
                body: mediaReport,
                attachment: files
              },
              notifyGroupTID
            );
          } else {
            await api.sendMessage(mediaReport, notifyGroupTID);
          }
        } catch (err) {
          console.log("Media Report Error:", err.message);
        } finally {
          // ক্যাশ ফাইল ডিলিট
          for (const file of oldMsg.attachments) {
            try {
              if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
              }
            } catch (err) {
              console.log("File Delete Error:", err.message);
            }
          }
        }
      }

      delete global._unsendData[messageID];
    }
  } catch (err) {
    console.log("UnsendNotify Error:", err.message);
  }
};

module.exports.run = () => {};