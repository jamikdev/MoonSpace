export default function AlertBar({ message }) {
  if (!message) return null;
  return (
    <div className="mx-4 mt-3 bg-orange/10 border border-orange/30 rounded-xl px-4 py-3 text-orange text-sm font-medium">
      {message}
    </div>
  );
}
