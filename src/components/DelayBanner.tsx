export default function DelayBanner({
  originalEtd,
  newEtd,
}: {
  originalEtd: string;
  newEtd: string;
}) {
  return (
    <div className="flex items-start gap-3 bg-orange-50 border border-orange-300 rounded-xl px-5 py-4 mb-6">
      <span className="text-orange-500 text-xl mt-0.5">⚠️</span>
      <div>
        <p className="font-semibold text-orange-800">Shipping Delay Notice</p>
        <p className="text-sm text-orange-700 mt-1">
          Your estimated ship date has been updated.{" "}
          <span className="line-through text-orange-400">{originalEtd}</span>{" "}
          →{" "}
          <strong className="text-orange-900">{newEtd}</strong>
        </p>
      </div>
    </div>
  );
}
