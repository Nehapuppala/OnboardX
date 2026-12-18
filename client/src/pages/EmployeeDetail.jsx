import { Link, useNavigate, useParams } from "react-router";
import { api } from "../api.js";
import EmployeeDetails from "../components/EmployeeDetails.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import HrDocuments from "../components/HrDocuments.jsx";
import HrTasks from "../components/HrTasks.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import useAction from "../hooks/useAction.js";
import useData from "../hooks/useData.js";

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, reload } = useData(`/employees/${id}`);
  const deletion = useAction();

  if (!data) {
    return error ? <ErrorMessage>{error}</ErrorMessage> : <p className="muted">Loading…</p>;
  }

  const { employee, tasks, documents, progress } = data;

  const handleDelete = () => {
    const question = `Delete ${employee.name}, including all their tasks and documents?`;
    if (!window.confirm(question)) return;
    deletion.run(async () => {
      await api.delete(`/employees/${id}`);
      navigate("/employees");
    });
  };

  return (
    <>
      <p>
        <Link to="/employees">Back to employees</Link>
      </p>
      <div className="heading">
        <h1>{employee.name}</h1>
        <button className="button danger" disabled={deletion.busy} onClick={handleDelete}>
          Delete employee
        </button>
      </div>
      <ErrorMessage>{error || deletion.error}</ErrorMessage>
      <ProgressBar progress={progress} />
      <EmployeeDetails employee={employee} onChange={reload} />
      <HrTasks employeeId={id} tasks={tasks} onChange={reload} />
      <HrDocuments employeeId={id} documents={documents} onChange={reload} />
    </>
  );
}
