/**
 * Signup Component
 * Handles new user registration with Supabase email/password signup.
 */

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'

/**
 * Signup page component.
 * @returns {JSX.Element} Signup form
 */
export function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  /**
   * Handle form submission and user registration.
   * @param {Event} e - Form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    // Validate password length
    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      setLoading(false)
      return
    }

    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      })

      if (signUpError) {
        setError(signUpError.message)
      } else {
        setSuccess(true)
        // Redirect to login after successful signup
        setTimeout(() => {
          navigate('/login')
        }, 2000)
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const containerStyle = {
    minHeight: '100vh',
    width: '100vw',
    margin: 0,
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    boxSizing: 'border-box',
  }

  const cardStyle = {
    background: 'white',
    borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    padding: '40px',
    width: '100%',
    maxWidth: '420px',
    animation: 'fadeIn 0.5s ease-in',
  }

  const titleStyle = {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '8px',
    textAlign: 'center',
    letterSpacing: '-0.5px',
  }

  const subtitleStyle = {
    fontSize: '16px',
    color: '#718096',
    textAlign: 'center',
    marginBottom: '32px',
  }

  const formGroupStyle = {
    marginBottom: '24px',
  }

  const labelStyle = {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: '8px',
  }

  const inputStyle = {
    width: '100%',
    padding: '14px 16px',
    fontSize: '16px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
    boxSizing: 'border-box',
    outline: 'none',
  }

  const inputFocusStyle = {
    border: '2px solid #667eea',
    boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
  }

  const buttonStyle = {
    width: '100%',
    padding: '14px',
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    background: loading || success
      ? '#a0aec0'
      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    border: 'none',
    borderRadius: '8px',
    cursor: loading || success ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s ease',
    marginTop: '8px',
    boxShadow: loading || success
      ? 'none'
      : '0 4px 12px rgba(102, 126, 234, 0.4)',
  }

  const errorStyle = {
    background: '#fed7d7',
    color: '#c53030',
    padding: '12px 16px',
    borderRadius: '8px',
    fontSize: '14px',
    marginBottom: '20px',
    border: '1px solid #fc8181',
  }

  const successStyle = {
    background: '#c6f6d5',
    color: '#22543d',
    padding: '12px 16px',
    borderRadius: '8px',
    fontSize: '14px',
    marginBottom: '20px',
    border: '1px solid #9ae6b4',
  }

  const linkContainerStyle = {
    textAlign: 'center',
    marginTop: '24px',
    fontSize: '14px',
    color: '#718096',
  }

  const linkStyle = {
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '600',
    transition: 'color 0.2s ease',
  }

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h1 style={titleStyle}>Create Account</h1>
        <p style={subtitleStyle}>Sign up to get started with Weather Favorites</p>

        <form onSubmit={handleSubmit} autoComplete="off">
          <div style={formGroupStyle}>
            <label htmlFor="email" style={labelStyle}>
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
              autoComplete="off"
              style={inputStyle}
              onFocus={(e) => {
                e.target.style.border = inputFocusStyle.border
                e.target.style.boxShadow = inputFocusStyle.boxShadow
              }}
              onBlur={(e) => {
                e.target.style.border = inputStyle.border
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>

          <div style={formGroupStyle}>
            <label htmlFor="password" style={labelStyle}>
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Create a password (min. 6 characters)"
              autoComplete="new-password"
              style={inputStyle}
              onFocus={(e) => {
                e.target.style.border = inputFocusStyle.border
                e.target.style.boxShadow = inputFocusStyle.boxShadow
              }}
              onBlur={(e) => {
                e.target.style.border = inputStyle.border
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>

          <div style={formGroupStyle}>
            <label htmlFor="confirmPassword" style={labelStyle}>
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Confirm your password"
              autoComplete="new-password"
              style={inputStyle}
              onFocus={(e) => {
                e.target.style.border = inputFocusStyle.border
                e.target.style.boxShadow = inputFocusStyle.boxShadow
              }}
              onBlur={(e) => {
                e.target.style.border = inputStyle.border
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>

          {error && (
            <div style={errorStyle}>
              <strong>Error:</strong> {error}
            </div>
          )}

          {success && (
            <div style={successStyle}>
              <strong>Success!</strong> Account created successfully! Redirecting to login...
            </div>
          )}

          <button
            type="submit"
            disabled={loading || success}
            style={buttonStyle}
            onMouseEnter={(e) => {
              if (!loading && !success) {
                e.target.style.transform = 'translateY(-2px)'
                e.target.style.boxShadow = '0 6px 16px rgba(102, 126, 234, 0.5)'
              }
            }}
            onMouseLeave={(e) => {
              if (!loading && !success) {
                e.target.style.transform = 'translateY(0)'
                e.target.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)'
              }
            }}
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <div style={linkContainerStyle}>
          Already have an account?{' '}
          <Link to="/login" style={linkStyle}>
            Sign in
          </Link>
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
        a:hover {
          color: #764ba2 !important;
        }
      `}</style>
    </div>
  )
}
