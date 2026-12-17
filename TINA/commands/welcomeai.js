const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const DATA_FILE = path.join(DATA_DIR, "welcomeai.json");

function readData() {
    try {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        if (!fs.existsSync(DATA_FILE)) {
            fs.writeFileSync(DATA_FILE, "{}");
        }
        return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    } catch (err) {
        console.error("WelcomeAI Read Error:", err);
        return {};
    }
}

function saveData(data) {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

module.exports.config = {
    name: "welcomeai",
    version: "7.0.0",
    hasPermssion: 0,
    credits: "RAHAT KHAN",
    description: "Welcome AI Card On/Off/Test",
    commandCategory: "box chat",
    usages: "on/off/test",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const threadID = event.threadID;
    const action = String(args[0] || "").toLowerCase();

    if (!threadID) return;

    const data = readData();

    if (!data[threadID]) {
        data[threadID] = { enabled: false };
    }

    if (action === "on") {
        data[threadID].enabled = true;
        saveData(data);

        return api.sendMessage(
            "✅ RAHAT KHAN WelcomeAI চালু হয়েছে!\n\nনতুন সদস্য Join করলে Welcome Card পাঠানো হবে।",
            threadID
        );
    }

    if (action === "off") {
        data[threadID].enabled = false;
        saveData(data);

        return api.sendMessage(
            "⛔ WelcomeAI বন্ধ করা হয়েছে।",
            threadID
        );
    }

    if (action === "test") {
        try {
            const eventFile = path.join(
                __dirname,
                "..",
                "events",
                "welcomeai-event.js"
            );

            const welcomeEvent = require(eventFile);

            await welcomeEvent.sendWelcome(
                api,
                event,
                event.senderID,
                true
            );
        } catch (err) {
            console.error("WelcomeAI Test Error:", err);

            return api.sendMessage(
                "❌ WelcomeAI Test Error: " + err.message,
                threadID
            );
        }

        return;
    }

    return api.sendMessage(
        "🤖 RAHAT KHAN WELCOME AI\n\n" +
        ".welcomeai on\n" +
        ".welcomeai off\n" +
        ".welcomeai test",
        threadID
    );
};