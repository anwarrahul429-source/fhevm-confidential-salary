import type { Metadata } from 'next'
import Script from 'next/script'
import { ClientProviders } from '../components/ClientProviders'
import './globals.css'

export const metadata: Metadata = {
  title: 'Confidential Salary - Private On-Chain Storage',
  description: 'Store your salary privately on-chain using FHEVM encryption',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {/* Load FHEVM Relayer SDK */}
        <Script
          src="https://cdn.zama.org/relayer-sdk-js/0.3.0-5/relayer-sdk-js.umd.cjs"
          strategy="beforeInteractive"
        />
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  )
}
