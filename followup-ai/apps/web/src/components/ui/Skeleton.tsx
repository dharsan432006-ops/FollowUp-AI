interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div className={`animate-pulse bg-[#E7E5E4] dark:bg-[#292524] rounded-lg ${className}`} />
  )
}
