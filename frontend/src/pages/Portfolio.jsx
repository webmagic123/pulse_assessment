import { useEffect, useState } from 'react'
import { getPortfolio, getDashboard } from '../services/api'
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorMessage from '../components/ErrorMessage'
import { formatCurrency, formatPercent } from '../utils/formatters'

const Portfolio = () => {
  const [portfolio, setPortfolio] = useState(null)
  const [performance, setPerformance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)



  // Prepare data for charts
  const allocationData = portfolio?.assets?.map(asset => ({
    name: asset.assetId,
    value: asset.value,
    percentage: ((asset.value / portfolio.totalValue) * 100).toFixed(1)
  })) || []

  const performanceData = portfolio?.assets?.map(asset => ({
    name: asset.assetId,
    value: asset.value,
    change: asset.change,
    changePercent: asset.changePercent
  })) || []

  // Generate price history data (simulated from portfolio assets)
  const priceHistoryData = portfolio?.assets?.flatMap((asset, index) => {
    // Generate some sample historical data points
    const points = []
    const baseValue = asset.value / (1 + asset.changePercent / 100)
    for (let i = 30; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const variation = (Math.random() - 0.5) * 0.1
      points.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: baseValue * (1 + variation + (asset.changePercent / 100) * (30 - i) / 30)
      })
    }
    return points.map(p => ({ ...p, asset: asset.assetId }))
  }) || []

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6']

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const [portfolioResponse, dashboardResponse] = await Promise.all([
        getPortfolio(),
        getDashboard()
      ])
      
      const portfolioData = portfolioResponse.data?.data || portfolioResponse.data
      setPortfolio(portfolioData)
      
      const dashboardData = dashboardResponse.data?.data || dashboardResponse.data
      if (dashboardData?.portfolio) {
        setPerformance(dashboardData.portfolio)
      }
    } catch (err) {
      console.error('Error fetching portfolio:', err)
      setError('Failed to load portfolio data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Portfolio</h1>
        <LoadingSkeleton type="card" count={3} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Portfolio</h1>
        <ErrorMessage message={error} onRetry={fetchData} />
      </div>
    )
  }

  if (!portfolio) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-8 text-center border border-gray-200 dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-300 text-lg">No portfolio data available.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Portfolio</h1>
      </div>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Total Value</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {formatCurrency(portfolio.totalValue)}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Total Change</p>
          <p className={`text-3xl font-bold ${
            portfolio.totalChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
          }`}>
            {portfolio.totalChange >= 0 ? '+' : ''}
            {formatCurrency(portfolio.totalChange)}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Change Percentage</p>
          <p className={`text-3xl font-bold ${
            portfolio.totalChangePercent >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
          }`}>
            {formatPercent(portfolio.totalChangePercent)}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset Allocation Pie Chart */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Asset Allocation</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={allocationData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name}: ${percentage}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {allocationData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Performance Bar Chart */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Asset Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Bar dataKey="value" fill="#6366f1" name="Current Value" />
              <Bar dataKey="change" fill="#10b981" name="Change" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Portfolio Value Over Time */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Portfolio Value Over Time</h2>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={priceHistoryData.slice(0, 30)}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="#6366f1" 
              fillOpacity={1} 
              fill="url(#colorValue)" 
              name="Portfolio Value"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Assets Table */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Portfolio Assets</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Asset
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Avg Buy Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Current Price
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Value
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Change
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Change %
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
              {portfolio.assets?.map((asset) => (
                <tr key={asset.assetId} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{asset.assetId}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-gray-700 dark:text-gray-300">{asset.quantity}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-gray-700 dark:text-gray-300">{formatCurrency(asset.avgBuyPrice)}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-gray-900 dark:text-gray-100 font-medium">
                      {formatCurrency(asset.currentPrice)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <span className="text-gray-900 dark:text-gray-100 font-medium">
                      {formatCurrency(asset.value)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <span className={`font-semibold ${
                      asset.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {asset.change >= 0 ? '+' : ''}
                      {formatCurrency(asset.change)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <span className={`font-semibold ${
                      asset.changePercent >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {formatPercent(asset.changePercent)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Portfolio
