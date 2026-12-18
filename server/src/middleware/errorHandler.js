// Runs when no route matched the request.
export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Turns known library errors into a status and a message people can act on.
const describeError = (err) => {
  if (err.code === 11000) return [409, "Email already in use"];
  if (err.code === "LIMIT_FILE_SIZE") return [400, "The file must be 5 MB or smaller"];
  if (err.name === "MulterError") return [400, "Send one file in the 'file' field"];
  if (err.type === "entity.parse.failed") return [400, "Request body is not valid JSON"];
  if (err.name === "CastError") return [400, `Invalid value for ${err.path}`];
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) =>
      e.name === "CastError" ? `Invalid value for ${e.path}` : e.message
    );
    return [400, messages.join(". ")];
  }
  return [err.status || 500, err.message];
};

// Express treats a function with four parameters as an error handler,
// so `next` must stay in the signature.
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const [status, message] = describeError(err);

  // Unexpected errors are logged here, but their details are not sent to the client.
  if (status >= 500) {
    console.error(err);
    return res.status(status).json({ message: "Something went wrong on the server" });
  }
  res.status(status).json({ message });
};
