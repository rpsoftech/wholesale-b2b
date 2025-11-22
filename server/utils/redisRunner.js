import { exec } from "child_process";

let redisProcess = null;

export const runRedis = () => {
  return new Promise((resolve, reject) => {
    if (redisProcess) {
      console.log("Redis is already running.");
      return resolve();
    }

    const redisCommand = `"C:\\Program Files\\Redis\\redis-server.exe"`;
    console.log("Starting Redis...");

    redisProcess = exec(redisCommand, (error) => {
      if (error) {
        console.error("Failed to start Redis:", error.message);
        redisProcess = null;
        return reject(error);
      }
    });

    redisProcess.stdout?.on("data", (data) => {
      const message = data.toString().toLowerCase();
      if (message.includes("ready to accept connections")) {
        console.log("Redis is ready!");
        resolve();
      }
    });

    redisProcess.stderr?.on("data", (data) => {
      console.error("Redis Error:", data.toString());
    });

    redisProcess.on("exit", (code) => {
      console.log(`Redis process exited with code ${code}`);
      redisProcess = null;
    });

    setTimeout(() => {
      reject(new Error("Redis startup timed out."));
    }, 10000);
  });
};