import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ResumeData } from '../types/resume'
import { normalizeHexColor } from '../utils/resume'
import { PreviewTemplates } from './preview/PreviewTemplates'
import { FONT_SIZE_MAP, FONT_STYLE_MAP, SPACING_MAP } from './preview/shared'

interface ResumePreviewProps {
  data: ResumeData
  onPagesChange?: (pages: number) => void
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ data, onPagesChange }) => {
  const theme = {
    ...data.theme,
    primaryColor: normalizeHexColor(data.theme.primaryColor),
  }

  const paperRef = useRef<HTMLDivElement>(null)
  const onPagesChangeRef = useRef(onPagesChange)
  const [pageMetrics, setPageMetrics] = useState({ pages: 1, pageHeightPx: 0 })

  useEffect(() => {
    onPagesChangeRef.current = onPagesChange
  }, [onPagesChange])

  const measure = useCallback(() => {
    const el = paperRef.current
    if (!el || el.clientWidth === 0) return

    const a4HeightPx = el.clientWidth * (297 / 210)
    const pages = Math.max(1, Math.ceil((el.scrollHeight - 4) / a4HeightPx))
    setPageMetrics((prev) =>
      prev.pages === pages && Math.abs(prev.pageHeightPx - a4HeightPx) < 0.5
        ? prev
        : { pages, pageHeightPx: a4HeightPx }
    )
    onPagesChangeRef.current?.(pages)
  }, [])

  // ResizeObserver estável: criado uma única vez e só desconectado no unmount
  useEffect(() => {
    const el = paperRef.current
    if (!el) return
    const observer = new ResizeObserver(measure)
    observer.observe(el)

    let cancelled = false
    document.fonts?.ready
      .then(() => {
        if (!cancelled) measure()
      })
      .catch(() => {})

    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [measure])

  // Recalcula imediatamente após alterações de dados/estilo sem recriar o observer
  useLayoutEffect(() => {
    measure()
  }, [data, measure])

  const spacing = SPACING_MAP[theme.density || 'normal']
  const fontStyle = FONT_STYLE_MAP[theme.fontFamily || 'sans']
  const fontSizeClass = FONT_SIZE_MAP[theme.fontSize || 'base']

  const renderPageBreakOverlays = () => {
    if (pageMetrics.pages <= 1 || pageMetrics.pageHeightPx <= 0) return null
    const breaks = Array.from({ length: pageMetrics.pages - 1 }, (_, i) => i + 1)
    return breaks.map((pageIndex) => (
      <div
        key={`page-break-${pageIndex}`}
        aria-hidden="true"
        className="no-print pointer-events-none absolute left-0 right-0 z-20 flex items-center justify-center"
        style={{
          top: `${pageIndex * pageMetrics.pageHeightPx}px`,
          transform: 'translateY(-50%)',
          height: '24px',
          background:
            'linear-gradient(to bottom, rgba(245, 243, 255, 0.92), rgba(237, 233, 254, 0.98), rgba(245, 243, 255, 0.92))',
          borderTop: '1px dashed rgba(139, 92, 246, 0.45)',
          borderBottom: '1px dashed rgba(139, 92, 246, 0.45)',
          boxShadow: 'inset 0 2px 6px rgba(109, 40, 217, 0.08)',
        }}
      >
        <span className="px-3 py-0.5 rounded-full bg-white/95 border border-violet-200 text-[10px] font-semibold text-violet-700 shadow-xs">
          Quebra de página • Página {pageIndex} → {pageIndex + 1}
        </span>
      </div>
    ))
  }

  return (
    <div
      ref={paperRef}
      id="resume-to-print"
      className={`resume-paper text-slate-800 ${fontStyle} ${fontSizeClass} ${spacing.lineHeight} bg-white transition-all`}
    >
      <PreviewTemplates data={data} theme={theme} spacing={spacing} />
      {renderPageBreakOverlays()}
    </div>
  )
}
