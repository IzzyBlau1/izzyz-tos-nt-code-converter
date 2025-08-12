import Link from 'next/link';
import { Code, BarChart3, TrendingUp, Layout, List, ArrowRight } from 'lucide-react';

export default function Home() {
  const tools = [
    {
      name: 'ThinkScript Converter',
      description: 'Convert ThinkOrSwim indicators to NinjaTrader with real-time modification',
      icon: Code,
      href: '/tools/thinkorswim/converter',
      category: 'ThinkOrSwim'
    },
    {
      name: 'Market Scanner',
      description: 'Advanced market scanning tools for ThinkOrSwim',
      icon: BarChart3,
      href: '/tools/thinkorswim/scanners',
      category: 'ThinkOrSwim'
    },
    {
      name: 'Momentum Scanner',
      description: 'Find high-momentum stocks and opportunities',
      icon: TrendingUp,
      href: '/tools/thinkorswim/scanners',
      category: 'ThinkOrSwim'
    },
    {
      name: 'Custom Indicators',
      description: 'Professional trading indicators for ThinkOrSwim',
      icon: TrendingUp,
      href: '/tools/thinkorswim/indicators',
      category: 'ThinkOrSwim'
    },
    {
      name: 'Trading Workspaces',
      description: 'Pre-built trading layouts and configurations',
      icon: Layout,
      href: '/tools/thinkorswim/workspaces',
      category: 'ThinkOrSwim'
    },
    {
      name: 'Watchlist Columns',
      description: 'Custom watchlist columns for enhanced analysis',
      icon: List,
      href: '/tools/thinkorswim/watchlists',
      category: 'ThinkOrSwim'
    }
  ];

  const ninjaTraderTools = [
    {
      name: 'NinjaScript Converter',
      description: 'Convert indicators from other platforms to NinjaTrader',
      icon: Code,
      href: '/tools/ninjatrader/converter',
      category: 'NinjaTrader'
    },
    {
      name: 'Market Scanner',
      description: 'Advanced market scanning tools for NinjaTrader',
      icon: BarChart3,
      href: '/tools/ninjatrader/scanners',
      category: 'NinjaTrader'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Izzy&apos;z Trading Tools
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Professional trading tools for ThinkOrSwim and NinjaTrader. 
              Convert indicators, scan markets, and enhance your trading workflow.
            </p>
            <div className="flex justify-center space-x-4">
              <Link 
                href="/pricing"
                className="bg-blue-600 text-white px-6 py-3 rounded-md font-medium hover:bg-blue-700 transition-colors"
              >
                View Pricing
              </Link>
              <Link 
                href="/tools/thinkorswim/converter"
                className="border border-gray-300 text-gray-700 px-6 py-3 rounded-md font-medium hover:bg-gray-50 transition-colors"
              >
                Try Converter
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Tools Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* ThinkOrSwim Tools */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">ThinkOrSwim Tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool) => {
              const IconComponent = tool.icon;
              return (
                <Link
                  key={tool.name}
                  href={tool.href}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <IconComponent className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">{tool.name}</h3>
                  </div>
                  <p className="text-gray-600 mb-4">{tool.description}</p>
                  <div className="flex items-center text-blue-600 text-sm font-medium">
                    Get Started
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* NinjaTrader Tools */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">NinjaTrader Tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ninjaTraderTools.map((tool) => {
              const IconComponent = tool.icon;
              return (
                <Link
                  key={tool.name}
                  href={tool.href}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <IconComponent className="w-5 h-5 text-green-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">{tool.name}</h3>
                  </div>
                  <p className="text-gray-600 mb-4">{tool.description}</p>
                  <div className="flex items-center text-green-600 text-sm font-medium">
                    Get Started
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-blue-600 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">
            Ready to Enhance Your Trading?
          </h3>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Join thousands of traders who use Izzy&apos;z Trading Tools to improve their 
            market analysis and trading performance.
          </p>
          <Link 
            href="/pricing"
            className="bg-white text-blue-600 px-8 py-3 rounded-md font-medium hover:bg-gray-100 transition-colors"
          >
            View Pricing Plans
          </Link>
        </div>
      </div>
    </div>
  );
}
