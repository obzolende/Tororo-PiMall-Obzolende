export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto p-6 animate-pulse">
      <div className="h-8 w-64 bg-gray-200 rounded mb-8"></div>

      <div className="bg-white rounded-xl shadow border overflow-hidden">
        <div className="p-6 space-y-4">
          <div className="h-5 w-48 bg-gray-200 rounded"></div>

          <div className="h-12 bg-gray-100 rounded"></div>
          <div className="h-12 bg-gray-100 rounded"></div>
          <div className="h-12 bg-gray-100 rounded"></div>
          <div className="h-12 bg-gray-100 rounded"></div>
          <div className="h-12 bg-gray-100 rounded"></div>

          <div className="flex justify-end gap-3 pt-4">
            <div className="h-10 w-28 bg-gray-200 rounded"></div>
            <div className="h-10 w-32 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    </div>
  );
}