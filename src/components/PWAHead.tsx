'use client'

import { useEffect } from 'react'

export default function PWAHead() {
  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered successfully:', registration.scope)
        })
        .catch((error) => {
          console.log('Service Worker registration failed:', error)
        })
    }

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  return (
    <>
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
      <meta name="theme-color" content="#0ea5e9" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content="ReliefHub" />
      <meta name="msapplication-TileColor" content="#0ea5e9" />
      <meta name="msapplication-tap-highlight" content="no" />
      
      {/* Apple Touch Icons */}
      <link rel="apple-touch-icon" href="/icons/icon-152x152.svg" />
      <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.svg" />
      <link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-192x192.svg" />
      
      {/* Favicon */}
      <link rel="icon" type="image/svg+xml" sizes="32x32" href="/icons/icon-32x32.svg" />
      <link rel="icon" type="image/svg+xml" sizes="16x16" href="/icons/icon-16x16.svg" />
      
      {/* Splash screens for iOS */}
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <link rel="apple-touch-startup-image" href="/icons/icon-512x512.svg" />
    </>
  )
}
