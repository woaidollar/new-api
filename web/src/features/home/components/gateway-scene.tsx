import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { useTranslation } from 'react-i18next'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type HomeScene = 'code' | 'image' | 'video'
const scenes: HomeScene[] = ['code', 'image', 'video']

export function GatewayScene(props: {
  baseUrl: string
  model: string
  scene: HomeScene
  onSceneChange: (scene: HomeScene) => void
  onVisibleSceneChange: (scene: HomeScene) => void
  onPause: (paused: boolean) => void
  reducedMotion: boolean
}) {
  const { t } = useTranslation()
  const onVisibleSceneChange = props.onVisibleSceneChange
  const stage = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const position = useRef(scenes.indexOf(props.scene))
  const visibleScene = useRef(props.scene)
  const [activeScene, setActiveScene] = useState(props.scene)

  useLayoutEffect(() => {
    const panels = stage.current?.querySelectorAll<HTMLElement>('[data-scene]')
    if (!panels) return
    const mobile = window.matchMedia('(max-width: 900px)')
    let frame = 0
    const start = position.current
    const nearest = Math.round(start)
    const offset = (((scenes.indexOf(props.scene) - nearest) % 3) + 3) % 3
    const target = nearest + (offset > 1.5 ? offset - 3 : offset)
    const started = performance.now()
    const layout = (next: number) => {
      position.current = next
      panels.forEach((panel, index) => {
        const wrapped = (((index - next) % 3) + 3) % 3
        const distance = wrapped > 1.5 ? wrapped - 3 : wrapped
        const depth = Math.abs(distance)
        const flat = mobile.matches || props.reducedMotion
        panel.style.transform = flat
          ? 'none'
          : `translateX(${distance * 58}%) translateZ(${-depth * 320}px) rotateY(${-distance * 42}deg)`
        panel.style.filter =
          flat || depth <= 0.03
            ? 'none'
            : `blur(${Math.min(depth, 1) * 3}px) brightness(${1 - Math.min(depth, 1) * 0.45})`
        panel.style.opacity = String(
          flat
            ? Number(depth < 0.5)
            : Math.max(0, 1 - depth * (distance < 0 ? 1.4 : 0.62))
        )
        panel.style.visibility =
          depth > (flat ? 0.5 : 1.3) ? 'hidden' : 'visible'
        panel.style.zIndex = String(10 - Math.round(depth * 3))
        panel.style.pointerEvents = depth < 0.5 ? 'auto' : 'none'
      })
      const nextScene = scenes[((Math.round(next) % 3) + 3) % 3]
      if (visibleScene.current !== nextScene) {
        visibleScene.current = nextScene
        setActiveScene(nextScene)
        onVisibleSceneChange(nextScene)
      }
    }
    const animate = (now: number) => {
      const progress = Math.min(1, (now - started) / 1100)
      const eased =
        progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
      layout(start + (target - start) * eased)
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    const settle = () => {
      cancelAnimationFrame(frame)
      layout(target)
    }
    if (mobile.matches || props.reducedMotion || start === target) settle()
    else frame = requestAnimationFrame(animate)
    mobile.addEventListener('change', settle)
    return () => {
      cancelAnimationFrame(frame)
      mobile.removeEventListener('change', settle)
    }
  }, [props.scene, props.reducedMotion, onVisibleSceneChange])

  useEffect(() => {
    const element = video.current
    if (!element) return
    const update = () => {
      if (activeScene === 'video' && !props.reducedMotion && !document.hidden) {
        void element.play().catch(() => {})
      } else element.pause()
    }
    if (activeScene === 'video') element.currentTime = 0
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      element.pause()
      document.removeEventListener('visibilitychange', update)
    }
  }, [activeScene, props.reducedMotion])
  const lines = [
    <Fragment key='import'>
      <b>import</b> OpenAI <b>from</b> <em>"openai"</em>;
    </Fragment>,
    <Fragment key='blank'>&nbsp;</Fragment>,
    <Fragment key='client'>
      <b>const</b> client = <b>new</b> OpenAI({'{'}
    </Fragment>,
    <Fragment key='base-url'>
      {' '}
      baseURL: <em>{JSON.stringify(props.baseUrl)}</em>,
    </Fragment>,
    <Fragment key='api-key'> apiKey: process.env.API_KEY,</Fragment>,
    <Fragment key='close-client'>{'}'});</Fragment>,
    <span key='comment' className='gateway-code-comment'>
      // Planner → Coder → Reviewer → Tester
    </span>,
    <Fragment key='response'>
      <b>const</b> response = <b>await</b> client.responses.create({'{'}
    </Fragment>,
    <Fragment key='model'>
      {' '}
      model: <em>{JSON.stringify(props.model)}</em>,
    </Fragment>,
    <Fragment key='input'>
      {' '}
      input: <em>"Hello, world!"</em>
    </Fragment>,
    <Fragment key='close-request'>{'}'});</Fragment>,
  ]
  return (
    <Tabs
      value={activeScene}
      onValueChange={(value) => props.onSceneChange(value as HomeScene)}
      className='gateway-scene'
    >
      <div
        ref={stage}
        className='gateway-scene-stage'
        onMouseEnter={() => props.onPause(true)}
        onMouseLeave={() => props.onPause(false)}
      >
        <TabsContent
          keepMounted
          value='code'
          data-scene='code'
          data-current={activeScene === 'code'}
          aria-hidden={activeScene !== 'code'}
          className='gateway-scene-panel'
        >
          <div className='gateway-window-bar'>
            <span className='gateway-window-dots'>
              <i />
              <i />
              <i />
            </span>
            <span>01 · MULTI-AGENT CODING</span>
            <span className='gateway-window-chip'>{props.model}</span>
          </div>
          <div className='gateway-face-body'>
            <div className='gateway-code-grid'>
              <div className='gateway-agents'>
                <div className='done'>
                  Planner<span>✓ {t('4 tasks planned')}</span>
                </div>
                <div className='running'>
                  Coder<span>● {t('Writing route.ts')}</span>
                </div>
                <div>
                  Reviewer<span>○ {t('Queued')}</span>
                </div>
                <div>
                  Tester<span>○ {t('Queued')}</span>
                </div>
              </div>
              <div
                className='gateway-editor'
                aria-label={t('Integration preview')}
              >
                {lines.map((line, i) => (
                  <div
                    key={line.key}
                    className='gateway-code-line'
                    style={{ '--line-index': i } as CSSProperties}
                  >
                    <i>{i + 1}</i>
                    <code>{line}</code>
                  </div>
                ))}
              </div>
              <div className='gateway-terminal-line'>
                <code>$ node app.mjs</code>
                <br />
                <span>›</span> {t('Integration preview')}
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent
          keepMounted
          value='image'
          data-scene='image'
          data-current={activeScene === 'image'}
          aria-hidden={activeScene !== 'image'}
          className='gateway-scene-panel'
        >
          <div className='gateway-window-bar'>
            <span className='gateway-window-dots'>
              <i />
              <i />
              <i />
            </span>
            <span>02 · PROMPT TO IMAGE</span>
            <span className='gateway-window-chip'>IMAGE GENERATION</span>
          </div>
          <div className='gateway-face-body'>
            <div className='gateway-prompt'>
              <span>PROMPT</span>
              <p>
                {t(
                  'Nature rendered in character particles, night, high contrast, ASCII art'
                )}
              </p>
              <span className='gateway-generate'>{t('Generate')}</span>
            </div>
            <div className='gateway-art-grid'>
              {[4, 3, 1, 2].map((n, i) => (
                <figure key={n} style={{ '--line-index': i } as CSSProperties}>
                  <img
                    src={
                      activeScene === 'image'
                        ? `/home-scenes/image-${n}.webp`
                        : undefined
                    }
                    alt={t('Integration preview')}
                    loading='lazy'
                  />
                  <figcaption>#{i + 1} · 1024²</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </TabsContent>
        <TabsContent
          keepMounted
          value='video'
          data-scene='video'
          data-current={activeScene === 'video'}
          aria-hidden={activeScene !== 'video'}
          className='gateway-scene-panel'
        >
          <div className='gateway-window-bar'>
            <span className='gateway-window-dots'>
              <i />
              <i />
              <i />
            </span>
            <span>03 · PROMPT TO VIDEO</span>
            <span className='gateway-window-chip'>VIDEO GENERATION</span>
          </div>
          <div className='gateway-face-body'>
            <div className='gateway-prompt'>
              <span>PROMPT</span>
              <p>{t('Pink roses, character-particle texture, slow push-in')}</p>
              <span className='gateway-generate'>{t('Generate')}</span>
            </div>
            <div className='gateway-motion'>
              <video
                ref={video}
                src={
                  activeScene === 'video'
                    ? '/home-scenes/bg-video.mp4'
                    : undefined
                }
                poster={
                  activeScene === 'video'
                    ? '/home-scenes/bg-video.webp'
                    : undefined
                }
                muted
                loop
                playsInline
                preload='none'
                aria-label={t('Integration preview')}
              />
              <span className='gateway-rec'>
                <i /> REC · 720p · 5s
              </span>
            </div>
            <div className='gateway-timeline'>
              <span>00:00</span>
              <div>
                <i />
              </div>
              <span>00:05</span>
            </div>
          </div>
        </TabsContent>
      </div>
      <TabsList
        className='gateway-scene-tabs'
        onMouseEnter={() => props.onPause(true)}
        onMouseLeave={() => props.onPause(false)}
        aria-label={t('Integration preview')}
      >
        <TabsTrigger value='code'>
          <span>01</span>
          {t('Coding')}
        </TabsTrigger>
        <TabsTrigger value='image'>
          <span>02</span>
          {t('Image generation')}
        </TabsTrigger>
        <TabsTrigger value='video'>
          <span>03</span>
          {t('Video generation')}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
