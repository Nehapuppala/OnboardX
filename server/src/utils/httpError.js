// Throw this in a controller to send a chosen status and message to the client.
const httpError = (status, message) => Object.assign(new Error(message), { status });

export default httpError;
