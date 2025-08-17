import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'PayFlow - Secure Payment Solutions',
  description: 'Fast, secure, and reliable payment processing for modern businesses. Experience seamless transactions with PayFlow.',
  keywords: 'payment, secure, transactions, business, fintech',
  authors: [{ name: 'PayFlow Team' }],
  openGraph: {
    title: 'PayFlow - Secure Payment Solutions',
    description: 'Fast, secure, and reliable payment processing for modern businesses.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        {children}
      </body>
    </html>
  )
}
