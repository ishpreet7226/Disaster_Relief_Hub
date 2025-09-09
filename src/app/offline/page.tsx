'use client'

import { 
  WifiIcon, 
  ExclamationTriangleIcon,
  ArrowPathIcon,
  HomeIcon
} from '@heroicons/react/24/outline'
import Link from 'next/link'

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <WifiIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h1 className="mt-6 text-3xl font-bold text-gray-900">
            You&apos;re Offline
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            No internet connection detected
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="space-y-6">
            <div className="text-center">
              <ExclamationTriangleIcon className="mx-auto h-8 w-8 text-yellow-400" />
              <h2 className="mt-2 text-lg font-medium text-gray-900">
                Limited Functionality
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Some features may not be available while offline. Cached data will be shown where possible.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <WifiIcon className="h-5 w-5 text-blue-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-blue-800">
                    Offline Features Available
                  </h3>
                  <div className="mt-2 text-sm text-blue-700">
                    <ul className="list-disc list-inside space-y-1">
                      <li>View cached emergency alerts</li>
                      <li>Access shelter information</li>
                      <li>Manage missing persons data</li>
                      <li>Basic app navigation</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
              >
                <ArrowPathIcon className="h-4 w-4 mr-2" />
                Try Again
              </button>
              
              <Link
                href="/"
                className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
              >
                <HomeIcon className="h-4 w-4 mr-2" />
                Go to Home
              </Link>
            </div>

            <div className="text-center">
              <p className="text-xs text-gray-500">
                This app works offline. Your data is stored locally and will sync when connection is restored.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Contacts - Always visible */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-sm font-medium text-red-800 mb-2">Emergency Contacts - Punjab, India</h3>
          <div className="text-sm text-red-700 space-y-1">
            <div><strong>Police:</strong> 100</div>
            <div><strong>Ambulance:</strong> 102</div>
            <div><strong>Fire:</strong> 101</div>
            <div><strong>Disaster:</strong> 108</div>
            <div><strong>Punjab Disaster:</strong> 0172-2704100</div>
          </div>
        </div>
      </div>
    </div>
  )
}
