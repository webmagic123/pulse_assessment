const ErrorMessage = ({ message, onRetry, retryLabel = 'Try Again' }) => {
  return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
      <div className="flex items-start">
        <span className="text-red-600 dark:text-red-400 text-xl mr-3 flex-shrink-0">⚠️</span>
        <div className="flex-1">
          <p className="text-red-800 dark:text-red-200 mb-3">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200 text-sm font-medium"
            >
              {retryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default ErrorMessage

