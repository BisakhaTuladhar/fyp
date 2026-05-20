import { Search, BookOpen, MessageCircle, FileQuestion } from 'lucide-react';
import Link from 'next/link';
import Button from '../../components/ui/Button';

export default function HelpPage() {
  const categories = [
    { name: 'Getting Started', icon: BookOpen, articles: 12 },
    { name: 'Account & Profile', icon: UserCircle => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>, articles: 8 },
    { name: 'Booking & Payments', icon: CreditCard => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>, articles: 15 },
    { name: 'Hosting Guide', icon: Map => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>, articles: 24 },
  ];

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-primary-900 py-20 text-white text-center">
        <div className="container-custom max-w-4xl">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6">How can we help?</h1>
          <div className="relative max-w-2xl mx-auto text-gray-900">
            <Search className="absolute left-4 top-4 text-gray-400" />
            <input 
              type="text" 
              className="w-full pl-12 pr-4 py-4 rounded-xl border-none focus:ring-4 focus:ring-primary-500/30 text-lg shadow-lg"
              placeholder="Search for articles, guides, or keywords..."
            />
          </div>
        </div>
      </div>

      <div className="container-custom max-w-6xl mx-auto py-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Browse by Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-100 transition-all cursor-pointer group">
              <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                <cat.icon />
              </div>
              <h3 className="text-lg font-bold text-gray-900">{cat.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{cat.articles} articles</p>
            </div>
          ))}
        </div>

        <div className="mt-20 bg-white rounded-3xl p-10 border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Still need help?</h3>
            <p className="text-gray-600 mb-6 md:mb-0">Our support team is available 24/7 to assist you with any questions.</p>
          </div>
          <Link href="/contact">
            <Button size="lg" className="px-8 flex items-center">
              <MessageCircle className="w-5 h-5 mr-2" /> Contact Support
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
