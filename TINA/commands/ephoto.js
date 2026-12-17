
const fs = require("fs");
const path = require("path");
const axios = require("axios");

// File API Fix for Node.js 19
try {
    const buffer = require("buffer");

    if (typeof globalThis.Blob === "undefined") {
        globalThis.Blob = buffer.Blob;
    }

    if (typeof globalThis.File === "undefined") {
        if (buffer.File) {
            globalThis.File = buffer.File;
        } else {
            const BlobClass = globalThis.Blob;

            globalThis.File = class File extends BlobClass {
                constructor(bits, name, options = {}) {
                    super(bits, options);
                    this.name = String(name);
                    this.lastModified = options.lastModified || Date.now();
                }
            };
        }
    }
} catch (error) {
    console.error("File API Error:", error);
}

module.exports.config = {
    name: "ephoto",
    version: "2.0.0",
    hasPermission: 0,
    permission: 0,
    credits: "RAHAT KHAN",
    description: "Generate Ephoto360 Images",
    commandCategory: "textmaker",
    usages: "ephoto <templateID> <text>",
    cooldowns: 5,
    usePrefix: true
};

module.exports.run = async function ({ api, event, args }) {

    const threadID = event.threadID;
    const messageID = event.messageID;

    let imagePath = null;

    try {
        args = args || [];

        if (args.length < 2) {
            return api.sendMessage(
                "⚠️ Template ID এবং নাম লিখুন!\n\nExample: .ephoto 1 RAHAT",
                threadID,
                null,
                messageID
            );
        }

        const templateKey = String(args[0]).trim().toLowerCase();
        const name = args.slice(1).join(" ").trim();

        // Template File
        const templatesPath = path.join(
            __dirname,
            "Nazrul",
            "nazrulephoto.json"
        );

        if (!fs.existsSync(templatesPath)) {
            return api.sendMessage(
                "❌ Nazrul/nazrulephoto.json পাওয়া যায়নি!",
                threadID,
                null,
                messageID
            );
        }

        let templates;

        try {
            templates = JSON.parse(
                fs.readFileSync(templatesPath, "utf8")
            );
        } catch (error) {
            return api.sendMessage(
                "❌ Template JSON File Error!",
                threadID,
                null,
                messageID
            );
        }

        const templateUrl = templates[templateKey];

        if (!templateUrl) {
            return api.sendMessage(
                `❌ ভুল Template ID!\n\nAvailable IDs:\n${Object.keys(templates).join(", ")}`,
                threadID,
                null,
                messageID
            );
        }

        // Cache Folder
        const cacheDir = path.join(__dirname, "cache");

        if (!fs.existsSync(cacheDir)) {
            fs.mkdirSync(cacheDir, { recursive: true });
        }

        imagePath = path.join(
            cacheDir,
            `ephoto_${Date.now()}_${process.pid}.png`
        );

        // Waiting Message
        api.sendMessage(
            "⏳ তোমার Ephoto তৈরি হচ্ছে, একটু অপেক্ষা করো... ❤️",
            threadID,
            null,
            messageID
        );

        // Load Photo360
        const Photo360Module = require("abir-photo360-apis");
        const Photo360 = Photo360Module.default || Photo360Module;

        const photo360 = new Photo360(templateUrl);

        photo360.setName(name);

        const result = await photo360.execute();

        if (!result || !result.imageUrl) {
            throw new Error("Image URL পাওয়া যায়নি!");
        }

        // Download Image
        const response = await axios.get(result.imageUrl, {
            responseType: "arraybuffer",
            timeout: 60000,
            maxContentLength: 20 * 1024 * 1024
        });

        if (!response.data || !response.data.length) {
            throw new Error("Image Download Failed!");
        }

        fs.writeFileSync(imagePath, response.data);

        console.log("[EPHOTO] Image Downloaded:", imagePath);

        // Image Sending
        const attachment = fs.createReadStream(imagePath);

        api.sendMessage(
            {
                body:
                    `✅ 𝐄𝐏𝐇𝐎𝐓𝐎 𝐆𝐄𝐍𝐄𝐑𝐀𝐓𝐄𝐃!\n\n` +
                    `👤 𝐍𝐚𝐦𝐞: ${name}\n` +
                    `🔢 𝐓𝐞𝐦𝐩𝐥𝐚𝐭𝐞: ${templateKey}\n` +
                    `👑 𝐂𝐫𝐞𝐚𝐭𝐨𝐫: RAHAT KHAN 🌹`,
                attachment: attachment
            },
            threadID,
            (err, info) => {

                if (err) {
                    console.error("[EPHOTO SEND ERROR]", err);

                    return api.sendMessage(
                        "❌ Image পাঠানো যায়নি!\nকারণ: " + err.message,
                        threadID,
                        null,
                        messageID
                    );
                }

                console.log(
                    "[EPHOTO] Image Message Sent Successfully:",
                    info
                );

                // Cleanup after sending
                setTimeout(() => {
                    try {
                        if (fs.existsSync(imagePath)) {
                            fs.unlinkSync(imagePath);
                        }
                    } catch (e) {
                        console.error("Cleanup Error:", e.message);
                    }
                }, 15000);
            },
            messageID
        );

    } catch (error) {

        console.error("[EPHOTO GENERATE ERROR]", error);

        if (imagePath) {
            try {
                if (fs.existsSync(imagePath)) {
                    fs.unlinkSync(imagePath);
                }
            } catch (e) {}
        }

        return api.sendMessage(
            "❌ Ephoto তৈরি করা যায়নি!\n\nকারণ: " +
            (error.message || String(error)),
            threadID,
            null,
            messageID
        );
    }
};
