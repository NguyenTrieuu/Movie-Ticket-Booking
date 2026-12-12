export default function Message({ error, success }) {
  if (error) return <div className="msg error">{error}</div>;
  if (success) return <div className="msg success">{success}</div>;
  return null;
}
