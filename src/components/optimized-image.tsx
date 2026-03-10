import Image from 'next/image'
import { ComponentProps } from 'react'

type ImageProps = Omit<ComponentProps<typeof Image>, 'src'> & {
  src: string
  alt: string
  fallback?: string
}

export function OptimizedImage({ src, alt, fallback = '/placeholder.png', ...props }: ImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      loading="lazy"
      placeholder="blur"
      blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
      onError={(e) => {
        const target = e.target as HTMLImageElement
        target.src = fallback
      }}
      {...props}
    />
  )
}
