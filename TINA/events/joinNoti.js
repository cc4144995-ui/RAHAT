
const fs = require("fs-extra");
const path = require("path");
const request = global.nodemodule["request"];
const { createCanvas, loadImage } = require("@napi-rs/canvas");

// ==============================
// CONFIG
// ==============================

module.exports.config = {
  name: "joinNoti",
  eventType: ["log:subscribe"],
  version: "3.0.0",
  credits: "RAHAT KHAN",
  description: "Fixed Profile Picture Welcome Image",
  dependencies: {
    "fs-extra": "",
    "path": "",
    "request": "",
    "@napi-rs/canvas": "",
    "pidusage": ""
  }
};

// ==============================
// DIRECTORY SETUP
// ==============================

module.exports.onLoad = function () {
  const folders = [
    path.join(__dirname, "cache"),
    path.join(__dirname, "cache", "joinGif"),
    path.join(__dirname, "cache", "joinGif", "randomgif")
  ];

  folders.forEach(folder => {
    fs.ensureDirSync(folder);
  });
};

// ==============================
// PROFILE PICTURE DOWNLOAD
// SAME METHOD AS PP COMMAND
// ==============================

async function getMemberAvatar(uid) {
  return new Promise(resolve => {
    const token =
      "6628568379%7Cc1e620fa708a1d5696fb991c1bde5662";

    const url =
      `https://graph.facebook.com/${encodeURIComponent(uid)}/picture?height=750&width=750&access_token=${token}`;

    request({
      url,
      encoding: null,
      timeout: 20000,
      followAllRedirects: true,
      headers: {
        "User-Agent": "Mozilla/5.0"
      }
    }, async (error, response, body) => {

      if (
        error ||
        !response ||
        response.statusCode !== 200 ||
        !body
      ) {
        console.log(
          "Profile Download Error:",
          error?.message || response?.statusCode
        );

        return resolve(null);
      }

      try {
        const avatar = await loadImage(Buffer.from(body));

        console.log("Profile Picture Success:", uid);

        resolve(avatar);

      } catch (e) {
        console.log("Profile Image Error:", e.message);
        resolve(null);
      }
    });
  });
}

// ==============================
// CIRCULAR PROFILE IMAGE
// ==============================

function drawCircleAvatar(ctx, image, x, y, size, name) {
  ctx.save();

  ctx.beginPath();
  ctx.arc(
    x + size / 2,
    y + size / 2,
    size / 2,
    0,
    Math.PI * 2
  );

  ctx.clip();

  if (image) {
    const scale = Math.max(
      size / image.width,
      size / image.height
    );

    const width = image.width * scale;
    const height = image.height * scale;

    ctx.drawImage(
      image,
      x + (size - width) / 2,
      y + (size - height) / 2,
      width,
      height
    );

  } else {
    ctx.fillStyle = "#24103d";
    ctx.fillRect(x, y, size, size);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 90px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
      String(name || "?").charAt(0).toUpperCase(),
      x + size / 2,
      y + size / 2 + 30
    );
  }

  ctx.restore();

  // Neon Circle Border
  ctx.save();

  ctx.beginPath();
  ctx.arc(
    x + size / 2,
    y + size / 2,
    size / 2 + 5,
    0,
    Math.PI * 2
  );

  ctx.strokeStyle = "#c084fc";
  ctx.lineWidth = 9;
  ctx.shadowColor = "#a855f7";
  ctx.shadowBlur = 25;

  ctx.stroke();
  ctx.restore();
}

// ==============================
// TEXT FIT
// ==============================

function fitText(ctx, text, maxWidth, fontSize) {
  let size = fontSize;

  do {
    ctx.font = `bold ${size}px Arial`;
    size--;
  } while (
    ctx.measureText(text).width > maxWidth &&
    size > 18
  );

  return size;
}

// ==============================
// UNIQUE WELCOME IMAGE
// ==============================

async function createWelcomeImage({
  name,
  group,
  members,
  avatar
}) {
  const width = 1200;
  const height = 630;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // Background
  const bg = ctx.createLinearGradient(
    0, 0, width, height
  );

  bg.addColorStop(0, "#09051c");
  bg.addColorStop(0.5, "#211044");
  bg.addColorStop(1, "#09051c");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Background Stars
  for (let i = 0; i < 35; i++) {
    ctx.beginPath();

    ctx.arc(
      Math.random() * width,
      Math.random() * height,
      Math.random() * 4 + 1,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = "rgba(192,132,252,0.35)";
    ctx.fill();
  }

  // Outer Border
  ctx.save();

  ctx.strokeStyle = "#a855f7";
  ctx.lineWidth = 5;
  ctx.shadowColor = "#a855f7";
  ctx.shadowBlur = 25;

  ctx.strokeRect(
    25, 25,
    width - 50,
    height - 50
  );

  ctx.restore();

  // Panel
  ctx.fillStyle = "rgba(255,255,255,0.055)";
  ctx.beginPath();
  ctx.roundRect(55, 55, 1090, 520, 35);
  ctx.fill();

  // Heading
  ctx.textAlign = "center";
  ctx.fillStyle = "#e9d5ff";
  ctx.font = "bold 65px Arial";
  ctx.shadowColor = "#a855f7";
  ctx.shadowBlur = 20;

  ctx.fillText(
    "WELCOME TO OUR FAMILY",
    600,
    135
  );

  ctx.shadowBlur = 0;

  // Profile Picture
  drawCircleAvatar(
    ctx,
    avatar,
    105,
    190,
    260,
    name
  );

  // Member Name
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";

  const displayName = String(name || "New Member");

  const fontSize = fitText(
    ctx,
    displayName,
    680,
    55
  );

  ctx.font = `bold ${fontSize}px Arial`;

  ctx.fillText(
    displayName,
    425,
    250
  );

  // Welcome Text
  ctx.font = "bold 34px Arial";
  ctx.fillStyle = "#d8b4fe";

  ctx.fillText(
    "WELCOME NEW MEMBER",
    425,
    315
  );

  // Group Name
  ctx.font = "30px Arial";
  ctx.fillStyle = "#ffffff";

  ctx.fillText(
    `GROUP: ${String(group || "Our Group").slice(0, 30)}`,
    425,
    390
  );

  // Total Members
  ctx.fillText(
    `TOTAL MEMBERS: ${members}`,
    425,
    450
  );

  // Footer
  ctx.textAlign = "center";

  ctx.font = "bold 42px Arial";
  ctx.fillStyle = "#f0abfc";

  ctx.fillText(
    "ENJOY YOUR STAY!",
    600,
    515
  );

  ctx.font = "bold 27px Arial";
  ctx.fillStyle = "#ffffff";

  ctx.fillText(
    "POWERED BY RAHAT KHAN",
    600,
    555
  );

  return await canvas.encode("png");
}

// ==============================
// MAIN EVENT
// ==============================

module.exports.run = async function ({ api, event }) {

  const threadID = event.threadID;

  const addedParticipants =
    event.logMessageData?.addedParticipants || [];

  if (!addedParticipants.length) return;

  const botID = String(api.getCurrentUserID());

  // ==============================
  // BOT JOIN MESSAGE
  // ==============================

  const botJoined = addedParticipants.some(
    user => String(user.userFbId) === botID
  );

  if (botJoined) {

    const botName = global.config.BOTNAME || "Bot";
    const prefix = global.config.PREFIX || ".";

    try {
      api.changeNickname(
        `{ ${prefix} } × ${botName}`,
        threadID,
        botID
      );
    } catch (error) {
      console.log("Nickname Error:", error.message);
    }

    return api.sendMessage(
      `╭━━━〔 🤖 BOT ONLINE 〕━━━╮

🌸 আসসালামু আলাইকুম সবাইকে!

✨ আমি ${botName}
এই গ্রুপের নতুন সদস্য।

🛠️ Command ➜ ${prefix}help
👑 Owner ➜ ${prefix}Owner

💖 সবাই ভালো থাকবেন।
🤝 আমাকে আপনাদের পরিবারের একজন মনে করবেন।

╰━━━〔 𝐊𝐇𝐀𝐍 𝐑𝐀𝐇𝐔𝐋 𝐑𝐊 〕━━━╯`,
      threadID,
      () => {
        const avtPath = path.join(
          __dirname,
          "cache",
          "avt.png"
        );

        if (fs.existsSync(avtPath)) {
          api.sendMessage({
            body: `🌺 ${botName} Successfully Joined!

🤖 এখন আমি আপনাদের সাথে আছি।
⚡ ${prefix}help — সব Command
👑 ${prefix}Owner — Owner Info

💕 Thanks for adding me!`,
            attachment: fs.createReadStream(avtPath)
          }, threadID);
        }
      }
    );
  }

  // ==============================
  // NEW MEMBER JOIN
  // ==============================

  try {

    const threadInfo = await api.getThreadInfo(threadID);

    const threadName =
      threadInfo.threadName || "Our Group";

    const participantIDs =
      threadInfo.participantIDs || [];

    const threadData =
      global.data?.threadData?.get(parseInt(threadID)) || {};

    const joinPath = path.join(
      __dirname,
      "cache",
      "joinGif"
    );

    const randomPath = path.join(
      joinPath,
      "randomgif"
    );

    const mentions = [];
    const nameArray = [];
    const memberNumbers = [];

    // Member Information
    for (const participant of addedParticipants) {

      const uid = String(participant.userFbId);

      const userName =
        participant.fullName || "New Member";

      nameArray.push(userName);

      mentions.push({
        tag: userName,
        id: uid
      });

      const index = participantIDs.findIndex(
        id => String(id) === uid
      );

      memberNumbers.push(
        index >= 0
          ? index + 1
          : participantIDs.length
      );
    }

    // ==============================
    // WELCOME MESSAGE
    // ==============================

    let msg =
      typeof threadData.customJoin === "undefined"
        ? `╭━━━〔 🌺 WELCOME 🌺 〕━━━╮

🌸 আসসালামু আলাইকুম 🌸

🎉 আমাদের পরিবারে নতুন একজন!

👤 নাম ➜ {name}
🔢 সদস্য নম্বর ➜ {soThanhVien}
🏠 গ্রুপ ➜ {threadName}

💖 তোমাকে জানাই আন্তরিক স্বাগতম!
🤝 সবার সাথে মিলেমিশে থাকবে।
😊 হাসি-আনন্দে গ্রুপটাকে সুন্দর রাখবে।

✨ তোমার আগমনে পরিবার আরও বড় হলো! ✨

💕 Welcome & Enjoy 💕

╰━━━〔 𝐊𝐇𝐀𝐍 𝐑𝐀𝐇𝐔𝐋 𝐑𝐊 〕━━━╯`
        : threadData.customJoin;

    msg = msg
      .replace(/\{name}/g, nameArray.join(", "))
      .replace(
        /\{type}/g,
        addedParticipants.length > 1 ? "You" : "Friend"
      )
      .replace(
        /\{soThanhVien}/g,
        memberNumbers.join(", ")
      )
      .replace(/\{threadName}/g, threadName);

    // ==============================
    // GET PROFILE PICTURE
    // ==============================

    const firstMember = addedParticipants[0];

    const uid = String(firstMember.userFbId);

    const avatar = await getMemberAvatar(uid);

    // ==============================
    // ALWAYS CREATE WELCOME IMAGE
    // ==============================

    let attachment = null;

    try {

      const imageBuffer = await createWelcomeImage({
        name: nameArray.join(", "),
        group: threadName,
        members: participantIDs.length,
        avatar: avatar
      });

      const imagePath = path.join(
        joinPath,
        `welcome_${threadID}.png`
      );

      fs.writeFileSync(imagePath, imageBuffer);

      attachment = fs.createReadStream(imagePath);

      console.log("Welcome Image Created Successfully!");

    } catch (error) {
      console.log("Welcome Image Error:", error.message);
    }

    // ==============================
    // GIF FALLBACK
    // ==============================

    if (!attachment) {

      const groupGif = path.join(
        joinPath,
        `${threadID}.gif`
      );

      if (fs.existsSync(groupGif)) {

        attachment = fs.createReadStream(groupGif);

      } else if (fs.existsSync(randomPath)) {

        const randomFiles = fs.readdirSync(randomPath).filter(file =>
          /\.(gif|png|jpe?g|mp4)$/i.test(file)
        );

        if (randomFiles.length > 0) {

          const selected = randomFiles[
            Math.floor(Math.random() * randomFiles.length)
          ];

          attachment = fs.createReadStream(
            path.join(randomPath, selected)
          );
        }
      }
    }

    // ==============================
    // SEND WELCOME MESSAGE
    // ==============================

    const formPush = {
      body: msg,
      mentions
    };

    if (attachment) {
      formPush.attachment = attachment;
    }

    return api.sendMessage(formPush, threadID);

  } catch (error) {

    console.log("joinNoti Error:", error);

  }
};
