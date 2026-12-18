import "dotenv/config";
import app from "./app.js";
import checkEnv from "./config/env.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

checkEnv();

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
