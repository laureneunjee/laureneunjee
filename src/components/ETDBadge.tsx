export default function ETDBadge({ date }: { date: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700 border border-gray-200">
      📅 Estimated Ship Date: <strong>{date}</strong>
    </span>
  );
}
