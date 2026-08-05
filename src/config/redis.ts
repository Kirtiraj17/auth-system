import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL,
  RESP: 2,
});

redisClient.on("error", (err) => console.log("Redis Client Error", err));
redisClient.on("connect", () => console.log("Redis Client Connected"));

redisClient.connect();

export default redisClient;
