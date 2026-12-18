const REQUIRED = ["MONGO_URI", "JWT_SECRET", "CLIENT_URL"];

// Stop at startup with a clear message instead of failing later.
const checkEnv = () => {
  const missing = REQUIRED.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`Missing values in server/.env: ${missing.join(", ")}`);
    process.exit(1);
  }
};

export default checkEnv;
