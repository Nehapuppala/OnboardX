import { api, downloadDocument } from "../api.js";
import ErrorMessage from "../components/ErrorMessage.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import TaskInfo from "../components/TaskInfo.jsx";
import useAction from "../hooks/useAction.js";
import useData from "../hooks/useData.js";

const MAX_SIZE = 5 * 1024 * 1024;

export default function MyOnboarding() {
  const { data, error, reload } = useData("/onboarding");
  const action = useAction();

  if (!data) {
    return error ? <ErrorMessage>{error}</ErrorMessage> : <p className="muted">Loading…</p>;
  }

  const { employee, tasks, documents, progress } = data;

  const handleToggle = (task) =>
    action.run(async () => {
      await api.patch(`/tasks/${task._id}`, { completed: !task.completed });
      await reload();
    });

  const handleUpload = (event, document) => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    action.run(async () => {
      try {
        if (file.size > MAX_SIZE) throw new Error("The file must be 5 MB or smaller");
        const body = new FormData();
        body.append("file", file);
        await api.post(`/documents/${document._id}/file`, body);
        await reload();
      } finally {
        input.value = ""; // lets the same file be chosen again after an error
      }
    });
  };

  return (
    <>
      <h1>Welcome, {employee.name}</h1>
      <ProgressBar progress={progress} />
      <ErrorMessage>{error || action.error}</ErrorMessage>

      <section className="card">
        <h2>Your tasks</h2>
        {tasks.length === 0 && <p className="muted">HR has not added any tasks yet.</p>}
        <ul className="items">
          {tasks.map((task) => (
            <li key={task._id}>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={task.completed}
                  disabled={action.busy}
                  onChange={() => handleToggle(task)}
                />
                <TaskInfo task={task} />
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Your documents</h2>
        <p className="muted">Upload a PDF, PNG or JPG, up to 5 MB each.</p>
        {documents.length === 0 && <p className="muted">HR has not requested any documents yet.</p>}
        <ul className="items">
          {documents.map((document) => (
            <li key={document._id}>
              <span className="item-text">
                <span>{document.title}</span>
                {document.reviewNote && (
                  <small className="overdue">HR asked for a new file: {document.reviewNote}</small>
                )}
              </span>
              <StatusBadge status={document.status} />
              <span className="actions">
                {document.status !== "requested" && (
                  <button
                    className="button quiet"
                    aria-label={`Download ${document.title}`}
                    disabled={action.busy}
                    onClick={() => action.run(() => downloadDocument(document))}
                  >
                    Download
                  </button>
                )}
                {document.status !== "approved" && (
                  <label className="button secondary">
                    {document.status === "requested" ? "Upload file" : "Replace file"}
                    <input
                      type="file"
                      className="visually-hidden"
                      aria-label={`Upload ${document.title}`}
                      accept=".pdf,.png,.jpg,.jpeg"
                      disabled={action.busy}
                      onChange={(event) => handleUpload(event, document)}
                    />
                  </label>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
