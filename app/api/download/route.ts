import { spawn } from 'child_process'
import ytdl from 'ytdl-core'

function nodeToWebStream(nodeStream: NodeJS.ReadableStream): ReadableStream {
  return new ReadableStream({
    start(controller) {
      nodeStream.on('data', (chunk) => controller.enqueue(chunk))
      nodeStream.on('end', () => controller.close())
      nodeStream.on('error', (err) => controller.error(err))
    }
  })
}

export async function POST(request: Request) {
  try {
    const { url } = await request.json()
    if (!url) {
      return new Response(JSON.stringify({ error: 'missing url' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const args = ['-f', 'best', '-o', '-', url]
    const yt = spawn('yt-dlp', args, { stdio: ['ignore', 'pipe', 'inherit'] })

    return new Response(nodeToWebStream(yt.stdout), {
      headers: {
        'Content-Disposition': `attachment; filename="video.mp4"`,
        'Content-Type': 'video/mp4'
      }
    })
  } catch (err: any) {
    console.error('Download error:', err)
    return new Response(
      JSON.stringify({ error: 'internal error', details: String(err) }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  }
}
