// app/components/PreviewGrid.js
"use client";
export default function PreviewGrid({ panels, captions }) {
  return (
    <div className="mt-6 w-full max-w-3xl">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {panels.map((src, i) => (
          <div key={i} className="rounded-lg overflow-hidden border bg-white">
            <img src={src} alt={`panel-${i+1}`} className="w-full h-56 object-cover" />
            <div className="p-2 text-sm text-gray-800 border-t min-h-[3rem]">
              {captions?.[i] ?? ""}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
