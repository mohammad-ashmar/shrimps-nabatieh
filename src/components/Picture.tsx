interface PictureProps {
  /** Base name in /public/images, e.g. "grill" → grill-480.avif … */
  name: string
  widths: number[]
  sizes: string
  alt: string
  width: number
  height: number
  priority?: boolean
  className?: string
  imgClassName?: string
}

/** AVIF → WebP responsive picture with intrinsic dimensions (no layout shift). */
export function Picture({ name, widths, sizes, alt, width, height, priority, className, imgClassName }: PictureProps) {
  const set = (ext: string) => widths.map((w) => `/images/${name}-${w}.${ext} ${w}w`).join(', ')
  const largest = widths[widths.length - 1]
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={`/images/${name}-${largest}.webp`}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={imgClassName}
        draggable={false}
      />
    </picture>
  )
}
