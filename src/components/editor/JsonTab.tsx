import React, { useEffect, useId, useRef, useState } from 'react'
import { Check, Copy, Download, FileJson, RefreshCw, Upload } from 'lucide-react'
import { exportResumeJson, parseResumeWithWarnings, readResumeJsonFile } from '../../utils/resume'
import type { TabProps } from './shared'

export const JsonTab: React.FC<TabProps> = ({ data, onChange }) => {
  const [text, setText] = useState(() => JSON.stringify(data, null, 2))
  const [error, setError] = useState<string | null>(null)
  const [warnings, setWarnings] = useState<string[]>([])
  const [status, setStatus] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const statusTimerRef = useRef<number | null>(null)
  const copyTimerRef = useRef<number | null>(null)
  const textareaId = useId()

  useEffect(() => {
    if (document.activeElement !== textareaRef.current) {
      setText(JSON.stringify(data, null, 2))
      setError(null)
    }
  }, [data])

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current)
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const flashStatus = (msg: string) => {
    if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current)
    setStatus(msg)
    statusTimerRef.current = window.setTimeout(() => {
      setStatus(null)
      statusTimerRef.current = null
    }, 2500)
  }

  const handleApply = () => {
    setError(null)
    setWarnings([])
    try {
      const result = parseResumeWithWarnings(JSON.parse(text))
      if (!result.data) {
        setError('JSON inválido: certifique-se de manter a estrutura com "personalInfo".')
        return
      }
      onChange(result.data)
      setWarnings(result.warnings)
      setText(JSON.stringify(result.data, null, 2))
      flashStatus(
        result.warnings.length > 0
          ? 'JSON aplicado com ajustes automáticos.'
          : 'JSON aplicado ao currículo!'
      )
    } catch (err) {
      setError(err instanceof Error ? `Erro de sintaxe: ${err.message}` : 'JSON inválido.')
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
      setCopied(true)
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
        copyTimerRef.current = null
      }, 2000)
    } catch {
      setError('Não foi possível copiar para a área de transferência.')
    }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const result = await readResumeJsonFile(file)
      setError(null)
      onChange(result.data)
      setWarnings(result.warnings)
      setText(JSON.stringify(result.data, null, 2))
      flashStatus(
        result.warnings.length > 0
          ? 'Arquivo JSON importado com ajustes automáticos.'
          : 'Arquivo JSON importado!'
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao ler o arquivo JSON.')
    }
  }

  const handleSync = () => {
    setError(null)
    setText(JSON.stringify(data, null, 2))
    flashStatus('JSON atualizado com o formulário.')
  }

  const actionBtn =
    'flex items-center gap-1.5 text-xs bg-white dark:bg-slate-800 hover:bg-violet-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors font-medium'

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-600 dark:text-slate-400">
        Cole, edite, copie, importe ou exporte os dados completos do currículo em formato JSON.
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={handleApply}
          className="flex items-center gap-1.5 text-xs bg-violet-500 hover:bg-violet-600 text-white px-3 py-1.5 rounded-lg font-semibold transition-colors shadow-sm"
        >
          <FileJson className="w-3.5 h-3.5" /> Aplicar JSON
        </button>
        <button type="button" onClick={handleCopy} className={actionBtn}>
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          {copied ? 'Copiado!' : 'Copiar'}
        </button>
        <button type="button" onClick={() => exportResumeJson(data)} className={actionBtn}>
          <Download className="w-3.5 h-3.5" /> Exportar .json
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={actionBtn}
        >
          <Upload className="w-3.5 h-3.5" /> Importar .json
        </button>
        <button
          type="button"
          onClick={handleSync}
          className={actionBtn}
          title="Recarregar JSON atual do formulário"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Atualizar
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImport}
          className="hidden"
          aria-label="Importar arquivo JSON"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-lg px-3 py-2"
        >
          {error}
        </p>
      )}
      {status && (
        <output className="block text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-lg px-3 py-2">
          {status}
        </output>
      )}
      {warnings.length > 0 && (
        <output className="block text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-500/40 rounded-lg px-3 py-2 space-y-1">
          <div className="flex items-center justify-between gap-2 font-semibold">
            <span>Avisos na importação ({warnings.length}):</span>
            <button
              type="button"
              onClick={() => setWarnings([])}
              className="text-[11px] underline hover:opacity-80"
            >
              Fechar
            </button>
          </div>
          <ul className="list-disc pl-4 space-y-0.5">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </output>
      )}

      <div>
        <label htmlFor={textareaId} className="sr-only">
          Editor de JSON do currículo
        </label>
        <textarea
          ref={textareaRef}
          id={textareaId}
          data-native-undo="true"
          rows={12}
          spellCheck={false}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-500 leading-relaxed"
          placeholder='{ "personalInfo": { ... } }'
        />
      </div>
    </div>
  )
}
