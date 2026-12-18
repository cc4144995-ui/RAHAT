
module.exports = async function (input) {
    const force = false;

    const Users = require("./models/users")(input);
    const Threads = require("./models/threads")(input);
    const Currencies = require("./models/currencies")(input);

    await Promise.all([
        Users.sync({ force }),
        Threads.sync({ force }),
        Currencies.sync({ force })
    ]);

    return {
        model: {
            Users,
            Threads,
            Currencies
        },
        use: function (modelName) {
            return this.model[modelName];
        }
    };
};
