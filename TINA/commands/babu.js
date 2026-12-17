
module.exports.config = {
    name: "babu",
    version: "3.1.0",
    credits: "RAHAT KHAN",
    description: "Hindi Funny Babu Auto Reply with Mention",
    hasPermission: 0,
    commandCategory: "FUN",
    usages: "No Prefix",
    cooldowns: 2,
    usePrefix: false
};

const replies = [
    "Arey babu! Itna yaad mat karo, dil pighal jayega 😂❤️",
    "Babu bola? Kya chahiye ab tumko? 😂",
    "Oye hoye! Babu ke naam pe attendance lag gayi 🤣",
    "Babu bolne se koi special nahi ban jata! 😎",
    "Kya hua babu? Bijli ka bill bharna hai kya? 😂",
    "Babu ji zara tameez se, hum VIP hain 😏",
    "Haan bolo, tumhare liye kya hukum hai? 😂",
    "Babu keh diya, ab party bhi do! 🤣",
    "Itna babu babu mat karo, sharam aati hai 😂",
    "Babu online hai, apni problem batao 😎",
    "Kisne bulaya mere naam ko? 😂",
    "Babu hun, koi sasta internet nahi! 🤣",
    "Aaj phir kisi ko babu ki yaad aa gayi ❤️",
    "Babu ko disturb karne ka charge lagega 😂",
    "Arey wah! Babu ka fan aa gaya 🤣",
    "Naam babu hai, kaam tabahi hai 😈",
    "Babu se panga mat lena, warna block ho jaoge 😂",
    "Kya babu? Chai pilaoge ya sirf bulaoge? ☕🤣",
    "Babu ki entry ho chuki hai, sab line mein aao 😎",
    "Itna pyaar mat dikhao, nazar lag jayegi 😂",
    "Babu ko bula ke khud gayab? Wah re duniya 🤣",
    "Aaj ka babu award tumko milta hai 🏆😂",
    "Babu busy hai, baad mein aana 🤣",
    "Kya baat hai! Aaj babu ki demand badh gayi 😂",
    "Babu ka naam sunte hi sab active ho gaye 😜",
    "Arey pagle, babu yahin hai 😂",
    "Babu ko yaad kiya? Dil se shukriya ❤️",
    "Babu koi joke nahi, poora comedy show hai 🤣",
    "Itni awaaz mat lagao, sunai de raha hai 😂",
    "Babu ki taraf se sabko namaste 🙏",
    "Oye! Babu ko bula kar bhaag mat jana 😂",
    "Babu ka attitude dekha hai kabhi? 😎",
    "Kya chahiye babu se? Free mein kuch nahi milega 🤣",
    "Babu ka mood aaj full comedy hai 😂",
    "Arey bhai, babu ko chain se rehne do 🤣",
    "Babu aa gaya, ab group mein hungama hoga 😈",
    "Ek babu sau pareshani 😂",
    "Babu ko izzat se bulao 😎",
    "Kis baat ka babu? Pehle reason batao 🤣",
    "Babu ki yaad mein group pagal ho gaya 😂",
    "Dil se bula rahe ho ya time pass kar rahe ho? 😜",
    "Babu ka reply mil gaya, ab khush raho 😂",
    "Babu ka network full signal mein hai 📶🤣",
    "Aaj babu ka din hai, sab mithai khilao 😂",
    "Babu ko dekh kar smile karna mana nahi hai 😁",
    "Arey wah, babu ka naam trending mein hai 🤣",
    "Babu ki entry aur sabki bolti band 😎",
    "Itna bhi mat bulao, battery khatam ho jayegi 😂",
    "Babu ko respect do, warna comedy milegi 🤣",
    "Babu present sir! Attendance laga do 😂",
    "Babu ka style alag hai, samjhe kya? 😎",
    "Abey babu ko bula ke kya plan hai? 😂",
    "Babu se milna hai toh appointment lo 🤣",
    "Chalo bhai, babu ki taraf se ek smile free 😁",
    "Kis khushi mein babu yaad aa gaya? 🤣",
    "Babu ko yaad karne walon ki line lagi hai 😂",
    "Pehle batao chai piyoge ya samosa? 🤣",
    "Babu koi ATM nahi hai jo baar baar bula rahe ho 😂",
    "Aaj toh babu ki lottery lag gayi 😎",
    "Babu ko bula kar kya secret meeting karni hai? 😂",
    "Itna mat hasao, pet dukhne laga 🤣",
    "Babu ka dimaag mat khao, already busy hai 😂",
    "Aaj ka sabse bada joker mil gaya 🤡🤣",
    "Babu ki popularity din ba din badh rahi hai 😎",
    "Arey hero! Babu ko kyun yaad kar rahe ho? 😂",
    "Babu ka reply chahiye toh pehle attendance lagao 🤣",
    "Kya babu? Free WiFi chahiye kya? 📶😂",
    "Babu ka mood kharab mat karo 😂",
    "Oye chup! Babu ka interview chal raha hai 🤣",
    "Babu ko bula kar khud silent mode? Wah 😂",
    "Babu ki duniya mein aapka swagat hai 😎",
    "Kya scene hai boss? Babu hazir hai 😂",
    "Babu ko dekh kar jalne wale jalte raho 🤣",
    "Aaj babu full form mein hai 🔥",
    "Arey bhai! Babu ko bhi jeene do 😂",
    "Babu ko miss kar rahe ho kya? 🤣",
    "Kya hua? Recharge khatam ho gaya? 😂",
    "Babu ki taraf se ek joke free 🤣",
    "Itna babu babu karoge toh famous ho jaoge 😂",
    "Babu ka naam sunte hi network fast ho gaya 📶",
    "Aaj group mein comedy ka mela laga hai 🤣",
    "Babu ko bula kar attendance mat lo 😂",
    "Arre wah! Kya zabardast entry hai 😎",
    "Babu ko disturb karne ka time 24 ghante hai 😂",
    "Koi mujhe bhi batao yahan chal kya raha hai? 🤣",
    "Babu ka attitude satellite se bhi upar hai 🚀",
    "Babu ke bina group adhoora hai 😂",
    "Babu ko bula liya, ab jalebi khilao 🤣",
    "Aaj ka din babu ke naam 😂",
    "Babu ki battery low hai, charger bhejo 🔋🤣",
    "Aaj babu ka fan club active hai 😂",
    "Babu ko bula kar khud hero ban gaye? 🤣",
    "Oye! Itni jaldi kya hai? Babu aa raha hai 😂",
    "Babu ka swag dekh kar duniya hairan 😎",
    "Aapka babu abhi comedy karne mein busy hai 🤣",
    "Babu se milne ke liye token lena padega 😂",
    "Babu ka naam lete hi sabko hasi aa gayi 🤣",
    "Arey wah! Babu ke deewane aa gaye 😂",
    "Babu ka reply free hai, lekin hasi compulsory 🤣",
    "Babu ki taraf se sabko good morning 😂",
    "Babu ko bula kar khud so gaye kya? 😴",
    "Babu ka style copy karna mana hai 😎",
    "Dil mein koi notification aaya kya? 😂",
    "Babu ka comedy department open hai 🤣",
    "Chalo ab sab milkar babu babu bolo 😂",
    "Babu ki entry se group ka temperature badh gaya 🔥",
    "Aap bulao aur babu reply na de, aisa ho sakta hai kya? 🤣",
    "Babu ka naam hai, par harkatein cartoon wali 😂",
    "Babu ko yaad karne ka shukriya, agli baar mithai lana 🤣",
    "Babu ki jai ho! 😂",
    "Oye hoye! Kya baat hai mere sher? 🤣",
    "Babu ko dekh kar tension bhi comedy ban jati hai 😂",
    "Aaj babu ka mood mast hai 😎",
    "Babu ko bulaane ka style toh dekho 🤣",
    "Kya baat hai, group mein babu ka mela lag gaya 😂",
    "Babu ko free mein mat bulao, fees lagegi 🤣",
    "Arey wah! Aaj toh sabko babu chahiye 😂"
];

module.exports.handleEvent = async function ({ api, event }) {
    try {
        const body = event.body || "";

        if (!event.senderID || event.senderID === api.getCurrentUserID())
            return;

        // Only trigger for the word babu
        if (!/(^|[^a-z])babu(?=$|[^a-z])/i.test(body))
            return;

        let name = event.senderName || "Babu";

        // Get sender's actual Facebook name
        try {
            const info = await api.getUserInfo(event.senderID);
            name = info?.[event.senderID]?.name || info?.name || name;
        } catch (e) {}

        const reply = replies[
            Math.floor(Math.random() * replies.length)
        ];

        // Real Facebook mention
        const mentionTag = `『${name}』`;

        return api.sendMessage({
            body: `🤖 Dear, ${mentionTag}\n\n💗 ${reply}`,
            mentions: [
                {
                    tag: mentionTag,
                    id: event.senderID
                }
            ]
        }, event.threadID, event.messageID);

    } catch (err) {
        console.log("Babu Auto Reply Error:", err);
    }
};

module.exports.run = async function ({ api, event }) {
    return api.sendMessage(
        "Babu Funny Auto Reply Active Hai 😂❤️",
        event.threadID,
        event.messageID
    );
};
