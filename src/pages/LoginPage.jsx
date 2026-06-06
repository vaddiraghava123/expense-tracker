import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Smartphone, ShieldCheck, ArrowLeft, RefreshCw } from 'lucide-react'

const COUNTRY_CODES = [
  { code: '+91', flag: '🇮🇳', name: 'India' },
  { code: '+1',  flag: '🇺🇸', name: 'USA' },
  { code: '+44', flag: '🇬🇧', name: 'UK' },
  { code: '+971',flag: '🇦🇪', name: 'UAE' },
  { code: '+65', flag: '🇸🇬', name: 'Singapore' },
]

export default function LoginPage() {
  const { sendOTP, verifyOTP } = useAuth()
  const [step, setStep] = useState('phone')   // 'phone' | 'otp'
  const [cc, setCc] = useState('+91')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resendSecs, setResendSecs] = useState(0)
  const timerRef = useRef(null)
  const otpRefs = useRef([])
  const fullPhone = cc + phone

  const startTimer = () => {
    setResendSecs(60)
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setResendSecs(s => {
        if (s <= 1) { clearInterval(timerRef.current); return 0 }
        return s - 1
      })
    }, 1000)
  }

  useEffect(() => () => clearInterval(timerRef.current), [])

  const handleSendOTP = async (e) => {
    e.preventDefault()
    if (!/^\d{10}$/.test(phone)) { setError('Enter a valid 10-digit number'); return }
    setError(''); setLoading(true)
    try {
      await sendOTP(fullPhone)
      setStep('otp')
      setSuccess('OTP sent successfully!')
      startTimer()
      setTimeout(() => otpRefs.current[0]?.focus(), 100)
    } catch (err) {
      setError(err.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpChange = (i, val) => {
    const v = val.replace(/\D/g, '').slice(-1)
    const next = [...otp]; next[i] = v; setOtp(next)
    if (v && i < 5) otpRefs.current[i + 1]?.focus()
    if (!v && i > 0) otpRefs.current[i - 1]?.focus()
  }

  const handleOtpPaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!paste) return
    e.preventDefault()
    const next = [...otp]
    paste.split('').forEach((ch, i) => { next[i] = ch })
    setOtp(next)
    otpRefs.current[Math.min(paste.length, 5)]?.focus()
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    const code = otp.join('')
    if (code.length < 6) { setError('Enter all 6 digits'); return }
    setError(''); setLoading(true)
    try {
      await verifyOTP(fullPhone, code)
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please try again.')
      setOtp(['', '', '', '', '', ''])
      otpRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setError(''); setSuccess(''); setLoading(true)
    try {
      await sendOTP(fullPhone)
      setOtp(['', '', '', '', '', ''])
      setSuccess('New OTP sent!')
      startTimer()
      otpRefs.current[0]?.focus()
    } catch (err) {
      setError(err.message || 'Failed to resend')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gray-900 rounded-2xl mb-4">
            <span className="text-2xl">💰</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Expense Tracker</h1>
          <p className="text-sm text-gray-500 mt-1">Track daily spends. Stay on budget.</p>
        </div>

        <div className="card p-6">
          {step === 'phone' ? (
            <form onSubmit={handleSendOTP} noValidate>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                  <Smartphone size={18} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Sign in with mobile</p>
                  <p className="text-xs text-gray-500">We'll send you a one-time password</p>
                </div>
              </div>

              {error && <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">{error}</p>}

              <div className="mb-4">
                <label className="label">Mobile number</label>
                <div className="flex gap-2">
                  <select
                    value={cc} onChange={e => setCc(e.target.value)}
                    className="input w-24 flex-shrink-0"
                  >
                    {COUNTRY_CODES.map(c => (
                      <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                    ))}
                  </select>
                  <input
                    className="input flex-1"
                    type="tel" inputMode="numeric" maxLength={10}
                    placeholder="9876543210"
                    value={phone} onChange={e => { setPhone(e.target.value.replace(/\D/g, '')); setError('') }}
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? 'Sending OTP…' : 'Send OTP →'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} noValidate>
              <button
                type="button" onClick={() => { setStep('phone'); setError(''); setSuccess('') }}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-5 transition-colors"
              >
                <ArrowLeft size={14} /> Change number
              </button>

              <div className="flex items-center gap-2 mb-5">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                  <ShieldCheck size={18} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Enter OTP</p>
                  <p className="text-xs text-gray-500">Sent to <span className="font-medium text-gray-700">{fullPhone}</span></p>
                </div>
              </div>

              {error && <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">{error}</p>}
              {success && <p className="text-xs text-green-700 bg-green-50 rounded-lg px-3 py-2 mb-4">{success}</p>}

              <div className="flex gap-2 justify-center mb-5" onPaste={handleOtpPaste}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => otpRefs.current[i] = el}
                    className="otp-input"
                    type="text" inputMode="numeric" maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => e.key === 'Backspace' && !digit && i > 0 && otpRefs.current[i - 1]?.focus()}
                  />
                ))}
              </div>

              <button type="submit" className="btn-primary w-full mb-4" disabled={loading || otp.join('').length < 6}>
                {loading ? 'Verifying…' : 'Verify & Sign in'}
              </button>

              <div className="text-center">
                {resendSecs > 0 ? (
                  <p className="text-xs text-gray-500">
                    Resend OTP in <span className="font-semibold text-gray-700 tabular-nums">{resendSecs}s</span>
                  </p>
                ) : (
                  <button
                    type="button" onClick={handleResend} disabled={loading}
                    className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
                  >
                    <RefreshCw size={12} /> Resend OTP
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Secured by Supabase Auth · No password needed
        </p>
      </div>
    </div>
  )
}
