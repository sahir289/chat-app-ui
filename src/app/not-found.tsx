"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuthUser, isAuthenticated } from "@/utils/authClient";
import Link from "next/link";
import Navbar from "@/components/landing/HeroSection/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function NotFoundPage() {
  const router = useRouter();
  const [shouldShow404, setShouldShow404] = useState(false);
  
  useEffect(() => {
    // Check authentication status
    const loggedIn = isAuthenticated();
    
    if (loggedIn) {
      // Redirect logged-in users immediately
      const user = getAuthUser();
      const isSuperAdmin = user?.role === "SUPER_ADMIN" || user?.isSuperAdmin;
      router.replace(isSuperAdmin ? "/platform-prime" : "/dashboard");
    } else {
      // Only show 404 page for non-logged-in users
      setShouldShow404(true);
    }
  }, [router]);

  // Don't render anything until we've checked auth status
  // This prevents UI flash for logged-in users
  if (!shouldShow404) {
    return null;
  }

  // Only show 404 page for non-logged-in users
  return (
    <>
      <Navbar/>
      <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center text-[#292555]">
        <h1 className="text-5xl font-bold text-[#292555]">404</h1>
        <h2 className="mt-4 text-2xl font-semibold text-[#292555]">Page not found</h2>
        <p className="mt-3 text-[#292555]/70">
          The page you are looking for does not exist or may have been moved.
        </p>

        <Link
          href="/"
          className="landing-cta-primary mt-6 inline-flex rounded-xl px-6 py-3 text-sm font-bold transition-colors"
        >
          Go back home
        </Link>
      </main>
      <Footer/>
    </>
  );
}

