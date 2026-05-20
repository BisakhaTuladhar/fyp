import './globals.css';
import { Inter } from 'next/font/google';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { SocketProvider } from '../context/SocketContext';
import { ThemeProvider } from '../context/ThemeContext';
import { NotificationProvider } from '../context/NotificationContext';
import ErrorBoundary from '../components/error/ErrorBoundary';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata = {
  title: 'TreTies | Culture & Travel Exchange',
  description: 'Connect with verified local guides for authentic cultural experiences. Travel authentically globally.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex flex-col min-h-screen">
        <ErrorBoundary>
          <ToastProvider>
            <AuthProvider>
              <ThemeProvider>
                <SocketProvider>
                  <NotificationProvider>
                    <Navbar />
                    <main className="flex-grow flex flex-col relative">{children}</main>
                    <Footer />
                  </NotificationProvider>
                </SocketProvider>
              </ThemeProvider>
            </AuthProvider>
          </ToastProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
