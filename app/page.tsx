"use client"

import { useState } from "react"

export default function VideoDownloader() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch(process.env.BACKEND_URL || "", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url })
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || "Download Failed")
      }

      const blob = await res.blob()

      const cd = res.headers.get('Content-Disposition')
      let filename = 'video.mp4'
      if (cd) {
        const match = cd.match(/filename="(.+)"/)
        if (match?.[1]) {
          filename = match[1]
        }
      }

      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = filename
      link.click()
      URL.revokeObjectURL(link.href)
    } catch (e: unknown) {
      if(e instanceof Error){
        setError(e.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-900 p-4 md:p-6">
      <div className="bg-gray-800 shadow-2xl rounded-2xl p-6 md:p-8 w-full max-w-md border border-gray-700">
        <div className="text-center mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            Video Downloader
          </h1>
          <p className="text-gray-400 text-sm md:text-base">
            Download videos from YouTube or Facebook
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
          <div className="relative">
            <input
              type="url"
              placeholder="Paste YouTube or Facebook URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              className="w-full bg-gray-700 text-white placeholder-gray-400 border border-gray-600 rounded-xl p-3 md:p-4 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            <div className="absolute right-3 top-3.5 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 md:py-4 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Downloading...</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Download</span>
              </>
            )}
          </button>
        </form>
        
        {error && (
          <div className="mt-4 p-3 bg-red-900/30 border border-red-800 rounded-lg">
            <p className="text-red-400 text-sm text-center flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </p>
          </div>
        )}
        
        <div className="mt-6 pt-6 border-t border-gray-700">
          <h2 className="text-gray-300 text-sm font-medium mb-3">How to use:</h2>
          <ol className="text-gray-400 text-xs md:text-sm space-y-2 list-decimal list-inside">
            <li>Copy the URL Facebook</li>
            <li>Paste it in the field above</li>
            <li>Click Download and wait for the process to complete</li>
          </ol>
        </div>
      </div>
    </main>
  )
}