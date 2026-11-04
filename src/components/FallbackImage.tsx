'use client'

import { useState } from 'react'

interface Props {
  src: string
  alt: string
  className?: string
}

export default function FallbackImage({ src, alt, className = '' }: Props) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return <div aria-label={alt} className={`${className} bg-[#002147]`} />
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  )
}
