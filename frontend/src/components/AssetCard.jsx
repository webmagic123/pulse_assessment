import { formatCurrency, formatPercent, formatVolume } from '../utils/formatters'

const AssetCard = ({ asset, onClick }) => {
  const isPositive = asset.changePercent >= 0

  return (
    <div
      onClick={onClick}
      className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 cursor-pointer transform hover:-translate-y-1"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-gray-900 dark:text-white text-lg">{asset.symbol}</span>
          <span className={`px-2 py-1 text-xs font-medium rounded ${
            asset.type === 'stock'
              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
              : 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300'
          }`}>
            {asset.type === 'stock' ? 'Stock' : 'Crypto'}
          </span>
        </div>
        <span className={`font-semibold text-lg ${
          isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
        }`}>
          {formatPercent(asset.changePercent)}
        </span>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">{asset.name}</p>
      <div className="flex items-center justify-between mt-2">
        <span className="text-gray-900 dark:text-white font-medium">
          {formatCurrency(asset.currentPrice)}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-300">
          Vol: {asset.volume ? formatVolume(asset.volume) : 'N/A'}
        </span>
      </div>
    </div>
  )
}

export default AssetCard

