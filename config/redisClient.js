const redis = require("redis");

const client = redis.createClient({
    url: process.env.REDIS_URL
});

client.on("connect", () => {
    console.log("Connecting to Redis...");
});

client.on("ready", () => {
    console.log("Redis ready");
});

client.on("error", (err) => {
    console.error("Redis client error", err);
});

async function redisConnect() {
    try {
        await client.connect();
        console.log("Redis connected");
    } catch (err) {
        console.error("Connection Failed", err);
    }
}

module.exports = {
    client,
    redisConnect
};