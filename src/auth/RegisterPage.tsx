import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { addNotification } from '@/store/slices/uiSlice'
import { useAppDispatch } from '@/store'

export const RegisterPage: React.FC = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  const handleSubmit = () => {
    dispatch(addNotification({
      type: 'info',
      title: 'Registration',
      message: 'Use the demo credentials to sign in.',
    }))
    navigate('/auth/login')
  }

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <div className="mb-10">
          <Link to="/" className="flex items-center gap-2 mb-10">
            <div className="w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center">
              <span className="font-display font-black text-dark-950 text-xs">N</span>
            </div>
            <span className="font-display font-bold text-dark-100 text-lg">
              Nexus<span className="text-brand-500">.</span>
            </span>
          </Link>
          <h1 className="font-display font-black text-3xl text-dark-50 mb-2">Create account</h1>
          <p className="font-body text-dark-400 text-sm">Join the community of creators.</p>
        </div>

        <div className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Arjun Mehta"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          />
          <Input
            label="Password"
            type="password"
            placeholder="Min. 8 characters"
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
          />
          <Button fullWidth size="lg" onClick={handleSubmit}>
            Create Account
          </Button>
        </div>

        <p className="text-center text-sm text-dark-500 font-body mt-8">
          Already have an account?{' '}
          <Link to="/auth/login" className="text-brand-400 hover:text-brand-300 transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
