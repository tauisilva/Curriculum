import React, { useRef, useState } from 'react'
import { Camera, Eye, EyeOff, Trash2 } from 'lucide-react'
import type { PhotoShape, PhotoSize } from '../../types/resume'
import { processPhotoFile } from '../../utils/resume'
import { OptionGroup } from './ui'
import type { TabProps } from './shared'

const shapeRadiusClass: Record<PhotoShape, string> = {
  circle: 'rounded-full',
  rounded: 'rounded-2xl',
  square: 'rounded-md',
}

const secondaryBtn =
  'flex items-center gap-1.5 text-xs bg-white dark:bg-slate-800 hover:bg-violet-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors'

export const PhotoUpload: React.FC<TabProps> = ({ data, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const { photo } = data.personalInfo
  const { showPhoto, photoShape, photoSize } = data.theme

  const updateTheme = <K extends keyof typeof data.theme>(key: K, value: (typeof data.theme)[K]) =>
    onChange({ ...data, theme: { ...data.theme, [key]: value } })

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError(null)
    setLoading(true)
    try {
      const dataUrl = await processPhotoFile(file)
      onChange({
        ...data,
        personalInfo: { ...data.personalInfo, photo: dataUrl },
        theme: { ...data.theme, showPhoto: true },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar a foto.')
    } finally {
      setLoading(false)
    }
  }

  const removePhoto = () => {
    setError(null)
    onChange({ ...data, personalInfo: { ...data.personalInfo, photo: '' } })
  }

  let uploadLabel = 'Enviar foto'
  if (loading) uploadLabel = 'Processando...'
  else if (photo) uploadLabel = 'Trocar'

  return (
    <div className="bg-violet-50/50 dark:bg-slate-800/60 border border-violet-200/80 dark:border-slate-700/80 rounded-xl p-3.5">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`relative w-20 h-20 shrink-0 overflow-hidden bg-white dark:bg-slate-900 border-2 border-dashed border-violet-300 dark:border-slate-600 hover:border-violet-500 flex items-center justify-center transition-colors group ${shapeRadiusClass[photoShape]}`}
          aria-label={photo ? 'Trocar foto de perfil' : 'Adicionar foto de perfil'}
        >
          {photo ? (
            <>
              <img src={photo} alt="" className="w-full h-full object-cover" />
              <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Camera className="w-5 h-5 text-white" />
              </span>
            </>
          ) : (
            <Camera
              className={`w-6 h-6 text-violet-400 group-hover:text-violet-600 ${loading ? 'animate-pulse' : ''}`}
            />
          )}
        </button>

        <div className="flex-1 min-w-0 space-y-2">
          <div>
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">Foto de Perfil (Opcional)</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug block">
              A imagem é recortada em quadrado e otimizada automaticamente. Fica salva apenas no seu
              navegador.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={loading}
              className="flex items-center gap-1.5 text-xs bg-violet-100 dark:bg-violet-500/20 hover:bg-violet-500 text-violet-700 dark:text-violet-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-violet-200 dark:border-violet-500/30 font-medium transition-colors disabled:opacity-50"
            >
              <Camera className="w-3.5 h-3.5" /> {uploadLabel}
            </button>
            {photo && (
              <>
                <button
                  type="button"
                  onClick={() => updateTheme('showPhoto', !showPhoto)}
                  className={secondaryBtn}
                  aria-pressed={!showPhoto}
                  title="Mostrar/ocultar a foto no currículo sem apagá-la"
                >
                  {showPhoto ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {showPhoto ? 'Visível' : 'Oculta'}
                </button>
                <button
                  type="button"
                  onClick={removePhoto}
                  className={`${secondaryBtn} hover:bg-rose-50 dark:hover:bg-rose-500/20 hover:text-rose-600 dark:hover:text-rose-300 hover:border-rose-200 dark:hover:border-rose-500/40`}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remover
                </button>
              </>
            )}
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
          aria-label="Arquivo da foto de perfil"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2 text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded px-2 py-1"
        >
          {error}
        </p>
      )}

      {photo && (
        <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-violet-200/70 dark:border-slate-700/70">
          <OptionGroup<PhotoShape>
            compact
            legend="Formato"
            value={photoShape}
            onChange={(v) => updateTheme('photoShape', v)}
            gridClassName="grid grid-cols-3 gap-1"
            options={[
              { value: 'circle', label: 'Círculo' },
              { value: 'rounded', label: 'Arred.' },
              { value: 'square', label: 'Quadrado' },
            ]}
          />
          <OptionGroup<PhotoSize>
            compact
            legend="Tamanho"
            value={photoSize}
            onChange={(v) => updateTheme('photoSize', v)}
            gridClassName="grid grid-cols-4 gap-1"
            options={[
              { value: 'xs', label: 'PP' },
              { value: 'small', label: 'P' },
              { value: 'medium', label: 'M' },
              { value: 'large', label: 'G' },
            ]}
          />
        </div>
      )}
    </div>
  )
}
