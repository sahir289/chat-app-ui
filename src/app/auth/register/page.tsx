import { Metadata } from 'next'
import RegisterPage from './registerPage'

export const metadata: Metadata = {
  title: 'Register | Mitra Varta',
  description:
    'Create a Mitra Varta account and launch an AI assistant for your website in minutes.',
  keywords: ['Mitra Varta register', 'sign up', 'AI chatbot setup'],
  alternates: {
    canonical: '/auth/register',
  },
  openGraph: {
    title: 'Register | Mitra Varta',
    description:
      'Sign up for Mitra Varta to automate customer chats and improve website engagement.',
    url: '/auth/register',
    type: 'website',
    images: [
      {
        url: '/ogImage.jpg',
        width: 1200,
        height: 630,
        alt: 'Mitra Varta registration page',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Register | Mitra Varta',
    description: 'Create your Mitra Varta account and get started.',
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
