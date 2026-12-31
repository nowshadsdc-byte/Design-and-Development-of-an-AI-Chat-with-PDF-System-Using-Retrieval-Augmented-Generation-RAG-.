'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { cn } from '@/utilities/ui'

const MIN_PASSWORD = 8

/** shadcn signup-01, wired to Payload: POST /api/users then /api/users/login */
export function SignupForm({ className, ...props }: React.ComponentProps<typeof Card>) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const form = new FormData(e.currentTarget)
    const name = String(form.get('name') || '').trim()
    const email = String(form.get('email') || '').trim()
    const password = String(form.get('password') || '')
    const confirm = String(form.get('confirm-password') || '')

    if (!name) return setError('Please enter your full name.')
    if (password.length < MIN_PASSWORD) return setError(`Password must be at least ${MIN_PASSWORD} characters long.`)
    if (password !== confirm) return setError('Passwords do not match.')

    setLoading(true)
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const fieldMsg = data?.errors?.[0]?.data?.errors?.[0]?.message
        setError(fieldMsg || data?.errors?.[0]?.message || 'Registration failed. Please try again.')
        return
      }

      // Log the new user in straight away
      const login = await fetch('/api/users/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!login.ok) {
        router.push('/login')
        return
      }
      router.push('/chat')
      router.refresh()
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className={cn('bg-white border-slate-200 shadow-xl shadow-slate-900/5 rounded-2xl', className)} {...props}>
      <CardHeader>
        <span className="inline-block w-fit px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-1">
          Free Account
        </span>
        <CardTitle className="text-2xl font-display font-bold text-slate-900">Create an account</CardTitle>
        <CardDescription className="text-slate-600">
          Register to upload PDFs and chat with page-level citations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit}>
          <FieldGroup>
            {error && (
              <div role="alert" className="p-3 rounded-xl text-sm font-medium bg-rose-50 text-rose-700 border border-rose-200">
                {error}
              </div>
            )}
            <Field>
              <FieldLabel htmlFor="name">Full Name</FieldLabel>
              <Input id="name" name="name" type="text" autoComplete="name" placeholder="Sirajul Salekin Nowshad" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" name="email" type="email" autoComplete="email" placeholder="student@juniv.edu" required />
              <FieldDescription>
                We&apos;ll use this to sign you in. We will not share your email with anyone else.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input id="password" name="password" type="password" autoComplete="new-password" minLength={MIN_PASSWORD} required />
              <FieldDescription>Must be at least {MIN_PASSWORD} characters long.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>
              <Input id="confirm-password" name="confirm-password" type="password" autoComplete="new-password" required />
              <FieldDescription>Please confirm your password.</FieldDescription>
            </Field>
            <FieldGroup>
              <Field>
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-11 font-semibold"
                >
                  {loading && <Loader2 className="animate-spin" />}
                  {loading ? 'Creating account…' : 'Create Account'}
                </Button>
                <FieldDescription className="px-6 text-center">
                  Already have an account?{' '}
                  <Link href="/login" className="font-semibold text-indigo-600 underline underline-offset-4">
                    Sign in
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
