const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "onboardx_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// AuthContext sets this so it can log the user out when a token stops working.
let onLoginExpired = () => {};
export const setLoginExpiredHandler = (handler) => {
  onLoginExpired = handler;
};

const request = async (method, path, body) => {
  const token = getToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  // The browser sets the content type itself for file uploads.
  const isFile = body instanceof FormData;
  if (body && !isFile) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body && !isFile ? JSON.stringify(body) : body,
    });
  } catch {
    throw new Error("Could not reach the server. Check that it is running and try again.");
  }

  if (!response.ok) {
    if (response.status === 401 && token) onLoginExpired();
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Something went wrong. Please try again.");
  }
  return response;
};

const requestJson = async (...args) => (await request(...args)).json();

export const api = {
  get: (path) => requestJson("GET", path),
  post: (path, body) => requestJson("POST", path, body),
  put: (path, body) => requestJson("PUT", path, body),
  patch: (path, body) => requestJson("PATCH", path, body),
  delete: (path) => requestJson("DELETE", path),
};

// A normal link cannot send the token, so fetch the file and then save it.
export const downloadDocument = async (document_) => {
  const blob = await (await request("GET", `/documents/${document_._id}/file`)).blob();
  const extension = { "application/pdf": ".pdf", "image/png": ".png", "image/jpeg": ".jpg" };
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = document_.title + (extension[blob.type] ?? "");
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
