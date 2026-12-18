import mongoose from "mongoose";

// A document moves from requested to submitted, then to approved or rejected.
// A rejected document goes back to submitted when the employee uploads again.
const documentSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: {
      type: String,
      required: [true, "Document title is required"],
      trim: true,
      maxlength: 200,
    },
    status: {
      type: String,
      enum: ["requested", "submitted", "approved", "rejected"],
      default: "requested",
    },
    // Name of the file in the uploads folder. Clients do not need to see it.
    fileName: { type: String, default: null, select: false },
    submittedAt: { type: Date, default: null },
    reviewNote: { type: String, trim: true, default: "", maxlength: 500 },
  },
  { timestamps: true }
);

export default mongoose.model("Document", documentSchema);
