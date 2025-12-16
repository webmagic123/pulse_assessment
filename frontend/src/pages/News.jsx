import { useEffect, useState } from 'react'
import { getNews } from '../services/api'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorMessage from '../components/ErrorMessage'
import { formatDate } from '../utils/formatters'

const News = () => {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'macro', label: 'Macro' },
    { value: 'technology', label: 'Technology' },
    { value: 'crypto', label: 'Crypto' },
    { value: 'earnings', label: 'Earnings' },
    { value: 'regulatory', label: 'Regulatory' },
    { value: 'market', label: 'Market' }
  ]

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const params = {}
        if (selectedCategory !== 'all') {
          params.category = selectedCategory
        }
        if (searchTerm) {
          params.search = searchTerm
        }
        
        const response = await getNews(params)
        const newsData = response.data?.data || response.data || []
        setNews(newsData)
      } catch (err) {
        console.error('Error fetching news:', err)
        setError('Failed to load news. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchNews()
  }, [selectedCategory, searchTerm])


  const getCategoryColor = (category) => {
    const colors = {
      macro: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-700',
      technology: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-700',
      crypto: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-700',
      earnings: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-200 dark:border-green-700',
      regulatory: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-200 dark:border-red-700',
      market: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700'
    }
    return colors[category] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700'
  }

  const getImpactColor = (impact) => {
    const colors = {
      critical: 'bg-red-500',
      high: 'bg-orange-500',
      medium: 'bg-yellow-500',
      low: 'bg-green-500'
    }
    return colors[impact] || 'bg-gray-500'
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">News</h1>
        <LoadingSkeleton type="list" count={5} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">News</h1>
        <ErrorMessage message={error} onRetry={() => window.location.reload()} />
      </div>
    )
  }

  const filteredNews = news.filter(item => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      return (
        item.title?.toLowerCase().includes(searchLower) ||
        item.summary?.toLowerCase().includes(searchLower) ||
        item.source?.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">News</h1>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700 transition-all duration-300">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Category Filter */}
          <div className="flex items-center space-x-2 flex-wrap">
            <span className="text-sm font-medium text-gray-700">Category:</span>
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  selectedCategory === cat.value
                    ? 'bg-pulse-primary text-white shadow-md transform scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search news..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pulse-primary focus:border-transparent transition-all"
            />
          </div>
        </div>
      </div>

      {/* News List */}
      <div className="space-y-4">
        {filteredNews.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-8 text-center border border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-300 text-lg">No news found matching your criteria.</p>
          </div>
        ) : (
          filteredNews.map((item, index) => (
            <div
              key={item.id}
              className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">{item.title}</h3>
                  {item.summary && (
                    <p className="text-gray-600 dark:text-gray-300 mb-3">{item.summary}</p>
                  )}
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getCategoryColor(item.category)}`}>
                    {item.category}
                  </span>
                  {item.impact && (
                    <div className="flex items-center space-x-1">
                      <span className={`w-2 h-2 rounded-full ${getImpactColor(item.impact)}`}></span>
                      <span className="text-xs text-gray-600 capitalize">{item.impact}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-300 pt-3 border-t border-gray-100 dark:border-gray-700">
                <div className="flex items-center space-x-4">
                  <span className="font-medium">{item.source}</span>
                  {item.affectedAssets && item.affectedAssets.length > 0 && (
                    <span className="text-xs">
                      Assets: {item.affectedAssets.join(', ')}
                    </span>
                  )}
                </div>
                <span>{formatDate(item.timestamp)}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        Showing {filteredNews.length} of {news.length} news items
      </div>
    </div>
  )
}

export default News
