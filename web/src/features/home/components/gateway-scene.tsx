import { Fragment, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type HomeScene = 'code' | 'image' | 'video'

export function GatewayScene(props: {
  baseUrl: string
  model: string
  scene: HomeScene
  onSceneChange: (scene: HomeScene) => void
  onPause: (paused: boolean) => void
  reducedMotion: boolean
}) {
  const { t } = useTranslation()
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
      value={props.scene}
      onValueChange={(value) => props.onSceneChange(value as HomeScene)}
      className='gateway-scene'
    >
      <TabsContent value='code' className='gateway-scene-panel'>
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
      <TabsContent value='image' className='gateway-scene-panel'>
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
                  src={`/home-scenes/image-${n}.webp`}
                  alt={t('Integration preview')}
                  loading='lazy'
                />
                <figcaption>#{i + 1} · 1024²</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </TabsContent>
      <TabsContent value='video' className='gateway-scene-panel'>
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
              src='/home-scenes/bg-video.mp4'
              poster='/home-scenes/bg-video.webp'
              autoPlay={!props.reducedMotion}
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
