import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store'
import { loginUser, clearError } from '@/store/slices/authSlice'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { DEMO_CREDENTIALS } from '@/constants/users'

export const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isLoading, error, isAuthenticated } = useAppSelector(s => s.auth)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true })
    return () => { dispatch(clearError()) }
  }, [isAuthenticated, navigate, dispatch])

  const handleSubmit = () => {
    dispatch(loginUser({ email, password }))
  }

  const fillDemo = () => {
    setEmail(DEMO_CREDENTIALS.email)
    setPassword(DEMO_CREDENTIALS.password)
  }

  return (
    <div className="min-h-screen bg-dark-950 flex">
      {/* Left – branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-dark-900 items-center justify-center">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand-900/30 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-accent/10 rounded-full blur-3xl" />
          <div className="absolute inset-0"
            style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #1e293b 1px, transparent 0)', backgroundSize: '28px 28px' }}
          />
        </div>

        <div className="relative text-center max-w-xs">
          <div className="w-16 h-16 bg-brand-500 rounded-2xl flex items-center justify-center
            mx-auto mb-6 shadow-2xl shadow-brand-900/60">
            <span className="font-display font-black text-dark-950 text-3xl">N</span>
          </div>
          <h2 className="font-display font-black text-4xl text-dark-50 mb-3">
            Nexus Store
          </h2>
          <p className="font-body text-dark-400 text-base leading-relaxed">
            Premium tech gear for the modern creator. Curated. Tested. Delivered.
          </p>
        </div>
      </div>

      {/* Right – form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <div className="mb-10">
            <Link to="/" className="flex items-center gap-2 mb-10 lg:hidden">
              <div className="w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center">
                <span className="font-display font-black text-dark-950 text-xs">N</span>
              </div>
              <span className="font-display font-bold text-dark-100 text-lg">
                Nexus<span className="text-brand-500">.</span>
              </span>
            </Link>
            <h1 className="font-display font-black text-3xl text-dark-50 mb-2">Welcome back</h1>
            <p className="font-body text-dark-400 text-sm">Sign in to your account to continue.</p>
          </div>

          {/* Demo credentials hint */}
          <button
            onClick={fillDemo}
            className="w-full mb-6 p-3 bg-brand-950/50 border border-brand-800/60 rounded-xl
              text-left hover:border-brand-700 transition-colors group"
          >
            <p className="text-xs font-mono text-brand-500 uppercase tracking-widest mb-1">
              Demo Credentials
            </p>
            <p className="text-sm font-body text-dark-300 group-hover:text-dark-100 transition-colors">
              {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
            </p>
            <p className="text-xs text-brand-600 mt-0.5">Click to fill automatically →</p>
          </button>

          <div className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />

            {error && (
              <div className="bg-red-950/50 border border-red-800/60 text-red-400 text-sm
                font-body px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <Button
              fullWidth
              size="lg"
              loading={isLoading}
              onClick={handleSubmit}
              disabled={!email || !password}
            >
              Sign In
            </Button>
          </div>

          <p className="text-center text-sm text-dark-500 font-body mt-8">
            Don't have an account?{' '}
            <Link to="/auth/register" className="text-brand-400 hover:text-brand-300 transition-colors">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
