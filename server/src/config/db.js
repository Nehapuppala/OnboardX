import dns from "node:dns";
import mongoose from "mongoose";

const connectDB = async (options) => {
  try {
    // mongodb+srv:// URLs need a DNS lookup. On some Windows machines Node picks
    // a DNS server that does not answer, so DNS_SERVERS can override it.
    if (process.env.DNS_SERVERS) {
      dns.setServers(process.env.DNS_SERVERS.split(",").map((server) => server.trim()));
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, options);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
