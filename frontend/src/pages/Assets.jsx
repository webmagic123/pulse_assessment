import { useEffect, useState } from 'react'
import { getStocks, getCrypto } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorMessage from '../components/ErrorMessage'
import AssetCard from '../components/AssetCard'
import { formatCurrency, formatPercent, formatVolume } from '../utils/formatters'

const Assets = () => {
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState(null)
  const [sortOrder, setSortOrder] = useState('asc')
  const [selectedAsset, setSelectedAsset] = useState(null)
  const [viewMode, setViewMode] = useState('table') // 'table' or 'card'

  const fetchAssets = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const [stocksResponse, cryptoResponse] = await Promise.all([
        getStocks(),
        getCrypto()
      ])
      
      const stocksData = Array.isArray(stocksResponse.data) 
        ? stocksResponse.data 
        : stocksResponse.data.data || []
      const cryptoData = Array.isArray(cryptoResponse.data)
        ? cryptoResponse.data
        : cryptoResponse.data.data || []
      
      const stocks = stocksData.map(stock => ({
        ...stock,
        type: 'stock'
      }))
      
      const crypto = cryptoData.map(c => ({
        ...c,
        type: 'crypto'
      }))
      
      setAssets([...stocks, ...crypto])
    } catch (err) {
      console.error('Error fetching assets:', err)
      setError('Failed to load assets. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAssets()
  }, [])

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortOrder('asc')
    }
  }

  const getSortIcon = (field) => {
    if (sortField !== field) {
      return '↕️'
    }
    return sortOrder === 'asc' ? '↑' : '↓'
  }

  const filteredAssets = assets.filter(asset => {
    if (filter === 'stocks' && asset.type !== 'stock') return false
    if (filter === 'crypto' && asset.type !== 'crypto') return false
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      return (
        asset.symbol?.toLowerCase().includes(searchLower) ||
        asset.name?.toLowerCase().includes(searchLower)
      )
    }
    
    return true
  })

  const sortedAssets = [...filteredAssets].sort((a, b) => {
    if (!sortField) return 0
    
    let aValue, bValue
    
    switch (sortField) {
      case 'price':
        aValue = a.currentPrice
        bValue = b.currentPrice
        break
      case 'changePercent':
        aValue = a.changePercent
        bValue = b.changePercent
        break
      case 'volume':
        aValue = a.volume
        bValue = b.volume
        break
      default:
        return 0
    }
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Assets</h1>
        <LoadingSkeleton type="table" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Assets</h1>
        <ErrorMessage message={error} onRetry={fetchAssets} />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Assets</h1>
        {/* View Mode Toggle - Hidden on mobile, show cards by default */}
        <div className="hidden md:flex items-center space-x-2">
          <span className="text-sm text-gray-600 dark:text-gray-300">View:</span>
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              viewMode === 'table'
                ? 'bg-pulse-primary text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Table
          </button>
          <button
            onClick={() => setViewMode('card')}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              viewMode === 'card'
                ? 'bg-pulse-primary text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Cards
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700 transition-all duration-300">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Filter Buttons */}
          <div className="flex items-center space-x-2 flex-wrap">
            <span className="text-sm font-medium text-gray-700 dark:text-white">Filter:</span>
            <button
              onClick={() => setFilter('all')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                filter === 'all'
                  ? 'bg-pulse-primary text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('stocks')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                filter === 'stocks'
                  ? 'bg-pulse-primary text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              Stocks
            </button>
            <button
              onClick={() => setFilter('crypto')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                filter === 'crypto'
                  ? 'bg-pulse-primary text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              Crypto
            </button>
          </div>

          {/* Search Input */}
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by symbol or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pulse-primary focus:border-transparent transition-all"
            />
          </div>
        </div>
      </div>

      {/* Mobile Card View / Desktop Table View */}
      <div className="md:hidden">
        {/* Mobile: Always show cards */}
        {sortedAssets.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-8 text-center border border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-300">No assets found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {sortedAssets.map((asset) => (
              <AssetCard
                key={asset.id || asset.symbol}
                asset={asset}
                onClick={() => setSelectedAsset(asset)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className={`hidden md:block ${viewMode === 'table' ? '' : 'hidden'}`}>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Symbol
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Type
                  </th>
                  <th 
                    className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    onClick={() => handleSort('price')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Price</span>
                      <span className="text-xs">{getSortIcon('price')}</span>
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    onClick={() => handleSort('changePercent')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Change %</span>
                      <span className="text-xs">{getSortIcon('changePercent')}</span>
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    onClick={() => handleSort('volume')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Volume</span>
                      <span className="text-xs">{getSortIcon('volume')}</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {sortedAssets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500 dark:text-gray-300">
                      No assets found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  sortedAssets.map((asset) => (
                    <tr
                      key={asset.id || asset.symbol}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 cursor-pointer"
                      onClick={() => setSelectedAsset(asset)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-semibold text-gray-900 dark:text-white">{asset.symbol}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-700 dark:text-gray-200">{asset.name}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded ${
                          asset.type === 'stock'
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                            : 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300'
                        }`}>
                          {asset.type === 'stock' ? 'Stock' : 'Crypto'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className="text-gray-900 dark:text-white font-medium">
                          {formatCurrency(asset.currentPrice)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span
                          className={`font-semibold ${
                            asset.changePercent >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {formatPercent(asset.changePercent)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className="text-gray-600 dark:text-gray-300">{formatVolume(asset.volume)}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Desktop Card View */}
      <div className={`hidden md:grid ${viewMode === 'card' ? 'grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4' : 'hidden'}`}>
        {sortedAssets.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-gray-900 rounded-lg shadow-md p-8 text-center border border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-300">No assets found matching your criteria.</p>
          </div>
        ) : (
          sortedAssets.map((asset) => (
            <AssetCard
              key={asset.id || asset.symbol}
              asset={asset}
              onClick={() => setSelectedAsset(asset)}
            />
          ))
        )}
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600 dark:text-gray-300">
        Showing {sortedAssets.length} of {assets.length} assets
      </div>

      {/* Asset Detail Modal */}
      {selectedAsset && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4 animate-fadeIn"
          onClick={() => setSelectedAsset(null)}
        >
          <div 
            className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slideUp"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedAsset.symbol}</h2>
                  <p className="text-gray-600 dark:text-gray-300">{selectedAsset.name}</p>
                </div>
                <button
                  onClick={() => setSelectedAsset(null)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Type</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {selectedAsset.type === 'stock' ? 'Stock' : 'Cryptocurrency'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Current Price</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(selectedAsset.currentPrice)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Change</p>
                  <p className={`font-semibold ${
                    selectedAsset.changePercent >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {formatPercent(selectedAsset.changePercent)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Volume</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {formatVolume(selectedAsset.volume)}
                  </p>
                </div>
                {selectedAsset.sector && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Sector</p>
                    <p className="font-semibold text-gray-900 dark:text-white">{selectedAsset.sector}</p>
                  </div>
                )}
                {selectedAsset.marketCap && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Market Cap</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(selectedAsset.marketCap)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Assets
