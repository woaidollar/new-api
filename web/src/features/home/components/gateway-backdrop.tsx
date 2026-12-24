import { useEffect, useRef } from 'react'

import type { HomeScene } from './gateway-scene'

export function GatewayBackdrop(props: {
  scene: HomeScene
  reducedMotion: boolean
}) {
  const video = useRef<HTMLVideoElement>(null)
  const ascii = useRef<HTMLPreElement>(null)
  useEffect(() => {
    const element = ascii.current
    if (!element) return
    let frame = 0
    let last = 0
    let visible = true
    let width = 0
    let height = 0
    let angles = new Float32Array(0)
    let attenuation = new Float32Array(0)
    let phase = 0
    let needsPaint = true
    const observer = new ResizeObserver(([entry]) => {
      const columns = Math.ceil(entry.contentRect.width / 6)
      const rows = Math.ceil(entry.contentRect.height / 11.5)
      if (columns === width && rows === height) return
      width = columns
      height = rows
      needsPaint = true
      // Only the phase changes between frames. Rebuild the spiral on resize.
      angles = new Float32Array(width * height)
      attenuation = new Float32Array(width * height)
      for (let y = 0; y < height; y++) {
        const dy = (y / height - 0.52) * 2.4 * (height / width) * 1.92
        for (let x = 0; x < width; x++) {
          const dx = (x / width - 0.66) * 2.4
          const rx = dx * 0.929 + dy * 0.371
          const ry = (-dx * 0.371 + dy * 0.929) * 2.1
          const radius = Math.hypot(rx, ry)
          const index = y * width + x
          angles[index] =
            2 * (Math.atan2(ry, rx) - 2.4 * Math.log(radius + 0.08))
          attenuation[index] = Math.exp(-radius * 1.3)
        }
      }
    })
    observer.observe(element)
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    visibility.observe(element)
    const render = (time: number) => {
      if (
        visible &&
        !document.hidden &&
        time - last > 90 &&
        width &&
        height &&
        (!props.reducedMotion || needsPaint)
      ) {
        last = time
        needsPaint = false
        const rows: string[] = []
        const chars = ' .·:;+x*#'
        for (let y = 0; y < height; y++) {
          let row = ''
          for (let x = 0; x < width; x++) {
            const index = y * width + x
            const wave = Math.cos(angles[index] - phase)
            const density =
              (Math.max(wave, 0) ** 5 * 1.5 + 0.18) * attenuation[index]
            row +=
              chars[
                Math.min(chars.length - 1, Math.floor(density * chars.length))
              ]
          }
          rows.push(row)
        }
        element.textContent = rows.join('\n')
        if (!props.reducedMotion) phase += 0.06
      }
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      visibility.disconnect()
    }
  }, [props.reducedMotion])
  useEffect(() => {
    const element = video.current
    if (!element) return
    if (props.scene === 'video') element.currentTime = 0
    let visible = true
    const updatePlayback = () => {
      if (
        props.scene === 'video' &&
        !props.reducedMotion &&
        visible &&
        !document.hidden
      ) {
        void element.play().catch(() => {
          /* The poster remains when autoplay is unavailable. */
        })
      } else {
        element.pause()
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      updatePlayback()
    })
    observer.observe(element)
    document.addEventListener('visibilitychange', updatePlayback)
    updatePlayback()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', updatePlayback)
      element.pause()
    }
  }, [props.scene, props.reducedMotion])
  return (
    <div className='gateway-backdrop' aria-hidden='true'>
      {(['code', 'image'] as const).map((scene) => (
        <img
          key={scene}
          src={
            scene === 'code' || props.scene === 'image'
              ? `/home-scenes/bg-${scene}.webp`
              : undefined
          }
          className={props.scene === scene ? 'active' : ''}
          alt=''
          fetchPriority={scene === 'code' ? 'high' : 'auto'}
        />
      ))}
      <video
        ref={video}
        src={props.scene === 'video' ? '/home-scenes/bg-video.mp4' : undefined}
        poster={
          props.scene === 'video' ? '/home-scenes/bg-video.webp' : undefined
        }
        className={props.scene === 'video' ? 'active' : ''}
        muted
        loop
        playsInline
        preload='none'
      />
      <pre ref={ascii} className='gateway-ascii' />
      <div className='gateway-scrim' />
    </div>
  )
}
