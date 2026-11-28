export default function Notice({ children, type = "info" }) {
  return <div className={`notice notice-${type}`} role="status">{children}</div>;
}
