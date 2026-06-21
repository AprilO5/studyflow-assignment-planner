export default function StatusPill({ status }) {
  return <span className={`status-pill ${status.toLowerCase().replaceAll(" ", "-")}`}>{status}</span>;
}

