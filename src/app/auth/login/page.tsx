import { Metadata } from 'next'
import LoginPage from './loginPage'

export const metadata: Metadata = {
  title: 'Login | Mitra Varta',
  description:
    'Log in to your Mitra Varta account to manage your AI assistant and website conversations.',
  keywords: ['Mitra Varta login', 'login', 'AI assistant dashboard'],
  alternates: {
    canonical: '/auth/login',
  },
  openGraph: {
    title: 'Login | Mitra Varta',
    description:
      'Access your Mitra Varta account and continue managing AI-powered conversations.',
    url: '/auth/login',
    type: 'website',
    images: [
      {
        url: '/ogImage.jpg',
        width: 1200,
        height: 630,
        alt: 'Mitra Varta login page',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Login | Mitra Varta',
    description: 'Sign in to your Mitra Varta account.',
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
