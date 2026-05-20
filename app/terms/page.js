import { FileText, Shield, UserCheck } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="container-custom max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
            Terms & Privacy Policy
          </h1>
          <p className="text-gray-500">Last Updated: April 2026</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 prose prose-primary max-w-none">
          
          <div className="flex items-center text-primary-600 mb-4">
            <FileText className="w-8 h-8 mr-3" />
            <h2 className="text-2xl font-bold m-0 text-gray-900">1. Terms of Service</h2>
          </div>
          <p className="text-gray-600 leading-relaxed">
            Welcome to TreTies. By accessing or using our platform, you agree to be bound by these Terms. 
            TreTies provides a marketplace connecting travelers with local guides. We are not a travel agency 
            and do not directly provide tours. Users must be at least 18 years old to create an account.
            You are responsible for maintaining the confidentiality of your account credentials.
          </p>

          <h3 className="text-xl font-bold text-gray-800 mt-8 mb-3">1.1 Host Obligations</h3>
          <p className="text-gray-600 leading-relaxed">
            Hosts are independent contractors and not employees of TreTies. Hosts are responsible for ensuring 
            they have the legal right to provide services in their jurisdiction and must maintain accurate 
            descriptions of their offerings.
          </p>

          <hr className="my-10 border-gray-200" />

          <div className="flex items-center text-emerald-600 mb-4">
            <Shield className="w-8 h-8 mr-3" />
            <h2 className="text-2xl font-bold m-0 text-gray-900">2. Privacy Policy</h2>
          </div>
          <p className="text-gray-600 leading-relaxed">
            We value your privacy. We collect information you provide directly to us (such as profile details) 
            and data automatically collected during your use of the app (such as cookies and usage data). 
            Your data is used solely to provide, improve, and secure the TreTies platform.
          </p>
          
          <h3 className="text-xl font-bold text-gray-800 mt-8 mb-3">2.1 Data Sharing</h3>
          <p className="text-gray-600 leading-relaxed">
            We do not sell your personal data. We only share data with third-party service providers (like payment processors) 
            when absolutely necessary, or when legally compelled by authorities. During a booking, basic information 
            (name, profile photo) is shared between the traveler and the host.
          </p>

          <hr className="my-10 border-gray-200" />

          <div className="flex items-center text-blue-600 mb-4">
            <UserCheck className="w-8 h-8 mr-3" />
            <h2 className="text-2xl font-bold m-0 text-gray-900">3. User Conduct</h2>
          </div>
          <p className="text-gray-600 leading-relaxed">
            You agree not to use the platform for any unlawful purpose. You may not attempt to bypass our payment 
            systems, scrape data, or harass other users. TreTies reserves the right to suspend or terminate accounts 
            that violate these Terms at any time without notice.
          </p>

        </div>
      </div>
    </div>
  );
}
