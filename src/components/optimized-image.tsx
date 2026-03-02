import Image from 'next/image'
import { ComponentProps } from 'react'

type ImageProps = Omit<ComponentProps<typeof Image>, 'src'> & {
  src: string
  fallback?: string
}

export function OptimizedImage({ src, fallback = '/placeholder.png', ...props }: ImageProps) {
  return (
    <Image
      src={src}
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
