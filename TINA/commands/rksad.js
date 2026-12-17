
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const axios = require("axios");
const { pipeline } = require("stream/promises");
const { Transform } = require("stream");

const DB = path.join(__dirname, "rksad.json");
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const DEFAULT_VIDEOS = [
  {
    url: "https://files.catbox.moe/cn6df4.mp4",
    addedBy: "AUTO"
  },
  {
    url: "https://files.catbox.moe/3bjm2r.mp4",
    addedBy: "AUTO"
  }
];

function saveVideos(videos) {
  fs.writeFileSync(DB, JSON.stringify(videos, null, 2), "utf8");
}

function getVideos() {
  let videos = [];

  if (fs.existsSync(DB)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB, "utf8"));
      videos = Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      const backup = DB + ".broken-" + Date.now();
      fs.renameSync(DB, backup);
      videos = [];
    }
  }

  for (const item of DEFAULT_VIDEOS) {
    if (!videos.some(video => video && video.url === item.url)) {
      videos.push(item);
    }
  }

  saveVideos(videos);
  return videos;
}

try {
  getVideos();
} catch (error) {
  console.error("[RKsad] Database Error:", error);
}

function isCatboxVideoUrl(value) {
  try {
    const parsed = new URL(value);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "files.catbox.moe" &&
      /\.(mp4|webm|mov|m4v)$/i.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}

module.exports.config = {
  name: "rksad",
  version: "3.0.0",
  hasPermssion: 0,
  credits: "RAHAT KHAN",
  description: "Catbox Video Collection",
  commandCategory: "Media",
  usages: "rksad | add | remove | list",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const threadID = event.threadID;
  const messageID = event.messageID;
  const action = String((args && args[0]) || "").toLowerCase();

  let videos;

  try {
    videos = getVideos();
  } catch (error) {
    return api.sendMessage(
      "❌ Database Error: " + error.message,
      threadID,
      messageID
    );
  }

  // ADD VIDEO
  if (action === "add") {
    const url = args.slice(1).join(" ").trim();

    if (!url) {
      return api.sendMessage(
        "ব্যবহার:\nrksad add CATBOX_LINK",
        threadID,
        messageID
      );
    }

    if (!isCatboxVideoUrl(url)) {
      return api.sendMessage(
        "❌ সঠিক Catbox Video Link দিন!",
        threadID,
        messageID
      );
    }

    if (videos.some(video => video.url === url)) {
      return api.sendMessage(
        "⚠️ এই ভিডিও আগে থেকেই আছে!",
        threadID,
        messageID
      );
    }

    videos.push({
      url,
      addedBy: String(event.senderID || "unknown")
    });

    try {
      saveVideos(videos);
      return api.sendMessage(
        "✅ VIDEO ADDED SUCCESSFULLY!\n🎬 Total: " + videos.length,
        threadID,
        messageID
      );
    } catch (error) {
      return api.sendMessage(
        "❌ Save Failed: " + error.message,
        threadID,
        messageID
      );
    }
  }

  // VIDEO LIST
  if (action === "list") {
    if (!videos.length) {
      return api.sendMessage(
        "❌ কোনো ভিডিও নেই!",
        threadID,
        messageID
      );
    }

    const list = videos.map((v, i) =>
      `${i + 1}. ${v.url}`
    ).join("\n\n");

    return api.sendMessage(
      "🎬 VIDEO LIST\n\n" + list +
      "\n\nTotal: " + videos.length,
      threadID,
      messageID
    );
  }

  // REMOVE VIDEO
  if (action === "remove") {
    const number = Number(args[1]);

    if (
      !Number.isInteger(number) ||
      number < 1 ||
      number > videos.length
    ) {
      return api.sendMessage(
        "❌ সঠিক নম্বর দিন!\nউদাহরণ: rksad remove 1",
        threadID,
        messageID
      );
    }

    const removed = videos.splice(number - 1, 1)[0];

    try {
      saveVideos(videos);

      return api.sendMessage(
        "✅ ভিডিও Remove হয়েছে!\n" + removed.url,
        threadID,
        messageID
      );
    } catch (error) {
      return api.sendMessage(
        "❌ Save Failed: " + error.message,
        threadID,
        messageID
      );
    }
  }

  // RANDOM VIDEO
  if (!videos.length) {
    return api.sendMessage(
      "❌ কোনো ভিডিও নেই!\nrksad add LINK দিয়ে Add করুন।",
      threadID,
      messageID
    );
  }

  const selected =
    videos[Math.floor(Math.random() * videos.length)];

  const tempFile = path.join(
    os.tmpdir(),
    "rksad-" + crypto.randomUUID() + ".mp4"
  );

  api.sendMessage(
    "⏳ ভিডিও প্রস্তুত করা হচ্ছে...",
    threadID,
    messageID
  );

  try {
    const response = await axios.get(selected.url, {
      responseType: "stream",
      timeout: 120000,
      maxRedirects: 5,
      headers: {
        "User-Agent": "Mozilla/5.0"
      }
    });

    const contentType = String(
      response.headers["content-type"] || ""
    ).toLowerCase();

    if (!contentType.startsWith("video/")) {
      response.data.destroy();
      throw new Error("Catbox link ভিডিও নয়!");
    }

    const declaredSize = Number(
      response.headers["content-length"] || 0
    );

    if (declaredSize > MAX_VIDEO_SIZE) {
      response.data.destroy();
      throw new Error("ভিডিও 100 MB-এর বেশি!");
    }

    let downloaded = 0;

    const sizeGuard = new Transform({
      transform(chunk, encoding, callback) {
        downloaded += chunk.length;

        if (downloaded > MAX_VIDEO_SIZE) {
          callback(new Error("ভিডিও 100 MB-এর বেশি!"));
        } else {
          callback(null, chunk);
        }
      }
    });

    await pipeline(
      response.data,
      sizeGuard,
      fs.createWriteStream(tempFile)
    );

    const attachment = fs.createReadStream(tempFile);

    attachment.on("error", error => {
      console.error("[RKsad] Stream Error:", error);
    });

    api.sendMessage(
      {
        body: "🎬 RANDOM CATBOX VIDEO\n\n" + selected.url,
        attachment
      },
      threadID,
      error => {
        attachment.destroy();
        fs.unlink(tempFile, () => {});

        if (error) {
          api.sendMessage(
            "❌ Messenger ভিডিও পাঠাতে পারেনি!",
            threadID
          );
        }
      }
    );

  } catch (error) {
    fs.unlink(tempFile, () => {});

    console.error("[RKsad] Error:", error);

    api.sendMessage(
      "❌ VIDEO ERROR!\n" + error.message,
      threadID
    );
  }
};
