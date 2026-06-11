import { Metadata } from 'next'
import RegisterPage from './registerPage'

export const metadata: Metadata = {
  title: 'Register | Queries Resolve',
  description:
    'Create a Queries Resolve account and launch an AI assistant for your website in minutes.',
  keywords: ['Queries Resolve register', 'sign up', 'AI chatbot setup'],
  alternates: {
    canonical: '/auth/register',
  },
  openGraph: {
    title: 'Register | Queries Resolve',
    description:
      'Sign up for Queries Resolve to automate customer chats and improve website engagement.',
    url: '/auth/register',
    type: 'website',
    images: [
      {
        url: '/ogImage.jpg',
        width: 1200,
        height: 630,
        alt: 'Queries Resolve registration page',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Register | Queries Resolve',
    description: 'Create your Queries Resolve account and get started.',
    images: ['/ogImage.jpg'],
  },
}

export default function Page() {
  return (
    <>
    <RegisterPage/>
    </>
  )
}
