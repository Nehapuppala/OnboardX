// Runs when no route matched the request.
export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Express treats a function with four parameters as an error handler,
// so `next` must stay in the signature.
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const status = err.status || 500;

  // Unexpected errors are logged here, but their details are not sent to the client.
  if (status >= 500) {
    console.error(err);
    return res.status(status).json({ message: "Something went wrong on the server" });
  }

  const message =
    err.type === "entity.parse.failed" ? "Request body is not valid JSON" : err.message;
  res.status(status).json({ message });
};
