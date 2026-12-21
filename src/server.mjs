import "dotenv/config";
import mongoose from "mongoose";

const port = Number(process.env.PORT || 3000);

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const { default: app } = await import("./app.mjs");
  const server = app.listen(port, () => {
    console.log(`Travel Vault listening on port ${port}`);
  });

  server.on("error", (error) => {
    console.error("Could not start the server:", error);
    process.exitCode = 1;
  });
} catch (error) {
  console.error("Could not start Travel Vault:", error);
  process.exitCode = 1;
}
