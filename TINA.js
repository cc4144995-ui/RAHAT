
const moment = require("moment-timezone");
const {
    readdirSync,
    readFileSync,
    writeFileSync,
    existsSync,
    unlinkSync
} = require("fs-extra");

const { join, resolve } = require("path");
const { execSync } = require("child_process");
const logger = require("./utils/log.js");
const login = require("fca-priyansh");

const packageJSON = JSON.parse(readFileSync("./package.json", "utf8"));
const listPackage = packageJSON.dependencies || {};
const listbuiltinModules = require("module").builtinModules;

global.client = {
    commands: new Map(),
    events: new Map(),
    cooldowns: new Map(),
    eventRegistered: [],
    handleSchedule: [],
    handleReaction: [],
    handleReply: [],
    mainPath: process.cwd(),
    configPath: "",

    getTime: function (option) {
        switch (option) {
            case "seconds":
                return moment.tz("Asia/Dhaka").format("ss");
            case "minutes":
                return moment.tz("Asia/Dhaka").format("mm");
            case "hours":
                return moment.tz("Asia/Dhaka").format("HH");
            case "date":
                return moment.tz("Asia/Dhaka").format("DD");
            case "month":
                return moment.tz("Asia/Dhaka").format("MM");
            case "year":
                return moment.tz("Asia/Dhaka").format("YYYY");
            case "fullHour":
                return moment.tz("Asia/Dhaka").format("HH:mm:ss");
            case "fullYear":
                return moment.tz("Asia/Dhaka").format("DD/MM/YYYY");
            case "fullTime":
                return moment.tz("Asia/Dhaka").format("HH:mm:ss DD/MM/YYYY");
        }
    }
};

global.data = {
    threadInfo: new Map(),
    threadData: new Map(),
    userName: new Map(),
    userBanned: new Map(),
    threadBanned: new Map(),
    commandBanned: new Map(),
    threadAllowNSFW: [],
    allUserID: [],
    allCurrenciesID: [],
    allThreadID: []
};

global.utils = require("./utils");
global.nodemodule = {};
global.config = {};
global.configModule = {};
global.moduleData = [];
global.language = {};

//////////////////////////////////////////////////
// CONFIG LOADER
//////////////////////////////////////////////////

try {
    global.client.configPath = join(
        global.client.mainPath,
        "Nazrul.json"
    );

    let configValue;

    if (existsSync(global.client.configPath)) {
        delete require.cache[require.resolve(global.client.configPath)];
        configValue = require(global.client.configPath);
    } else {
        const tempPath = global.client.configPath + ".temp";

        if (!existsSync(tempPath)) {
            throw new Error("Nazrul.json not found!");
        }

        configValue = JSON.parse(readFileSync(tempPath, "utf8"));
    }

    Object.assign(global.config, configValue);

    global.config.commandDisabled ||= [];
    global.config.eventDisabled ||= [];

    logger.loader("Found file config: Nazrul.json");
    logger.loader("Config Loaded!");

} catch (error) {
    console.error("[CONFIG ERROR]", error);
    process.exit(1);
}

//////////////////////////////////////////////////
// DATABASE
//////////////////////////////////////////////////

const { Sequelize, sequelize } = require("./includes/database");

//////////////////////////////////////////////////
// LANGUAGE LOADER
//////////////////////////////////////////////////

try {
    const languageName = global.config.language || "en";

    const langPath = join(
        __dirname,
        "languages",
        languageName + ".lang"
    );

    if (!existsSync(langPath)) {
        throw new Error("Language file not found: " + langPath);
    }

    const langFile = readFileSync(langPath, "utf8").split(/\r?\n/);

    for (const item of langFile) {
        if (!item || item.startsWith("#")) continue;

        const separator = item.indexOf("=");

        if (separator === -1) continue;

        const itemKey = item.slice(0, separator).trim();
        const itemValue = item.slice(separator + 1);

        const dot = itemKey.indexOf(".");

        if (dot === -1) continue;

        const head = itemKey.slice(0, dot);
        const key = itemKey.slice(dot + 1);

        if (!global.language[head]) {
            global.language[head] = {};
        }

        global.language[head][key] = itemValue.replace(/\\n/gi, "\n");
    }

    logger.loader("Language Loaded: " + languageName);

} catch (error) {
    console.error("[LANGUAGE ERROR]", error);
    process.exit(1);
}

//////////////////////////////////////////////////
// GET TEXT
//////////////////////////////////////////////////

global.getText = function (...args) {
    const namespace = args[0];
    const key = args[1];

    if (!global.language[namespace]) {
        return `[Missing language: ${namespace}]`;
    }

    let text = global.language[namespace][key];

    if (typeof text === "undefined") {
        return `[Missing translation: ${namespace}.${key}]`;
    }

    for (let i = 2; i < args.length; i++) {
        const regEx = new RegExp(`%${i - 1}`, "g");
        text = text.replace(regEx, String(args[i]));
    }

    return text;
};

//////////////////////////////////////////////////
// APPSTATE LOADER
//////////////////////////////////////////////////

let appStateFile;
let appState;

try {
    appStateFile = resolve(
        join(
            global.client.mainPath,
            global.config.APPSTATEPATH || "Nazrulstate.json"
        )
    );

    if (!existsSync(appStateFile)) {
        throw new Error("AppState file not found!");
    }

    appState = JSON.parse(readFileSync(appStateFile, "utf8"));

    logger.loader(global.getText("nazrul", "foundPathAppstate"));

} catch (error) {
    console.error("[APPSTATE ERROR]", error);
    process.exit(1);
}

//////////////////////////////////////////////////
// DEPENDENCY LOADER
//////////////////////////////////////////////////

function loadDependency(dependencies, moduleName) {
    if (!dependencies || typeof dependencies !== "object") return;

    for (const dependency in dependencies) {
        const dependencyPath = join(
            __dirname,
            "nodemodules",
            "node_modules",
            dependency
        );

        try {
            if (global.nodemodule[dependency]) continue;

            if (
                Object.prototype.hasOwnProperty.call(listPackage, dependency) ||
                listbuiltinModules.includes(dependency)
            ) {
                global.nodemodule[dependency] = require(dependency);
            } else {
                global.nodemodule[dependency] = require(dependencyPath);
            }

        } catch (error) {
            logger.loader(
                global.getText(
                    "nazrul",
                    "notFoundPackage",
                    dependency,
                    moduleName
                ),
                "warn"
            );

            try {
                execSync(
                    "npm install --package-lock=false --save " +
                    dependency +
                    (
                        dependencies[dependency] &&
                        dependencies[dependency] !== "*" ?
                        "@" + dependencies[dependency] : ""
                    ),
                    {
                        stdio: "inherit",
                        env: process.env,
                        shell: true,
                        cwd: join(__dirname, "nodemodules")
                    }
                );

                if (
                    Object.prototype.hasOwnProperty.call(listPackage, dependency) ||
                    listbuiltinModules.includes(dependency)
                ) {
                    global.nodemodule[dependency] = require(dependency);
                } else {
                    global.nodemodule[dependency] = require(dependencyPath);
                }

            } catch (installError) {
                throw new Error(
                    global.getText(
                        "nazrul",
                        "cantInstallPackage",
                        dependency,
                        moduleName,
                        installError.message
                    )
                );
            }
        }
    }

    logger.loader(
        global.getText("nazrul", "loadedPackage", moduleName)
    );
}

//////////////////////////////////////////////////
// MODULE CONFIG LOADER
//////////////////////////////////////////////////

function loadModuleConfig(module) {
    if (!module.config.envConfig) return;

    const name = module.config.name;

    global.configModule[name] ||= {};
    global.config[name] ||= {};

    for (const key in module.config.envConfig) {
        if (typeof global.config[name][key] !== "undefined") {
            global.configModule[name][key] = global.config[name][key];
        } else {
            global.configModule[name][key] =
                module.config.envConfig[key] || "";

            global.config[name][key] =
                module.config.envConfig[key] || "";
        }
    }

    logger.loader(
        global.getText("nazrul", "loadedConfig", name)
    );
}

//////////////////////////////////////////////////
// COMMAND LOADER
//////////////////////////////////////////////////

function loadCommands(loginApiData, botModel) {
    const commandPath = join(
        global.client.mainPath,
        "TINA",
        "commands"
    );

    if (!existsSync(commandPath)) {
        logger.loader("TINA/commands folder not found!", "error");
        return;
    }

    const commands = readdirSync(commandPath)
        .filter(file =>
            file.endsWith(".js") &&
            !file.includes("example") &&
            !global.config.commandDisabled.includes(file)
        );

    for (const command of commands) {
        let module;

        try {
            module = require(join(commandPath, command));

            if (
                !module.config ||
                !module.run ||
                !module.config.commandCategory
            ) {
                throw new Error(
                    global.getText("nazrul", "errorFormat")
                );
            }

            if (global.client.commands.has(module.config.name || "")) {
                throw new Error(
                    global.getText("nazrul", "nameExist")
                );
            }

            if (
                !module.languages ||
                typeof module.languages !== "object" ||
                Object.keys(module.languages).length === 0
            ) {
                logger.loader(
                    global.getText(
                        "nazrul",
                        "notFoundLanguage",
                        module.config.name
                    ),
                    "warn"
                );
            }

            loadDependency(
                module.config.dependencies,
                module.config.name
            );

            loadModuleConfig(module);

            if (module.onLoad) {
                module.onLoad({
                    api: loginApiData,
                    models: botModel
                });
            }

            if (module.handleEvent) {
                global.client.eventRegistered.push(module.config.name);
            }

            global.client.commands.set(
                module.config.name,
                module
            );

            logger.loader(
                global.getText(
                    "nazrul",
                    "successLoadModule",
                    module.config.name
                )
            );

        } catch (error) {
            logger.loader(
                global.getText(
                    "nazrul",
                    "failLoadModule",
                    module?.config?.name || command,
                    error.message
                ),
                "error"
            );
            console.error("[COMMAND ERROR]", command, error);
        }
    }
}

//////////////////////////////////////////////////
// EVENT LOADER
//////////////////////////////////////////////////

function loadEvents(loginApiData, botModel) {
    const eventPath = join(
        global.client.mainPath,
        "TINA",
        "events"
    );

    if (!existsSync(eventPath)) {
        logger.loader("TINA/events folder not found!", "error");
        return;
    }

    const events = readdirSync(eventPath)
        .filter(file =>
            file.endsWith(".js") &&
            !global.config.eventDisabled.includes(file)
        );

    for (const ev of events) {
        let event;

        try {
            event = require(join(eventPath, ev));

            if (!event.config || !event.run) {
                throw new Error(
                    global.getText("nazrul", "errorFormat")
                );
            }

            if (global.client.events.has(event.config.name)) {
                throw new Error(
                    global.getText("nazrul", "nameExist")
                );
            }

            loadDependency(
                event.config.dependencies,
                event.config.name
            );

            loadModuleConfig(event);

            if (event.onLoad) {
                event.onLoad({
                    api: loginApiData,
                    models: botModel
                });
            }

            global.client.events.set(
                event.config.name,
                event
            );

            logger.loader(
                global.getText(
                    "nazrul",
                    "successLoadModule",
                    event.config.name
                )
            );

        } catch (error) {
            logger.loader(
                global.getText(
                    "nazrul",
                    "failLoadModule",
                    event?.config?.name || ev,
                    error.message
                ),
                "error"
            );
            console.error("[EVENT ERROR]", ev, error);
        }
    }
}

//////////////////////////////////////////////////
// LOGIN AND START BOT
//////////////////////////////////////////////////

function onBot({ models: botModel }) {
    const loginData = {
        appState: appState
    };

    login(loginData, async (loginError, loginApiData) => {
        if (loginError) {
            console.error("[LOGIN ERROR]", loginError);
            logger(
                JSON.stringify(loginError),
                "ERROR"
            );
            return;
        }

        try {
            loginApiData.setOptions(global.config.FCAOption);

            writeFileSync(
                appStateFile,
                JSON.stringify(
                    loginApiData.getAppState(),
                    null,
                    "\t"
                )
            );

            global.client.api = loginApiData;
            global.config.version = "1.2.14";
            global.client.timeStart = Date.now();

            loadCommands(loginApiData, botModel);
            loadEvents(loginApiData, botModel);

            logger.loader(
                global.getText(
                    "nazrul",
                    "finishLoadModule",
                    global.client.commands.size,
                    global.client.events.size
                )
            );

            logger.loader(
                "Startup Time: " +
                ((Date.now() - global.client.timeStart) / 1000).toFixed() +
                "s"
            );

            logger.loader(
                "===== [ " +
                (Date.now() - global.client.timeStart) +
                "ms ] ====="
            );

            writeFileSync(
                global.client.configPath,
                JSON.stringify(global.config, null, 4),
                "utf8"
            );

            const tempPath = global.client.configPath + ".temp";

            if (existsSync(tempPath)) {
                unlinkSync(tempPath);
            }

            //////////////////////////////////////////////////
            // LISTENER
            //////////////////////////////////////////////////

            const listenerData = {
                api: loginApiData,
                models: botModel
            };

            const listener = require("./includes/listen")(
                listenerData
            );

            function listenerCallback(error, message) {
                if (error) {
                    return logger(
                        global.getText(
                            "nazrul",
                            "handleListenError",
                            JSON.stringify(error)
                        ),
                        "error"
                    );
                }

                if (!message) return;

                if (
                    ["presence", "typ", "read_receipt"].includes(message.type)
                ) {
                    return;
                }

                if (global.config.DeveloperMode) {
                    console.log(message);
                }

                return listener(message);
            }

            global.handleListen =
                loginApiData.listenMqtt(listenerCallback);

            //////////////////////////////////////////////////
            // OPTIONAL GLOBAL BAN CHECK
            //////////////////////////////////////////////////

            if (typeof global.checkBan === "function") {
                try {
                    await global.checkBan(loginApiData);
                } catch (error) {
                    logger(
                        "Ban check error: " + error.message,
                        "warn"
                    );
                }
            }

            if (!global.checkBan) {
                logger(
                    global.getText(
                        "nazrul",
                        "warningSourceCode"
                    ),
                    "[ GLOBAL BAN ]"
                );
            }

        } catch (error) {
            console.error("[BOT STARTUP ERROR]", error);
            logger(
                "Bot Startup Error: " + error.stack,
                "ERROR"
            );
        }
    });
}

//////////////////////////////////////////////////
// DATABASE CONNECTION
//////////////////////////////////////////////////

(async () => {
    try {
        console.log("[DATABASE] Connecting...");

        await sequelize.authenticate();

        const authentication = {
            Sequelize: Sequelize,
            sequelize: sequelize
        };

        // IMPORTANT: Wait until all models are synchronized
        const models = await require(
            "./includes/database/model"
        )(authentication);

        console.log("[DATABASE] Connected successfully!");

        logger(
            global.getText(
                "nazrul",
                "successConnectDatabase"
            ),
            "[ DATABASE ]"
        );

        onBot({
            models: models
        });

    } catch (error) {
        console.error("[DATABASE ERROR]", error);

        logger(
            "Database Error: " + (error.stack || error.message),
            "[ DATABASE ]"
        );

        process.exitCode = 1;
    }
})();

//////////////////////////////////////////////////
// ERROR HANDLERS
//////////////////////////////////////////////////

process.on("unhandledRejection", (error) => {
    console.error("[UNHANDLED REJECTION]", error);

    logger(
        "Unhandled Rejection: " + error,
        "ERROR"
    );
});

process.on("uncaughtException", (error) => {
    console.error("[UNCAUGHT EXCEPTION]", error);

    logger(
        "Uncaught Exception: " + error.stack,
        "ERROR"
    );
});
