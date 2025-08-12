'use client';

import { LucideIcon, Code, BarChart3, TrendingUp, Layout, List } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description: string;
  icon: string;
}

const iconMap: Record<string, LucideIcon> = {
  Code,
  BarChart3,
  TrendingUp,
  Layout,
  List,
};

export function PageHeader({ title, description, icon }: PageHeaderProps) {
  const IconComponent = iconMap[icon] || Code;

  return (
    <div className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center space-x-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <IconComponent className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            <p className="text-gray-600 mt-1">{description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

