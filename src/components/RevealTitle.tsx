import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/** Titular que se revela línea por línea al entrar en pantalla. */
export default function RevealTitle({ text, id, as: Tag = 'h2' }: { text: string; id?: string; as?: 'h1' | 'h2' }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const [lines, setLines] = useState<number[]>([])
  const [shown, setShown] = useState(false)
  const words = text.split(' ')

  useLayoutEffect(() => {
    const measure = () => {
      const spans = ref.current?.querySelectorAll<HTMLElement>('[data-w]')
      if (!spans) return
      const tops = [...new Set([...spans].map((s) => s.offsetTop))].sort((a, b) => a - b)
      setLines([...spans].map((s) => tops.indexOf(s.offsetTop)))
    }
    measure()
    addEventListener('resize', measure)
    return () => removeEventListener('resize', measure)
  }, [text])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect() } }, { rootMargin: '0px 0px -10% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag ref={ref} id={id} className="reveal" data-shown={shown}>
      {words.map((w, i) => (
        <span key={i}>
          <span className="reveal__w" data-w>
            <span style={{ '--l': lines[i] ?? 0 } as React.CSSProperties}>{w}</span>
          </span>{' '}
        </span>
      ))}
    </Tag>
  )
}
