import React, { useEffect, useRef, useState } from 'react'

export function usePlaybackUrl(file) {
  const [request, setRequest] = useState(0)
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!file) return
    const controller = new AbortController()
    fetch('/api/media/authorize/' + encodeURIComponent(file), {
      method: 'POST', credentials: 'same-origin', signal: controller.signal,
    }).then(async response => {
      if (!response.ok) throw new Error(String(response.status))
      const playback = await response.json()
      setResult({ file, request, ...playback })
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ file, request, error: error.message })
    })
    return () => controller.abort()
  }, [file, request])

  const current = result?.file === file && result.request === request ? result : null
  return { url: current?.url, expiresAt: current?.expiresAt, error: current?.error, retry: () => setRequest(value => value + 1) }
}

export function preventVideoMenu(event) {
  event.preventDefault()
}

export default function SecureVideo(props) {
  if (import.meta.env.MODE === 'pages') {
    const originalSite = 'https://lihan-motion-studio.maria053459.chatgpt.site'
    const section = props.file === 'showreel.mp4' ? '#top' : '#work'
    return <>
      <img className="detail-media" src={props.poster} alt={props.title}/>
      <div className="detail-copy">
        <a className="secondary" href={originalSite + section} target="_blank" rel="noopener noreferrer">前往原作品集观看</a>
      </div>
    </>
  }
  return <SignedVideo {...props}/>
}

function SignedVideo({ file, poster, title, quality }) {
  const { url, expiresAt, error, retry } = usePlaybackUrl(file)
  const [failed, setFailed] = useState(false)
  const position = useRef(0)

  function retryPlayback() {
    setFailed(false)
    retry()
  }

  function handleError(event) {
    position.current = event.currentTarget.currentTime || position.current
    if (Date.now() >= expiresAt) retryPlayback()
    else setFailed(true)
  }

  return <>
    <video className="detail-media" src={url} poster={poster} aria-label={[title, quality].filter(Boolean).join('，')}
      controls controlsList="nodownload" playsInline autoPlay onContextMenu={preventVideoMenu}
      onTimeUpdate={event => { if (event.currentTarget.currentTime > 0) position.current = event.currentTarget.currentTime }}
      onLoadedMetadata={event => {
        if (position.current > 0 && position.current < event.currentTarget.duration) {
          event.currentTarget.currentTime = position.current
        }
      }} onError={handleError}/>
    {(error || failed) && <div className="detail-copy" role="status">
      <p>{error === '401' || error === '403' ? '当前会话无法播放，请重新进入作品集。' : '视频暂时无法播放。'}</p>
      <button className="secondary" onClick={retryPlayback}>重试播放</button>
    </div>}
  </>
}
