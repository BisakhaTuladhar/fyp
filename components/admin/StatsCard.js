'use client';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function StatsCard({ title, value, icon: Icon, trend, trendValue, colorClass = "text-primary-600", bgClass = "bg-primary-50" }) {
  const isPositive = trend === 'up';
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 flex flex-col h-full hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-gray-900/50 transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</h3>
        <div className={`p-2 rounded-lg ${bgClass} dark:bg-opacity-20`}>
          <Icon className={`w-5 h-5 ${colorClass}`} />
        </div>
      </div>
      
      <div className="mt-auto">
        <p className="text-3xl font-black text-gray-900 dark:text-white">{value}</p>
        
        {trend && (
          <div className="flex items-center mt-2 text-sm">
            <span className={`flex items-center font-bold ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {isPositive ? <ArrowUpRight className="w-4 h-4 mr-0.5" /> : <ArrowDownRight className="w-4 h-4 mr-0.5" />}
              {trendValue}
            </span>
            <span className="text-gray-400 dark:text-gray-500 ml-2">vs last month</span>
          </div>
        )}
      </div>
    </div>
  );
}
