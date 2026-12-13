import { useTranslation } from 'react-i18next'
import { ArrowLeft } from 'lucide-react'
import { useJianpuHashRoute } from '@/hooks/useJianpuHashRoute'
import { useJianpuAudio } from '@/hooks/useJianpuAudio'
import { useJianpuProgress } from '@/hooks/useJianpuProgress'
import { JianpuHomeView } from './JianpuHomeView'
import { BasicsView } from './BasicsView'
import { SightReadingView } from './SightReadingView'
import { EarTrainingView } from './EarTrainingView'
import { RhythmView } from './RhythmView'
import { ProgressView } from './ProgressView'

interface JianpuAppProps {
  onBack: () => void
}

export function JianpuApp({ onBack }: JianpuAppProps) {
  const { t } = useTranslation()
  const { page, navigate } = useJianpuHashRoute()
  const audio = useJianpuAudio()
  const progress = useJianpuProgress()

  const handleBack = () => {
    if (page !== 'home') {
      navigate('home')
    } else {
      onBack()
    }
  }

  return (
    <div className="min-h-screen bg-rice-100">
      {/* 顶部栏 */}
      <div className="sticky top-0 z-50 border-b border-charcoal-900/5 bg-rice-50/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <button onClick={handleBack} className="flex h-10 w-10 items-center justify-center rounded-xl text-charcoal-700 transition hover:bg-rice-200" aria-label="back">
            <ArrowLeft size={20} />
          </button>
          <h1 className="flex-1 text-lg font-bold text-charcoal-900">{t('jianpu.common.app_title')}</h1>
        </div>
      </div>

      {/* 子页面路由 */}
      {page === 'home' && (
        <JianpuHomeView
          navigate={navigate}
          progress={progress}
          isAudioAvailable={audio.isAudioAvailable}
        />
      )}
      {page === 'basics' && <BasicsView />}
      {page === 'sight-reading' && (
        <SightReadingView onBack={() => navigate('home')} onRecord={progress.addRecord} />
      )}
      {page === 'ear-training' && (
        <EarTrainingView
          onBack={() => navigate('home')}
          onRecord={progress.addRecord}
          isAudioAvailable={audio.isAudioAvailable}
          isPlaying={audio.isPlaying}
          playNote={audio.playNote}
          stopPlayback={audio.stopPlayback}
        />
      )}
      {page === 'rhythm' && (
        <RhythmView
          onBack={() => navigate('home')}
          onRecord={progress.addRecord}
          isAudioAvailable={audio.isAudioAvailable}
          isPlaying={audio.isPlaying}
          playRhythm={audio.playRhythm}
          stopPlayback={audio.stopPlayback}
        />
      )}
      {page === 'progress' && (
        <ProgressView progress={progress} onBack={() => navigate('home')} />
      )}
    </div>
  )
}
