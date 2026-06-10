import clsx from 'clsx';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string;
  height?: string;
}

export function Skeleton({ className, width = '100%', height = '100%', ...props }: SkeletonProps) {
  return (
    <div
      className={clsx('skeleton overflow-hidden rounded-2xl', className)}
      style={{ width, height }}
      {...props}
    />
  );
}
