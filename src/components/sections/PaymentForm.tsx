'use client'

import { useState, useReducer } from 'react'

interface FormState {
  fullName: string
  email: string
  cardNumber: string
  expiryDate: string
  cvv: string
  amount: string
}

interface FormErrors {
  fullName?: string
  email?: string
  cardNumber?: string
  expiryDate?: string
  cvv?: string
  amount?: string
}

type FormAction = 
  | { type: 'SET_FIELD'; field: keyof FormState; value: string }
  | { type: 'RESET_FORM' }

const initialState: FormState = {
  fullName: '',
  email: '',
  cardNumber: '',
  expiryDate: '',
  cvv: '',
  amount: ''
}

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value }
    case 'RESET_FORM':
      return initialState
    default:
      return state
  }
}

export default function PaymentForm() {
  const [formState, dispatch] = useReducer(formReducer, initialState)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {}

    // Full name validation
    if (!formState.fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    } else if (formState.fullName.trim().length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters'
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formState.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!emailRegex.test(formState.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    // Card number validation (basic)
    const cardNumberRegex = /^\d{16}$/
    if (!formState.cardNumber.replace(/\s/g, '')) {
      newErrors.cardNumber = 'Card number is required'
    } else if (!cardNumberRegex.test(formState.cardNumber.replace(/\s/g, ''))) {
      newErrors.cardNumber = 'Please enter a valid 16-digit card number'
    }

    // Expiry date validation
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/
    if (!formState.expiryDate) {
      newErrors.expiryDate = 'Expiry date is required'
    } else if (!expiryRegex.test(formState.expiryDate)) {
      newErrors.expiryDate = 'Please enter date in MM/YY format'
    }

    // CVV validation
    const cvvRegex = /^\d{3,4}$/
    if (!formState.cvv) {
      newErrors.cvv = 'CVV is required'
    } else if (!cvvRegex.test(formState.cvv)) {
      newErrors.cvv = 'Please enter a valid 3-4 digit CVV'
    }

    // Amount validation
    const amount = parseFloat(formState.amount)
    if (!formState.amount) {
      newErrors.amount = 'Amount is required'
    } else if (isNaN(amount) || amount <= 0) {
      newErrors.amount = 'Please enter a valid amount greater than 0'
    }

    return newErrors
  }

  const formatCardNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    const matches = numbers.match(/\d{4,16}/)
    const match = matches && matches[0] || ''
    const parts = []
    
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    
    if (parts.length) {
      return parts.join(' ')
    } else {
      return numbers
    }
  }

  const formatExpiryDate = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length >= 2) {
      return numbers.substring(0, 2) + (numbers.length > 2 ? '/' + numbers.substring(2, 4) : '')
    }
    return numbers
  }

  const handleInputChange = (field: keyof FormState, value: string) => {
    let formattedValue = value
    
    if (field === 'cardNumber') {
      formattedValue = formatCardNumber(value)
    } else if (field === 'expiryDate') {
      formattedValue = formatExpiryDate(value)
    } else if (field === 'cvv') {
      formattedValue = value.replace(/\D/g, '').slice(0, 4)
    } else if (field === 'amount') {
      formattedValue = value.replace(/[^\d.]/g, '')
    }
    
    dispatch({ type: 'SET_FIELD', field, value: formattedValue })
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const newErrors = validateForm()
    setErrors(newErrors)
    
    if (Object.keys(newErrors).length > 0) {
      // Focus on first error field
      const firstErrorField = Object.keys(newErrors)[0] as keyof FormState
      const element = document.getElementById(firstErrorField)
      element?.focus()
      return
    }
    
    setIsLoading(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Mock successful payment
      setIsSuccess(true)
      dispatch({ type: 'RESET_FORM' })
    } catch (error) {
      setErrors({ amount: 'Payment failed. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <section 
        id="payment" 
        className="py-20 bg-white"
        aria-labelledby="payment-heading"
      >
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center p-8 bg-green-50 rounded-lg border border-green-200">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <svg 
                className="h-6 w-6 text-green-600" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Payment Successful!</h2>
            <p className="text-gray-600 mb-6">Your payment has been processed successfully. You will receive a confirmation email shortly.</p>
            <button
              onClick={() => setIsSuccess(false)}
              className="btn-primary"
              type="button"
            >
              Make Another Payment
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section 
      id="payment" 
      className="py-20 bg-white"
      aria-labelledby="payment-heading"
    >
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 
            id="payment-heading"
            className="text-3xl font-bold text-gray-900 mb-4"
          >
            Try Our Payment Form
          </h2>
          <p className="text-gray-600">
            Experience our secure payment processing with this demo form.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4" noValidate>
          {/* Full Name */}
          <div>
            <label 
              htmlFor="fullName" 
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Full Name
            </label>
            <input
              type="text"
              id="fullName"
              value={formState.fullName}
              onChange={(e) => handleInputChange('fullName', e.target.value)}
              className={`input ${errors.fullName ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
              placeholder="John Doe"
              aria-describedby={errors.fullName ? 'fullName-error' : undefined}
              aria-invalid={!!errors.fullName}
              autoComplete="name"
            />
            {errors.fullName && (
              <p id="fullName-error" className="mt-1 text-sm text-red-600" role="alert">
                {errors.fullName}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label 
              htmlFor="email" 
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={formState.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className={`input ${errors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
              placeholder="john@example.com"
              aria-describedby={errors.email ? 'email-error' : undefined}
              aria-invalid={!!errors.email}
              autoComplete="email"
            />
            {errors.email && (
              <p id="email-error" className="mt-1 text-sm text-red-600" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          {/* Card Number */}
          <div>
            <label 
              htmlFor="cardNumber" 
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Card Number
            </label>
            <input
              type="text"
              id="cardNumber"
              value={formState.cardNumber}
              onChange={(e) => handleInputChange('cardNumber', e.target.value)}
              className={`input ${errors.cardNumber ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
              placeholder="1234 5678 9012 3456"
              maxLength={19}
              aria-describedby={errors.cardNumber ? 'cardNumber-error' : undefined}
              aria-invalid={!!errors.cardNumber}
              autoComplete="cc-number"
            />
            {errors.cardNumber && (
              <p id="cardNumber-error" className="mt-1 text-sm text-red-600" role="alert">
                {errors.cardNumber}
              </p>
            )}
          </div>

          {/* Expiry Date and CVV */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label 
                htmlFor="expiryDate" 
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Expiry Date
              </label>
              <input
                type="text"
                id="expiryDate"
                value={formState.expiryDate}
                onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                className={`input ${errors.expiryDate ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
                placeholder="MM/YY"
                maxLength={5}
                aria-describedby={errors.expiryDate ? 'expiryDate-error' : undefined}
                aria-invalid={!!errors.expiryDate}
                autoComplete="cc-exp"
              />
              {errors.expiryDate && (
                <p id="expiryDate-error" className="mt-1 text-sm text-red-600" role="alert">
                  {errors.expiryDate}
                </p>
              )}
            </div>

            <div>
              <label 
                htmlFor="cvv" 
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                CVV
              </label>
              <input
                type="text"
                id="cvv"
                value={formState.cvv}
                onChange={(e) => handleInputChange('cvv', e.target.value)}
                className={`input ${errors.cvv ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
                placeholder="123"
                maxLength={4}
                aria-describedby={errors.cvv ? 'cvv-error' : undefined}
                aria-invalid={!!errors.cvv}
                autoComplete="cc-csc"
              />
              {errors.cvv && (
                <p id="cvv-error" className="mt-1 text-sm text-red-600" role="alert">
                  {errors.cvv}
                </p>
              )}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label 
              htmlFor="amount" 
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Amount ($)
            </label>
            <input
              type="text"
              id="amount"
              value={formState.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              className={`input ${errors.amount ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
              placeholder="25.00"
              aria-describedby={errors.amount ? 'amount-error' : undefined}
              aria-invalid={!!errors.amount}
            />
            {errors.amount && (
              <p id="amount-error" className="mt-1 text-sm text-red-600" role="alert">
                {errors.amount}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full btn-primary py-3 text-lg font-semibold ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            aria-describedby="submit-description"
          >
            {isLoading ? 'Processing...' : 'Process Payment'}
          </button>
          <p id="submit-description" className="sr-only">
            Submit payment form for processing
          </p>

          {/* Security Notice */}
          <div className="text-center text-sm text-gray-500 mt-4">
            <p>🔒 This is a demo form. No real payment will be processed.</p>
          </div>
        </form>
      </div>
    </section>
  )
}
