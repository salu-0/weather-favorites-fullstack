/**
 * Supabase client configuration.
 * This module initializes and exports the Supabase client for authentication and database access.
 */

import { createClient } from '@supabase/supabase-js'

// Get Supabase URL and anon key from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Debug: Log all environment variables (for troubleshooting)
console.log('🔍 Environment Check:')
console.log('VITE_SUPABASE_URL:', supabaseUrl || '❌ NOT SET')
console.log('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '✓ Set (hidden)' : '❌ NOT SET')
console.log('All env vars:', Object.keys(import.meta.env).filter(key => key.startsWith('VITE_')))

// Validate that environment variables are set
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables!')
  console.error('VITE_SUPABASE_URL:', supabaseUrl ? '✓ Set' : '✗ Missing')
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '✓ Set' : '✗ Missing')
  console.error('💡 Make sure:')
  console.error('   1. You have a .env file in the frontend directory (weather/frontend/.env)')
  console.error('   2. It contains VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (no quotes, no spaces)')
  console.error('   3. You have RESTARTED the Vite dev server after creating/updating .env')
  console.error('   4. The .env file format is correct:')
  console.error('      VITE_SUPABASE_URL=https://tfbqzybftpiqubcchme.supabase.co')
  console.error('      VITE_SUPABASE_ANON_KEY=eyJhbGc...')
  throw new Error('Missing Supabase environment variables. Please check your .env file and restart the dev server.')
}

// Validate URL format
if (!supabaseUrl.startsWith('http://') && !supabaseUrl.startsWith('https://')) {
  console.error('❌ Invalid Supabase URL format!')
  console.error('URL must start with https://')
  console.error('Current URL:', supabaseUrl)
  throw new Error('Invalid Supabase URL format. URL must start with https://')
}

// Log the URL for debugging (without exposing the full key)
console.log('✓ Supabase URL configured:', supabaseUrl.replace(/\/auth.*/, ''))

// Create and export Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
