'use client'

import Header from '@/components/layout/Header'
import HeroSection from '@/components/sections/HeroSection'
import PaymentForm from '@/components/sections/PaymentForm'
import FeaturesSection from '@/components/sections/FeaturesSection'
import Footer from '@/components/layout/Footer'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <Header />
      <HeroSection />
      <PaymentForm />
      <FeaturesSection />
      <Footer />
    </main>
  )
}
