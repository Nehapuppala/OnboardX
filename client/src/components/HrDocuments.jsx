import { useState } from "react";
import { api, downloadDocument } from "../api.js";
import useAction from "../hooks/useAction.js";
import ErrorMessage from "./ErrorMessage.jsx";
import Field from "./Field.jsx";
import StatusBadge from "./StatusBadge.jsx";

// HR's view of an employee's documents.
export default function HrDocuments({ employeeId, documents, onChange }) {
  const { busy, error, run } = useAction();
  const [rejectingId, setRejectingId] = useState(null);

  // Runs a change, then loads the employee again to show the result.
  const change = (action) =>
    run(async () => {
      await action();
      await onChange();
    });

  const handleRequest = async (event) => {
    event.preventDefault();
    const form = event.target;
    const title = new FormData(form).get("title");
    if (await change(() => api.post(`/employees/${employeeId}/documents`, { title }))) form.reset();
  };

  const handleReject = async (event, id) => {
    event.preventDefault();
    const note = new FormData(event.target).get("note");
    const body = { status: "rejected", note };
    if (await change(() => api.patch(`/documents/${id}/review`, body))) setRejectingId(null);
  };

  const handleDelete = (document) => {
    if (!window.confirm(`Delete "${document.title}" and its file?`)) return;
    change(() => api.delete(`/documents/${document._id}`));
  };

  return (
    <section className="card">
      <h2>Documents</h2>
      {documents.length === 0 && <p className="muted">No documents requested yet.</p>}
      <ul className="items">
        {documents.map((document) => {
          const { _id: id, title, status, reviewNote } = document;
          return (
            <li key={id}>
              <span className="item-text">
                <span>{title}</span>
                {reviewNote && <small className="muted">Reason: {reviewNote}</small>}
              </span>
              <StatusBadge status={status} />
              <span className="actions">
                {status !== "requested" && (
                  <button
                    className="button quiet"
                    aria-label={`Download ${title}`}
                    disabled={busy}
                    onClick={() => run(() => downloadDocument(document))}
                  >
                    Download
                  </button>
                )}
                {status === "submitted" && (
                  <>
                    <button
                      className="button"
                      aria-label={`Approve ${title}`}
                      disabled={busy}
                      onClick={() =>
                        change(() => api.patch(`/documents/${id}/review`, { status: "approved" }))
                      }
                    >
                      Approve
                    </button>
                    <button
                      className="button secondary"
                      aria-label={`Reject ${title}`}
                      disabled={busy}
                      onClick={() => setRejectingId(id)}
                    >
                      Reject
                    </button>
                  </>
                )}
                <button
                  className="button quiet"
                  aria-label={`Delete ${title}`}
                  disabled={busy}
                  onClick={() => handleDelete(document)}
                >
                  Delete
                </button>
              </span>
              {rejectingId === id && status === "submitted" && (
                <form className="inline-form" onSubmit={(event) => handleReject(event, id)}>
                  <Field
                    label="Reason for rejecting"
                    name="note"
                    maxLength={500}
                    autoFocus
                    required
                  />
                  <button className="button" disabled={busy}>
                    Reject document
                  </button>
                  <button
                    type="button"
                    className="button quiet"
                    onClick={() => setRejectingId(null)}
                  >
                    Cancel
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
      <form className="inline-form" onSubmit={handleRequest}>
        <Field label="Request a document" name="title" maxLength={200} required />
        <button className="button secondary" disabled={busy}>
          Request document
        </button>
      </form>
      <ErrorMessage>{error}</ErrorMessage>
    </section>
  );
}
