'use client';
import { useState, useEffect } from 'react';
import { Shield, PhoneCall, Info, AlertTriangle } from 'lucide-react';
import api from '../../lib/api';

export default function TravelAdvisory() {
  const [country, setCountry] = useState('Nepal'); // Default for TreTies
  const [advisory, setAdvisory] = useState(null);
  const [loading, setLoading] = useState(true);

  const countries = ['Nepal', 'India', 'Thailand', 'Vietnam', 'Japan', 'Italy', 'France'];

  useEffect(() => {
    // In a real app, this hits an external API (like US State Dept or similar)
    // We mock it via our backend or generic delays
    const fetchAdvisory = async () => {
      setLoading(true);
      try {
        // Mock API call to some proxy endpoint
        // const res = await api.get(`/safety/advisories?country=${country}`);
        // setAdvisory(res.data.data);
        
        // Mock data for demo purposes specifically bounding Prompt architectures
        setTimeout(() => {
          setAdvisory({
            country,
            level: country === 'Nepal' ? 2 : 1, // 1 Normal, 2 Exercise precaution, 3 Reconsider, 4 Do Not Travel
            levelText: country === 'Nepal' ? 'Exercise increased caution' : 'Exercise normal precautions',
            tips: [
              'Be aware of your surroundings at all times.',
              'Avoid isolated areas after dark.',
              'Keep emergency contacts readily accessible.'
            ],
            emergencyNumbers: {
              police: '100',
              ambulance: '102',
              fire: '101'
            },
            embassyInfo: 'Contact your local embassy before undertaking extreme remote trekking.'
          });
          setLoading(false);
        }, 800);
      } catch (err) {
        setLoading(false);
      }
    };

    fetchAdvisory();
  }, [country]);

  const levelColors = {
    1: 'bg-green-100 text-green-800 border-green-200',
    2: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    3: 'bg-orange-100 text-orange-800 border-orange-200',
    4: 'bg-red-100 text-red-800 border-red-200'
  };

  return (
    <div className="bg-white rounded-xl shadow-subtle border border-gray-100 overflow-hidden">
      <div className="p-5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <h3 className="font-bold text-gray-900 flex items-center">
          <Shield className="w-5 h-5 mr-2 text-primary-600" />
          Travel Advisory
        </h3>
        <select 
          className="text-sm font-medium border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500 py-1.5 pl-3 pr-8"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        >
          {countries.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="p-6">
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        ) : advisory ? (
          <div>
            <div className={`px-4 py-3 rounded-lg border ${levelColors[advisory.level]} mb-6 flex items-start`}>
              {advisory.level > 2 ? <AlertTriangle className="w-5 h-5 mr-2 shrink-0 mt-0.5" /> : <Info className="w-5 h-5 mr-2 shrink-0 mt-0.5" />}
              <div>
                <span className="font-bold text-sm uppercase tracking-wide">Level {advisory.level}</span>
                <p className="font-medium mt-0.5">{advisory.levelText}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Safety Tips</h4>
                <ul className="space-y-2 text-sm text-gray-600 list-disc pl-4 marker:text-gray-300">
                  {advisory.tips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                  <li className="font-medium italic">{advisory.embassyInfo}</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center">
                  <PhoneCall className="w-4 h-4 mr-2 text-gray-400" /> Local Emergency Lines
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded border border-gray-100">
                    <span className="text-sm font-medium text-gray-600">Police</span>
                    <span className="text-lg font-bold text-gray-900">{advisory.emergencyNumbers.police}</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded border border-gray-100">
                    <span className="text-sm font-medium text-gray-600">Ambulance</span>
                    <span className="text-lg font-bold text-gray-900">{advisory.emergencyNumbers.ambulance}</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded border border-gray-100">
                    <span className="text-sm font-medium text-gray-600">Fire</span>
                    <span className="text-lg font-bold text-gray-900">{advisory.emergencyNumbers.fire}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
