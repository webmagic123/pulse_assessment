import { useEffect, useState, useRef } from 'react'
import { getDashboard, getPortfolio } from '../services/api'
import { useApp } from '../context/AppContext'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorMessage from '../components/ErrorMessage'
import { formatCurrency, formatPercent, formatDate } from '../utils/formatters'

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null)
  const [portfolioData, setPortfolioData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdate, setLastUpdate] = useState(null)
  const { autoRefresh, refreshInterval } = useApp()
  const intervalRef = useRef(null)

  const fetchData = async () => {
    try {
      setError(null)
      
      const [dashboardResponse, portfolioResponse] = await Promise.all([
        getDashboard(),
        getPortfolio()
      ])
      
      // Handle wrapped response format
      setDashboardData(dashboardResponse.data?.data || dashboardResponse.data)
      setPortfolioData(portfolioResponse.data?.data || portfolioResponse.data)
      setLastUpdate(new Date())
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError('Failed to load dashboard data. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Initial fetch
    fetchData()

    // Set up polling if auto-refresh is enabled
    if (autoRefresh) {
      intervalRef.current = setInterval(() => {
        fetchData()
      }, refreshInterval)

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }
      }
    }
  }, [autoRefresh, refreshInterval])


  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-200 dark:border-red-700'
      case 'high':
        return 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-700'
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-700'
      case 'low':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-700'
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700'
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
        <LoadingSkeleton type="card" count={4} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
        <ErrorMessage message={error} onRetry={fetchData} />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
        {lastUpdate && (
          <span className="text-sm text-gray-500 dark:text-gray-300">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </span>
        )}
      </div>

      {/* Portfolio Summary Card */}
      {portfolioData && (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Portfolio Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Total Value</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {formatCurrency(portfolioData.totalValue)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Total Change</p>
              <p className={`text-2xl font-semibold ${
                portfolioData.totalChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {portfolioData.totalChange >= 0 ? '+' : ''}
                {formatCurrency(portfolioData.totalChange)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Change Percentage</p>
              <p className={`text-2xl font-semibold ${
                portfolioData.totalChangePercent >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {formatPercent(portfolioData.totalChangePercent)}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Gainers */}
        {dashboardData?.topGainers && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
              <span className="mr-2">📈</span>
              Top Gainers
            </h2>
            <div className="space-y-3">
              {dashboardData.topGainers.slice(0, 3).map((asset) => (
                <div
                  key={asset.id || asset.symbol}
                  className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800 transition-all duration-200 hover:scale-105"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-gray-900 dark:text-gray-100">{asset.symbol}</span>
                      <span className="text-sm text-gray-600 dark:text-gray-300">{asset.name}</span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-300 mt-1">
                      {formatCurrency(asset.currentPrice)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                      {formatPercent(asset.changePercent)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Losers */}
        {dashboardData?.topLosers && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
              <span className="mr-2">📉</span>
              Top Losers
            </h2>
            <div className="space-y-3">
              {dashboardData.topLosers.slice(0, 3).map((asset) => (
                <div
                  key={asset.id || asset.symbol}
                  className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-100 dark:border-red-800 transition-all duration-200 hover:scale-105"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-gray-900 dark:text-gray-100">{asset.symbol}</span>
                      <span className="text-sm text-gray-600 dark:text-gray-300">{asset.name}</span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-300 mt-1">
                      {formatCurrency(asset.currentPrice)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-red-600 dark:text-red-400">
                      {formatPercent(asset.changePercent)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent News Feed */}
        {dashboardData?.recentNews && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
              <span className="mr-2">📰</span>
              Recent News
            </h2>
            <div className="space-y-4">
              {dashboardData.recentNews.slice(0, 5).map((news) => (
                <div
                  key={news.id}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200 transform hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 flex-1">{news.title}</h3>
                    <span className="ml-2 px-2 py-1 text-xs font-medium bg-pulse-light dark:bg-pulse-primary/20 text-pulse-primary dark:text-pulse-light rounded">
                      {news.category}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
                    <span>{news.source}</span>
                    <span>{formatDate(news.timestamp)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Alerts Summary */}
        {dashboardData?.activeAlerts && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-lg">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
              <span className="mr-2">🔔</span>
              Active Alerts
            </h2>
            <div className="space-y-3">
              {dashboardData.activeAlerts.slice(0, 5).map((alert) => (
                <div
                  key={alert.id}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200 transform hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-gray-900 dark:text-gray-100 flex-1">{alert.message}</p>
                    <span className={`ml-2 px-2 py-1 text-xs font-medium rounded border ${getSeverityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-300">{formatDate(alert.timestamp)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
