/**
 * Format currency value
 * @param {number} value - The value to format
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '$0.00'
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}

/**
 * Format percentage value
 * @param {number} value - The percentage value
 * @returns {string} Formatted percentage string
 */
export const formatPercent = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '+0.00%'
  }
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`
}

/**
 * Format volume value (K, M, B notation)
 * @param {number} value - The volume value
 * @returns {string} Formatted volume string
 */
export const formatVolume = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0'
  }
  if (value >= 1000000000) {
    return `${(value / 1000000000).toFixed(2)}B`
  } else if (value >= 1000000) {
    return `${(value / 1000000).toFixed(2)}M`
  } else if (value >= 1000) {
    return `${(value / 1000).toFixed(2)}K`
  }
  return value.toLocaleString()
}

/**
 * Format date timestamp
 * @param {string|Date} timestamp - The timestamp to format
 * @param {object} options - Formatting options
 * @returns {string} Formatted date string
 */
export const formatDate = (timestamp, options = {}) => {
  if (!timestamp) return ''
  
  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    ...options
  }
  
  return new Date(timestamp).toLocaleDateString('en-US', defaultOptions)
}

/**
 * Format date for short display (time only)
 * @param {string|Date} timestamp - The timestamp to format
 * @returns {string} Formatted time string
 */
export const formatTime = (timestamp) => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

