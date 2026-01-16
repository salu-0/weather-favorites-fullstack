/**
 * Weather Page Component
 * Main page for viewing weather and managing favorite locations.
 * Protected route - requires authentication.
 * Enhanced with glassmorphism, animations, and interactive elements.
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { getWeather, getFavorites, createFavorite, deleteFavorite } from '../api/api'

/**
 * Weather page component.
 * @returns {JSX.Element} Weather page with search and favorites
 */
export function Weather() {
  const [city, setCity] = useState('')
  const [weatherData, setWeatherData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [favorites, setFavorites] = useState([])
  const [loadingFavorites, setLoadingFavorites] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const navigate = useNavigate()

  // Track mouse position for parallax effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Load favorites on component mount
  useEffect(() => {
    loadFavorites()
  }, [])

  /**
   * Load user's favorite locations from the API.
   */
  const loadFavorites = async () => {
    setLoadingFavorites(true)
    try {
      const data = await getFavorites()
      setFavorites(data)
    } catch (err) {
      console.error('Failed to load favorites:', err)
    } finally {
      setLoadingFavorites(false)
    }
  }

  /**
   * Handle weather search form submission.
   * @param {Event} e - Form submit event
   */
  const handleSearch = async (e) => {
    e.preventDefault()
    
    // Validation: Handle empty input gracefully
    const trimmedCity = city.trim()
    if (!trimmedCity) {
      setError('⚠️ Please enter a city name to search for weather.')
      setSuccess('')
      setWeatherData(null)
      return
    }

    // Additional validation: Check for minimum length
    if (trimmedCity.length < 2) {
      setError('⚠️ City name must be at least 2 characters long.')
      setSuccess('')
      setWeatherData(null)
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')
    setWeatherData(null)

    try {
      const data = await getWeather(trimmedCity)
      setWeatherData(data)
      setSuccess(`✅ Weather data loaded for ${data.city}!`)
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      // User-friendly message if city not found
      const errorMessage = err.message || err.toString()
      if (errorMessage.includes('404') || 
          errorMessage.includes('not found') || 
          errorMessage.includes('City') && errorMessage.includes('not found')) {
        setError(`❌ City "${trimmedCity}" not found. Please check the spelling and try again.`)
      } else if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
        setError('❌ Authentication error. Please log in again.')
      } else if (errorMessage.includes('500') || errorMessage.includes('API error')) {
        setError('❌ Weather service temporarily unavailable. Please try again later.')
      } else if (errorMessage.includes('timeout') || errorMessage.includes('timed out')) {
        setError('❌ Request timed out. Please check your connection and try again.')
      } else {
        setError(`❌ ${errorMessage || 'Failed to fetch weather data. Please try again.'}`)
      }
      setWeatherData(null)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Add current weather location to favorites.
   * Prevents duplicates (same user should not save same city multiple times).
   */
  const handleAddFavorite = async () => {
    // Validation: Ensure weather data exists
    if (!weatherData) {
      setError('⚠️ No weather data available. Please search for a city first.')
      setSuccess('')
      return
    }

    if (!weatherData.city || !weatherData.city.trim()) {
      setError('⚠️ Invalid city data. Please search again.')
      setSuccess('')
      return
    }

    // Frontend duplicate check (case-insensitive)
    const cityLower = weatherData.city.toLowerCase().trim()
    const isDuplicate = favorites.some(fav => fav.city.toLowerCase().trim() === cityLower)
    
    if (isDuplicate) {
      setError(`⚠️ "${weatherData.city}" is already in your favorites!`)
      setSuccess('')
      setTimeout(() => setError(''), 4000)
      return
    }

    try {
      await createFavorite({
        city: weatherData.city.trim(),
        country: null,
        notes: null,
      })
      // Reload favorites list
      await loadFavorites()
      // Show success message
      setSuccess(`✅ "${weatherData.city}" has been added to your favorites!`)
      setError('')
      // Clear success message after 4 seconds
      setTimeout(() => setSuccess(''), 4000)
    } catch (err) {
      // Backend will also prevent duplicates, handle that error
      const errorMessage = err.message || err.toString()
      if (errorMessage.includes('already exists') || 
          errorMessage.includes('duplicate') ||
          errorMessage.includes('unique constraint') ||
          errorMessage.includes('already in')) {
        setError(`⚠️ "${weatherData.city}" is already in your favorites!`)
        setSuccess('')
        setTimeout(() => setError(''), 4000)
      } else if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
        setError('❌ Authentication error. Please log in again.')
        setSuccess('')
      } else {
        setError(`❌ ${errorMessage || 'Failed to add favorite. Please try again.'}`)
        setSuccess('')
      }
    }
  }

  /**
   * Remove a favorite by ID.
   * @param {number} favoriteId - ID of favorite to remove
   */
  const handleDeleteFavorite = async (favoriteId) => {
    if (!confirm('Are you sure you want to remove this favorite?')) return

    try {
      await deleteFavorite(favoriteId)
      // Reload favorites list
      loadFavorites()
    } catch (err) {
      setError(err.message || 'Failed to delete favorite')
    }
  }

  /**
   * Load weather for a favorite city.
   * @param {string} favoriteCity - City name from favorite
   */
  const loadFavoriteWeather = async (favoriteCity) => {
    setCity(favoriteCity)
    setLoading(true)
    setError('')
    setWeatherData(null)

    try {
      const data = await getWeather(favoriteCity)
      setWeatherData(data)
    } catch (err) {
      setError(err.message || 'Failed to fetch weather data')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Handle user logout.
   */
  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  // Glassmorphism container style
  const containerStyle = {
    minHeight: '100vh',
    backgroundImage: 'url(/background.jpg)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    padding: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    position: 'relative',
    overflow: 'hidden',
  }

  // Floating background elements
  const floatingElements = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    style: {
      position: 'absolute',
      width: `${20 + i * 10}px`,
      height: `${20 + i * 10}px`,
      background: 'rgba(255, 255, 255, 0.1)',
      borderRadius: '50%',
      backdropFilter: 'blur(10px)',
      left: `${10 + i * 15}%`,
      top: `${10 + i * 12}%`,
      animation: `float${i} ${3 + i * 0.5}s ease-in-out infinite`,
      animationDelay: `${i * 0.3}s`,
      pointerEvents: 'none',
    }
  }))

  const contentStyle = {
    maxWidth: '900px',
    margin: '0 auto',
    position: 'relative',
    zIndex: 1,
  }

  // Glassmorphism header style
  const headerStyle = {
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '24px',
    padding: '24px 32px',
    marginBottom: '24px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.18)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    animation: 'slideDown 0.6s ease-out',
    transform: `translate(${mousePosition.x * 0.02}px, ${mousePosition.y * 0.02}px)`,
    transition: 'transform 0.3s ease-out',
  }

  const titleStyle = {
    fontSize: '32px',
    fontWeight: '700',
    margin: 0,
    color: '#ffffff',
    textShadow: '0 2px 12px rgba(102, 126, 234, 0.6), 0 4px 20px rgba(118, 75, 162, 0.4), 0 1px 3px rgba(0, 0, 0, 0.3)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    letterSpacing: '-0.5px',
  }

  const titleIconStyle = {
    fontSize: '36px',
    animation: 'rotate 20s linear infinite',
    display: 'inline-block',
  }

  const logoutButtonStyle = {
    padding: '12px 28px',
    background: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
    backdropFilter: 'blur(10px)',
    color: 'white',
    border: 'none',
    borderRadius: '14px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    letterSpacing: '0.3px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 4px 16px rgba(220, 53, 69, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
    position: 'relative',
    overflow: 'hidden',
    textTransform: 'uppercase',
  }

  // Glassmorphism search card
  const searchCardStyle = {
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '24px',
    padding: '28px',
    marginBottom: '24px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.18)',
    animation: 'slideUp 0.6s ease-out 0.1s both',
  }

  const inputStyle = {
    flex: 1,
    padding: '16px 20px',
    fontSize: '16px',
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    border: '2px solid rgba(102, 126, 234, 0.3)',
    borderRadius: '16px',
    outline: 'none',
    color: '#1a202c',
    transition: 'all 0.3s ease',
    fontWeight: '600',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  }

  const inputPlaceholderStyle = {
    color: 'rgba(74, 85, 104, 0.7)',
  }

  const searchButtonStyle = {
    padding: '16px 36px',
    background: loading
      ? 'linear-gradient(135deg, #a0aec0 0%, #718096 100%)'
      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    backdropFilter: 'blur(10px)',
    color: 'white',
    border: 'none',
    borderRadius: '16px',
    cursor: loading ? 'not-allowed' : 'pointer',
    fontWeight: '600',
    fontSize: '16px',
    letterSpacing: '0.5px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: loading
      ? '0 2px 8px rgba(160, 174, 192, 0.3)'
      : '0 6px 20px rgba(102, 126, 234, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
    whiteSpace: 'nowrap',
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textTransform: 'uppercase',
  }

  const searchIconStyle = {
    fontSize: '18px',
    animation: loading ? 'spin 1s linear infinite' : 'none',
  }

  const errorStyle = {
    background: 'rgba(254, 215, 215, 0.95)',
    backdropFilter: 'blur(10px)',
    color: '#c53030',
    padding: '16px 20px',
    borderRadius: '16px',
    marginBottom: '24px',
    border: '1px solid rgba(252, 129, 129, 0.4)',
    fontSize: '14px',
    fontWeight: '600',
    animation: 'shake 0.5s ease-in-out',
    boxShadow: '0 4px 16px rgba(197, 48, 48, 0.3)',
  }

  const successStyle = {
    background: 'rgba(198, 246, 213, 0.95)',
    backdropFilter: 'blur(10px)',
    color: '#22543d',
    padding: '16px 20px',
    borderRadius: '16px',
    marginBottom: '24px',
    border: '1px solid rgba(72, 187, 120, 0.4)',
    fontSize: '14px',
    fontWeight: '600',
    animation: 'slideDown 0.4s ease-out',
    boxShadow: '0 4px 16px rgba(72, 187, 120, 0.3)',
  }

  // Glassmorphism weather card
  const weatherCardStyle = {
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '24px',
    padding: '36px',
    marginBottom: '24px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.18)',
    animation: 'fadeInScale 0.6s ease-out',
    position: 'relative',
    overflow: 'hidden',
  }

  const weatherHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
    paddingBottom: '24px',
    borderBottom: '2px solid rgba(255, 255, 255, 0.2)',
  }

  const cityNameStyle = {
    fontSize: '40px',
    fontWeight: '700',
    color: '#1a202c',
    margin: 0,
    textShadow: '0 2px 12px rgba(255, 255, 255, 0.8), 0 1px 3px rgba(0, 0, 0, 0.3)',
  }

  const temperatureStyle = {
    fontSize: '72px',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    lineHeight: '1',
    animation: 'pulse 2s ease-in-out infinite',
  }

  const weatherDetailsStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginTop: '28px',
  }

  const detailItemStyle = {
    padding: '20px',
    background: 'rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(10px)',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
  }

  const detailLabelStyle = {
    fontSize: '12px',
    color: '#2d3748',
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: '1px',
    marginBottom: '10px',
    textShadow: '0 1px 2px rgba(255, 255, 255, 0.5)',
  }

  const detailValueStyle = {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a202c',
    textShadow: '0 1px 3px rgba(255, 255, 255, 0.6)',
  }

  const addFavoriteButtonStyle = {
    marginTop: '28px',
    padding: '16px 32px',
    background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)',
    backdropFilter: 'blur(10px)',
    color: 'white',
    border: 'none',
    borderRadius: '16px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '16px',
    letterSpacing: '0.5px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 6px 20px rgba(72, 187, 120, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    textTransform: 'uppercase',
  }

  const starIconStyle = {
    fontSize: '20px',
    animation: 'twinkle 2s ease-in-out infinite',
  }

  // Glassmorphism favorites section
  const favoritesSectionStyle = {
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '24px',
    padding: '28px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.18)',
    animation: 'slideUp 0.6s ease-out 0.2s both',
  }

  const favoritesTitleStyle = {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    textShadow: '0 2px 8px rgba(255, 255, 255, 0.8), 0 1px 3px rgba(0, 0, 0, 0.2)',
  }

  const starTitleIconStyle = {
    fontSize: '32px',
    animation: 'rotate 15s linear infinite',
    display: 'inline-block',
  }

  const emptyStateStyle = {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#2d3748',
    fontWeight: '500',
    textShadow: '0 1px 3px rgba(255, 255, 255, 0.6)',
  }

  const emptyStateIconStyle = {
    fontSize: '64px',
    marginBottom: '16px',
    opacity: 0.7,
    animation: 'float 3s ease-in-out infinite',
  }

  const favoriteItemStyle = {
    padding: '24px',
    marginBottom: '16px',
    background: 'rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(10px)',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    position: 'relative',
    overflow: 'hidden',
  }

  const favoriteCityStyle = {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '6px',
    textShadow: '0 1px 3px rgba(255, 255, 255, 0.6)',
  }

  const favoriteCountryStyle = {
    fontSize: '14px',
    color: '#2d3748',
    fontWeight: '500',
    textShadow: '0 1px 2px rgba(255, 255, 255, 0.5)',
  }

  const buttonGroupStyle = {
    display: 'flex',
    gap: '12px',
  }

  const viewButtonStyle = {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    backdropFilter: 'blur(10px)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    letterSpacing: '0.3px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 4px 14px rgba(102, 126, 234, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
    textTransform: 'uppercase',
  }

  const deleteButtonStyle = {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #fc8181 0%, #f56565 100%)',
    backdropFilter: 'blur(10px)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    letterSpacing: '0.3px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 4px 14px rgba(252, 129, 129, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
    textTransform: 'uppercase',
  }

  return (
    <div style={containerStyle}>
      {/* Floating background elements */}
      {floatingElements.map((el) => (
        <div key={el.id} style={el.style} />
      ))}

      <div style={contentStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <h1 style={titleStyle}>
            <span style={titleIconStyle}>🌤️</span>
            Weather Favorites
          </h1>
          <button
            onClick={handleLogout}
            style={logoutButtonStyle}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-3px) scale(1.05)'
              e.target.style.boxShadow = '0 8px 24px rgba(220, 53, 69, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
              e.target.style.background = 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)'
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0) scale(1)'
              e.target.style.boxShadow = '0 4px 16px rgba(220, 53, 69, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
              e.target.style.background = 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)'
            }}
          >
            🚪 Logout
          </button>
        </div>

        {/* Search Card */}
        <div style={searchCardStyle}>
          <form onSubmit={handleSearch}>
            <div style={{ display: 'flex', gap: '16px' }}>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter city name (e.g., New York, London, Tokyo)"
                style={inputStyle}
                onFocus={(e) => {
                  e.target.style.border = '2px solid rgba(102, 126, 234, 0.8)'
                  e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.15), 0 4px 12px rgba(0, 0, 0, 0.15)'
                  e.target.style.background = 'rgba(255, 255, 255, 1)'
                }}
                onBlur={(e) => {
                  e.target.style.border = '2px solid rgba(102, 126, 234, 0.3)'
                  e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)'
                  e.target.style.background = 'rgba(255, 255, 255, 0.95)'
                }}
              />
              <button
                type="submit"
                disabled={loading}
                style={searchButtonStyle}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(-3px) scale(1.05)'
                    e.target.style.boxShadow = '0 10px 28px rgba(102, 126, 234, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                    e.target.style.background = 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(0) scale(1)'
                    e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                    e.target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  }
                }}
              >
                <span style={searchIconStyle}>{loading ? '⏳' : '🔍'}</span>
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>
        </div>

        {/* Success Display */}
        {success && (
          <div style={successStyle}>
            {success}
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div style={errorStyle}>
            {error}
          </div>
        )}

        {/* Weather Display */}
        {weatherData && (
          <div style={weatherCardStyle}>
            <div style={weatherHeaderStyle}>
              <div>
                <h2 style={cityNameStyle}>{weatherData.city}</h2>
                <p style={{ margin: '10px 0 0 0', fontSize: '18px', color: '#2d3748', textTransform: 'capitalize', fontWeight: '600', textShadow: '0 1px 2px rgba(255, 255, 255, 0.5)' }}>
                  {weatherData.description}
                </p>
              </div>
              <div style={temperatureStyle}>
                {weatherData.temperature}°{weatherData.units === 'metric' ? 'C' : 'F'}
              </div>
            </div>

            <div style={weatherDetailsStyle}>
              <div 
                style={detailItemStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)'
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div style={detailLabelStyle}>Condition</div>
                <div style={{ ...detailValueStyle, textTransform: 'capitalize' }}>
                  {weatherData.condition}
                </div>
              </div>
              <div 
                style={detailItemStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)'
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div style={detailLabelStyle}>Humidity</div>
                <div style={detailValueStyle}>{weatherData.humidity}%</div>
              </div>
              <div 
                style={detailItemStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)'
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div style={detailLabelStyle}>Wind Speed</div>
                <div style={detailValueStyle}>{weatherData.wind_speed} km/h</div>
              </div>
            </div>

            <button
              onClick={handleAddFavorite}
              disabled={!weatherData || !weatherData.city}
              style={{
                ...addFavoriteButtonStyle,
                opacity: (!weatherData || !weatherData.city) ? 0.6 : 1,
                cursor: (!weatherData || !weatherData.city) ? 'not-allowed' : 'pointer',
              }}
              onMouseEnter={(e) => {
                if (weatherData && weatherData.city) {
                  e.target.style.transform = 'translateY(-3px) scale(1.02)'
                  e.target.style.boxShadow = '0 10px 28px rgba(72, 187, 120, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                  e.target.style.background = 'linear-gradient(135deg, #52c878 0%, #48bb78 100%)'
                }
              }}
              onMouseLeave={(e) => {
                if (weatherData && weatherData.city) {
                  e.target.style.transform = 'translateY(0) scale(1)'
                  e.target.style.boxShadow = '0 6px 20px rgba(72, 187, 120, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                  e.target.style.background = 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)'
                }
              }}
            >
              <span style={starIconStyle}>⭐</span>
              Save to Favorites
            </button>
          </div>
        )}

        {/* Favorites Section */}
        <div style={favoritesSectionStyle}>
          <h2 style={favoritesTitleStyle}>
            <span style={starTitleIconStyle}>⭐</span>
            My Favorites
          </h2>
          {loadingFavorites ? (
            <div style={emptyStateStyle}>
              <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'spin 1s linear infinite' }}>⏳</div>
              <p>Loading your favorites...</p>
            </div>
          ) : favorites.length === 0 ? (
            <div style={emptyStateStyle}>
              <div style={emptyStateIconStyle}>🌟</div>
              <p style={{ fontSize: '16px', margin: 0 }}>
                No favorites yet.<br />
                Search for weather and add cities to your favorites!
              </p>
            </div>
          ) : (
            <div>
              {favorites.map((favorite, index) => (
                <div
                  key={favorite.id}
                  style={{
                    ...favoriteItemStyle,
                    animation: `slideInRight 0.5s ease-out ${index * 0.1}s both`,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateX(8px) scale(1.02)'
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateX(0) scale(1)'
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <div>
                    <div style={favoriteCityStyle}>{favorite.city}</div>
                    {favorite.country && <div style={favoriteCountryStyle}>{favorite.country}</div>}
                    {favorite.notes && (
                      <div style={{ marginTop: '8px', fontSize: '14px', color: '#718096' }}>
                        {favorite.notes}
                      </div>
                    )}
                  </div>
                  <div style={buttonGroupStyle}>
                    <button
                      onClick={() => loadFavoriteWeather(favorite.city)}
                      style={viewButtonStyle}
                      onMouseEnter={(e) => {
                        e.target.style.transform = 'translateY(-3px) scale(1.05)'
                        e.target.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                        e.target.style.background = 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)'
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0) scale(1)'
                        e.target.style.boxShadow = '0 4px 14px rgba(102, 126, 234, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                        e.target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                      }}
                    >
                      👁️ View
                    </button>
                    <button
                      onClick={() => handleDeleteFavorite(favorite.id)}
                      style={deleteButtonStyle}
                      onMouseEnter={(e) => {
                        e.target.style.transform = 'translateY(-3px) scale(1.05)'
                        e.target.style.boxShadow = '0 8px 20px rgba(252, 129, 129, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                        e.target.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)'
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0) scale(1)'
                        e.target.style.boxShadow = '0 4px 14px rgba(252, 129, 129, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                        e.target.style.background = 'linear-gradient(135deg, #fc8181 0%, #f56565 100%)'
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        @keyframes float0 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(30px, -30px) rotate(120deg); }
          66% { transform: translate(-20px, 20px) rotate(240deg); }
        }

        @keyframes float1 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(-30px, 30px) rotate(-120deg); }
          66% { transform: translate(20px, -20px) rotate(-240deg); }
        }

        @keyframes float2 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(40px, 40px) rotate(180deg); }
        }

        @keyframes float3 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-40px, -40px) rotate(-180deg); }
        }

        @keyframes float4 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(25px, -25px) rotate(90deg); }
          66% { transform: translate(-25px, 25px) rotate(270deg); }
        }

        @keyframes float5 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(30px, 30px) rotate(360deg); }
        }

        @keyframes rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        @keyframes twinkle {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.7;
            transform: scale(1.2);
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }

        /* Smooth scrolling */
        * {
          scroll-behavior: smooth;
        }
      `}</style>
    </div>
  )
}
