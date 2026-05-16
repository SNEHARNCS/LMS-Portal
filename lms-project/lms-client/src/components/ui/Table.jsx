import { Loader2 } from 'lucide-react'

const Table = ({ columns, data, loading, emptyMessage = 'No data found' }) => {
  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <Loader2 className="animate-spin text-green-600" size={28} />
    </div>
  )

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            {columns.map(col => (
              <th key={col.key} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr><td colSpan={columns.length} className="text-center py-12 text-gray-400">{emptyMessage}</td></tr>
          ) : data.map((row, i) => (
            <tr key={row._id || i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
              {columns.map(col => (
                <td key={col.key} className="py-3 px-4 text-gray-700">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Table