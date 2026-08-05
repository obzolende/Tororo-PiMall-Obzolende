export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto p-6 animate-pulse">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <div className="h-8 w-64 bg-gray-200 rounded mb-3"></div>
          <div className="h-4 w-96 bg-gray-200 rounded"></div>
        </div>

        <div className="h-12 w-44 bg-gray-300 rounded-lg"></div>
      </div>

      {/* Table */}
      <div className="overflow-hidden border rounded-xl bg-white shadow-sm">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4">
                <div className="h-4 w-20 bg-gray-300 rounded"></div>
              </th>
              <th className="p-4">
                <div className="h-4 w-16 bg-gray-300 rounded"></div>
              </th>
              <th className="p-4">
                <div className="h-4 w-16 bg-gray-300 rounded"></div>
              </th>
              <th className="p-4">
                <div className="h-4 w-20 bg-gray-300 rounded"></div>
              </th>
              <th className="p-4">
                <div className="h-4 w-20 bg-gray-300 rounded"></div>
              </th>
              <th className="p-4">
                <div className="h-4 w-16 bg-gray-300 rounded"></div>
              </th>
              <th className="p-4">
                <div className="h-4 w-20 bg-gray-300 rounded"></div>
              </th>
              <th className="p-4">
                <div className="h-4 w-20 bg-gray-300 rounded"></div>
              </th>
            </tr>
          </thead>

          <tbody>
            {[1, 2, 3, 4, 5].map((row) => (
              <tr key={row} className="border-t">
                <td className="p-4">
                  <div className="h-5 w-40 bg-gray-200 rounded"></div>
                </td>
                <td className="p-4">
                  <div className="h-5 w-24 bg-gray-200 rounded"></div>
                </td>
                <td className="p-4">
                  <div className="h-5 w-20 bg-gray-200 rounded"></div>
                </td>
                <td className="p-4">
                  <div className="h-5 w-20 bg-gray-200 rounded"></div>
                </td>
                <td className="p-4">
                  <div className="h-5 w-16 bg-gray-200 rounded"></div>
                </td>
                <td className="p-4">
                  <div className="h-6 w-20 bg-gray-300 rounded-full"></div>
                </td>
                <td className="p-4">
                  <div className="h-5 w-10 bg-gray-200 rounded"></div>
                </td>
                <td className="p-4">
                  <div className="flex gap-2 justify-center">
                    <div className="h-9 w-20 bg-gray-300 rounded"></div>
                    <div className="h-9 w-20 bg-gray-300 rounded"></div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}