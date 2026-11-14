import "dotenv/config";
import app from "./app.js";
import { connectToDatabase } from "./config/database.js";

const port = Number(process.env.PORT ?? 5001);

try {
  await connectToDatabase();
  app.listen(port, () => {
    console.info(`Backend listening on port ${port}`);
  });
} catch (error) {
  console.error("Failed to start backend:", error);
  process.exitCode = 1;
}
