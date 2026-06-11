import type { Metadata } from "next";
import { Montserrat, Poppins } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "../providers/ReduxProvider";
import { ToastProvider } from "../contexts/ToastContext";
import { ConfirmationProvider } from "../contexts/ConfirmationContext";
import { ErrorBoundary } from "../components/shared/ErrorBoundary";
import { AntdAppProvider } from "../providers/AntdAppProvider";
import { HashScrollManager } from "../components/shared/HashScrollManager";
import { AuthInitializer } from "../components/auth/AuthInitializer";
import { LandingNavHashProvider } from "../components/landing/useLandingNavHash";
import { SmoothScroll } from "../components/shared/SmoothScroll";
import { PublicWidgetScript } from "../components/PublicWidgetScript";
import { VisitorTracker } from "../components/VisitorTracker";

const poppins = Poppins({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const montserrat = Montserrat({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Queries Resolve - Your Ai assistant for your website",
  description: "Queries Resolve - Your AI assistant for your website and services",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${poppins.variable} ${montserrat.variable} antialiased`}
      >
        
        {/* <PublicWidgetScript /> */}

        <SmoothScroll>
          <HashScrollManager />
          <ErrorBoundary>
            <ReduxProvider>
              <AuthInitializer />
              <ToastProvider>
                <ConfirmationProvider>
                  <AntdAppProvider>
                    <LandingNavHashProvider>
                      <VisitorTracker />
                      {children}
                    </LandingNavHashProvider>
                  </AntdAppProvider>
                </ConfirmationProvider>
              </ToastProvider>
            </ReduxProvider>
          </ErrorBoundary>
        </SmoothScroll>
      </body>
    </html>
  );
}
