import { Shield, Users, Heart, AlertTriangle, MessageSquare, Scale } from 'lucide-react';

export default function GuidelinesPage() {
  const guidelines = [
    {
      title: 'Respect and Inclusivity',
      icon: Heart,
      color: 'text-red-500',
      bg: 'bg-red-50',
      description: 'TreTies is a global platform fostering cultural exchange. We have zero tolerance for discrimination, hate speech, racism, or harassment based on race, ethnicity, national origin, religious affiliation, sexual orientation, sex, gender, or gender identity.',
    },
    {
      title: 'Authenticity & Honesty',
      icon: Users,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
      description: 'Whether you are a traveler or a host, representation matters. Local guides must provide accurate information regarding their expertise, availability, and the nature of the experiences offered.',
    },
    {
      title: 'Safety First',
      icon: Shield,
      color: 'text-green-500',
      bg: 'bg-green-50',
      description: 'Your physical and digital safety is our priority. Never share sensitive personal information (such as passwords or full addresses) in public areas. Use our built-in location tracking and SOS features only during actual emergencies.',
    },
    {
      title: 'Constructive Communication',
      icon: MessageSquare,
      color: 'text-purple-500',
      bg: 'bg-purple-50',
      description: 'In-app messaging and community posts should remain constructive and polite. Spam, unsolicited commercial promotions, and offensive or explicit imagery will be swiftly removed.',
    },
    {
      title: 'Dispute Resolution & Fairness',
      icon: Scale,
      color: 'text-amber-500',
      bg: 'bg-amber-50',
      description: 'In the unlikely event of a disagreement between a traveler and a guide, refer to our TreTies Support Center. We commit to a fair mediation process, evaluating the terms of the booking and user conduct.',
    },
    {
      title: 'Prohibited Activities',
      icon: AlertTriangle,
      color: 'text-orange-500',
      bg: 'bg-orange-50',
      description: 'Any malicious activities, including creating fake accounts, circumventing the TreTies payment system, or engaging in illegal acts under the local jurisdiction of the destination, will result in immediate permanent bans.',
    }
  ];

  return (
    <div className="bg-white min-h-screen py-16">
      
      {/* Hero Header */}
      <div className="text-center px-4 mb-16 max-w-4xl mx-auto">
        <div className="inline-flex items-center justify-center p-3 bg-primary-100 text-primary-700 rounded-2xl mb-6">
          <Shield size={32} />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-6">
          Community Guidelines
        </h1>
        <p className="text-xl text-gray-600 leading-relaxed">
          At TreTies, we believe in breaking cultural barriers through authentic human connection. 
          To ensure a safe, respectful, and enriching environment for everyone, we ask all travelers and hosts to adhere to our core principles.
        </p>
      </div>

      {/* Guidelines Grid */}
      <div className="container-custom max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {guidelines.map((item, index) => (
            <div key={index} className="bg-gray-50 border border-gray-100 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-start">
                <div className={`shrink-0 flex items-center justify-center w-14 h-14 rounded-xl ${item.bg} ${item.color} mr-6`}>
                  <item.icon size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Conclusion / Enforcement Banner */}
        <div className="mt-20 bg-gray-900 rounded-3xl p-10 md:p-16 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-gray-900 to-gray-900"></div>
          <div className="relative z-10">
            <h2 className="text-3xl font-bold text-white mb-4">Commitment to Enforcement</h2>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto mb-8">
              We take these guidelines seriously. Violating them may result in content removal, 
              account suspension, or a permanent ban. If you see something that violates our guidelines, 
              please report it immediately using the in-app reporting tools.
            </p>
            <p className="text-sm text-gray-400 font-semibold uppercase tracking-wider">
              Last Updated: April 2026
            </p>
          </div>
        </div>
      </div>
      
    </div>
  );
}
