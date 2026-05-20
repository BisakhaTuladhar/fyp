'use client';
import React from 'react';
import { 
  ClipboardCheck, 
  Code2, 
  ShieldCheck, 
  Rocket, 
  Calendar, 
  Milestone,
  CheckCircle2
} from 'lucide-react';

const sprints = [
  {
    phase: "Sprint 1-4: Foundation & Core",
    items: [
      "Technology Selection & Project Scaffolding",
      "User Authentication (JWT + bcrypt)",
      "GuideProfile & Geospatial Search API",
      "Booking Lifecycle Implementation"
    ],
    icon: <ClipboardCheck className="w-6 h-6 text-pink-500" />,
    status: "Completed",
    date: "Sept - Nov 2025"
  },
  {
    phase: "Sprint 5-8: Payments & Social",
    items: [
      "Khalti & eSewa Gateway Integration",
      "Admin Dashboard & Analytics Services",
      "Real-time Messaging (Socket.io)",
      "Cultural Feed & Content Moderation"
    ],
    icon: <Code2 className="w-6 h-6 text-pink-600" />,
    status: "Completed",
    date: "Dec - Jan 2026"
  },
  {
    phase: "Sprint 9-10: Intelligence & Safety",
    items: [
      "AI Recommendation Infrastructure",
      "Safety Center & SOS Alert System",
      "Cultural Story Capsules (Heritage Archive)",
      "Advisory & Embassy Information Integration"
    ],
    icon: <ShieldCheck className="w-6 h-6 text-pink-700" />,
    status: "Completed",
    date: "Feb 2026"
  },
  {
    phase: "Sprint 11-12: Advanced Modules & QA",
    items: [
      "In-Chat Real-time Translation",
      "Travel Groups & Community Challenges",
      "100% Pass Rate Regression Testing",
      "Multi-Platform Production Deployment"
    ],
    icon: <Rocket className="w-6 h-6 text-pink-800" />,
    status: "Completed",
    date: "Mar - Apr 2026"
  }
];

export default function MethodologyPage() {
  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
          Development <span className="text-pink-600">Methodology</span>
        </h1>
        <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
          TreTies was built using an <span className="font-semibold italic text-pink-600">Agile (Scrum)</span> approach, organized into 12 two-week iterations focused on incremental delivery and continuous quality assurance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
        {/* Decorative Line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-pink-100 hidden md:block"></div>

        {sprints.map((sprint, idx) => (
          <div 
            key={idx} 
            className={`relative p-8 bg-white rounded-2xl shadow-xl border border-pink-50 hover:shadow-2xl transition-all duration-300 ${
              idx % 2 === 0 ? 'md:mr-8 md:text-right' : 'md:ml-8 mt-8 md:mt-12'
            }`}
          >
            <div className={`flex items-center mb-4 ${idx % 2 === 0 ? 'md:justify-end' : ''}`}>
              <div className="p-3 bg-pink-50 rounded-lg mr-4 md:mr-0 md:ml-4 flex items-center justify-center">
                {sprint.icon}
              </div>
              <div className={`order-first flex flex-col ${idx % 2 === 0 ? 'md:mr-4' : 'ml-4'}`}>
                <span className="text-sm font-bold text-pink-600 uppercase tracking-wider flex items-center">
                  <Calendar className="w-4 h-4 mr-2" /> {sprint.date}
                </span>
                <h3 className="text-xl font-bold text-gray-900">{sprint.phase}</h3>
              </div>
            </div>

            <ul className={`space-y-3 ${idx % 2 === 0 ? 'md:list-none' : ''}`}>
              {sprint.items.map((item, i) => (
                <li key={i} className={`flex items-center text-gray-600 ${idx % 2 === 0 ? 'md:justify-end' : ''}`}>
                  {idx % 2 !== 0 && <CheckCircle2 className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />}
                  <span className="text-base">{item}</span>
                  {idx % 2 === 0 && <CheckCircle2 className="w-4 h-4 text-green-500 ml-2 flex-shrink-0" />}
                </li>
              ))}
            </ul>

            <div className={`mt-6 flex items-center ${idx % 2 === 0 ? 'md:justify-end' : ''}`}>
              <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
                {sprint.status}
              </span>
            </div>
            
            {/* Connector Dot */}
            <div className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-pink-600 rounded-full border-4 border-white hidden md:block ${
              idx % 2 === 0 ? '-right-10' : '-left-10'
            }`}></div>
          </div>
        ))}
      </div>

      {/* Methodology Highlight */}
      <div className="mt-20 p-8 bg-gradient-to-br from-beige-50 to-pink-50 rounded-3xl border border-pink-100">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="md:w-1/3">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-pink-200 mx-auto">
              <Milestone className="w-12 h-12 text-pink-600" />
            </div>
          </div>
          <div className="md:w-2/3 text-center md:text-left">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Why Agile Scrum?</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Scrum was chosen to handle modern requirement evolution. During development, critical modules like <span className="font-semibold italic text-pink-600">Story Capsules</span> and <span className="font-semibold italic text-pink-600">Travel Groups</span> were identified and integrated mid-journey without architecture regression.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-white/60 rounded-xl"><div className="font-bold text-pink-600">12</div><div className="text-xs text-gray-500">Sprints</div></div>
              <div className="p-3 bg-white/60 rounded-xl"><div className="font-bold text-pink-600">100</div><div className="text-xs text-gray-500">Test Cases</div></div>
              <div className="p-3 bg-white/60 rounded-xl"><div className="font-bold text-pink-600">60+</div><div className="text-xs text-gray-500">API Routes</div></div>
              <div className="p-3 bg-white/60 rounded-xl"><div className="font-bold text-pink-600">1</div><div className="text-xs text-gray-500">Unified App</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
