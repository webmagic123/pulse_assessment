import { useEffect, useState } from 'react'
import { getAlerts } from '../services/api'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorMessage from '../components/ErrorMessage'
import { formatDate } from '../utils/formatters'

const Alerts = () => {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedSeverity, setSelectedSeverity] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const severities = [
    { value: 'all', label: 'All Alerts' },
    { value: 'critical', label: 'Critical' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' }
  ]

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const params = {}
        if (selectedSeverity !== 'all') {
          params.severity = selectedSeverity
        }
        if (searchTerm) {
          params.search = searchTerm
        }
        
        const response = await getAlerts(params)
        const alertsData = response.data?.data || response.data || []
        setAlerts(alertsData)
      } catch (err) {
        console.error('Error fetching alerts:', err)
        setError('Failed to load alerts. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchAlerts()
  }, [selectedSeverity, searchTerm])


  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-300 dark:border-red-700'
      case 'high':
        return 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-700'
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700'
      case 'low':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700'
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700'
    }
  }

  const getSeverityIcon = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return '🔴'
      case 'high':
        return '🟠'
      case 'medium':
        return '🟡'
      case 'low':
        return '🔵'
      default:
        return '⚪'
    }
  }

  // Group alerts by severity
  const groupedAlerts = alerts.reduce((acc, alert) => {
    const severity = alert.severity?.toLowerCase() || 'unknown'
    if (!acc[severity]) {
      acc[severity] = []
    }
    acc[severity].push(alert)
    return acc
  }, {})

  const severityOrder = ['critical', 'high', 'medium', 'low', 'unknown']

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Alerts</h1>
        <LoadingSkeleton type="list" count={5} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Alerts</h1>
        <ErrorMessage message={error} onRetry={() => window.location.reload()} />
      </div>
    )
  }

  const filteredAlerts = alerts.filter(alert => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      return (
        alert.message?.toLowerCase().includes(searchLower) ||
        alert.type?.toLowerCase().includes(searchLower) ||
        alert.asset?.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  // Filter grouped alerts if search is active
  const displayGroups = searchTerm
    ? { all: filteredAlerts }
    : groupedAlerts

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Alerts</h1>
        <div className="text-sm text-gray-600 dark:text-gray-300">
          Total: {alerts.length} alerts
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700 transition-all duration-300">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Severity Filter */}
          <div className="flex items-center space-x-2 flex-wrap">
            <span className="text-sm font-medium text-gray-700 dark:text-white">Severity:</span>
            {severities.map((sev) => (
              <button
                key={sev.value}
                onClick={() => setSelectedSeverity(sev.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  selectedSeverity === sev.value
                    ? 'bg-pulse-primary text-white shadow-md transform scale-105'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {sev.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pulse-primary focus:border-transparent transition-all"
            />
          </div>
        </div>
      </div>

      {/* Alerts by Severity Groups */}
      {searchTerm ? (
        <div className="space-y-4">
          {filteredAlerts.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-8 text-center border border-gray-200 dark:border-gray-700">
              <p className="text-gray-500 dark:text-gray-300 text-lg">No alerts found matching your criteria.</p>
            </div>
          ) : (
            filteredAlerts.map((alert, index) => (
              <div
                key={alert.id}
                className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border-l-4 border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                style={{ 
                  borderLeftColor: alert.severity === 'critical' ? '#ef4444' : 
                                   alert.severity === 'high' ? '#f97316' :
                                   alert.severity === 'medium' ? '#eab308' : '#3b82f6',
                  animationDelay: `${index * 50}ms` 
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-xl">{getSeverityIcon(alert.severity)}</span>
                      <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getSeverityColor(alert.severity)}`}>
                        {alert.severity}
                      </span>
                      {alert.type && (
                        <span className="text-xs text-gray-500 dark:text-gray-300">• {alert.type}</span>
                      )}
                    </div>
                    <p className="text-gray-900 dark:text-white font-medium mb-2">{alert.message}</p>
                    {alert.asset && (
                      <p className="text-sm text-gray-600 dark:text-gray-300">Asset: {alert.asset}</p>
                    )}
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-sm text-gray-500 dark:text-gray-300">{formatDate(alert.timestamp)}</p>
                    {alert.actionRequired && (
                      <span className="inline-block mt-2 px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
                        Action Required
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {severityOrder.map((severity) => {
            const groupAlerts = groupedAlerts[severity] || []
            if (groupAlerts.length === 0) return null

            return (
              <div key={severity} className="space-y-3">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 flex items-center space-x-2">
                  <span>{getSeverityIcon(severity)}</span>
                  <span className="capitalize">{severity}</span>
                  <span className="text-sm font-normal text-gray-500 dark:text-gray-300">
                    ({groupAlerts.length} {groupAlerts.length === 1 ? 'alert' : 'alerts'})
                  </span>
                </h2>
                <div className="space-y-3">
                  {groupAlerts.map((alert, index) => (
                    <div
                      key={alert.id}
                      className="bg-white rounded-lg shadow-md p-5 border-l-4 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                      style={{ 
                        borderLeftColor: severity === 'critical' ? '#ef4444' : 
                                         severity === 'high' ? '#f97316' :
                                         severity === 'medium' ? '#eab308' : '#3b82f6',
                        animationDelay: `${index * 30}ms` 
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-gray-900 font-medium mb-1">{alert.message}</p>
                          <div className="flex items-center space-x-3 text-sm text-gray-600">
                            {alert.type && <span>Type: {alert.type}</span>}
                            {alert.asset && <span>• Asset: {alert.asset}</span>}
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-sm text-gray-500 dark:text-gray-300">{formatDate(alert.timestamp)}</p>
                          {alert.actionRequired && (
                            <span className="inline-block mt-2 px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
                              Action Required
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Alerts
