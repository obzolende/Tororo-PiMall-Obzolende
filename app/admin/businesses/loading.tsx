export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-64 bg-gray-200 rounded"></div>

        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-4">
                  <div className="h-4 bg-gray-200 rounded"></div>
                </th>
                <th className="p-4">
                  <div className="h-4 bg-gray-200 rounded"></div>
                </th>
                <th className="p-4">
                  <div className="h-4 bg-gray-200 rounded"></div>
                </th>
                <th className="p-4">
                  <div className="h-4 bg-gray-200 rounded"></div>
                </th>
                <th className="p-4">
                  <div className="h-4 bg-gray-200 rounded"></div>
                </th>
                <th className="p-4">
                  <div className="h-4 bg-gray-200 rounded"></div>
                </th>
                <th className="p-4">
                  <div className="h-4 bg-gray-200 rounded"></div>
                </th>
              </tr>
            </thead>

            <tbody>
              {[1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  {[1, 2, 3, 4, 5, 6, 7].map((col) => (
                    <td key={col} className="p-4 border-t">
                      <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}