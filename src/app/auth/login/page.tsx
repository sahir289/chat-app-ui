import { Metadata } from 'next'
import LoginPage from './loginPage'

export const metadata: Metadata = {
  title: 'Login | Queries Resolve',
  description:
    'Log in to your Queries Resolve account to manage your AI assistant and website conversations.',
  keywords: ['Queries Resolve login', 'login', 'AI assistant dashboard'],
  alternates: {
    canonical: '/auth/login',
  },
  openGraph: {
    title: 'Login | Queries Resolve',
    description:
      'Access your Queries Resolve account and continue managing AI-powered conversations.',
    url: '/auth/login',
    type: 'website',
    images: [
      {
        url: '/ogImage.jpg',
        width: 1200,
        height: 630,
        alt: 'Queries Resolve login page',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Login | Queries Resolve',
    description: 'Sign in to your Queries Resolve account.',
    images: ['/ogImage.jpg'],
  },
}

export default function Page() {
  return (
    <>
    <LoginPage/>
    </>
  )
}
