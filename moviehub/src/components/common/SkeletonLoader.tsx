import React from 'react';
import { useTheme } from '../../context/ThemeContext';

export const SkeletonBox: React.FC<{ className?: string; rounded?: string }> = ({
  className = '',
  rounded = 'rounded-xl',
}) => {
  const { tokens } = useTheme();
  return (
    <div
      style={{
        backgroundColor: tokens.surface,
        borderColor: tokens.border,
      }}
      className={`border animate-shimmer ${rounded} ${className}`}
    />
  );
};

export const BentoSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 w-full animate-pulse">
      {/* Hero Banner Skeleton */}
      <div className="w-full h-80 sm:h-96 rounded-[24px] overflow-hidden relative p-6 flex flex-col justify-end">
        <SkeletonBox className="absolute inset-0 rounded-[24px]" />
        <div className="relative z-10 space-y-3 max-w-md">
          <SkeletonBox className="h-4 w-24" />
          <SkeletonBox className="h-10 w-3/4" />
          <SkeletonBox className="h-4 w-full" />
          <div className="flex gap-3 pt-2">
            <SkeletonBox className="h-10 w-28 rounded-full" />
            <SkeletonBox className="h-10 w-32 rounded-full" />
          </div>
        </div>
      </div>

      {/* Row Skeleton */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <SkeletonBox className="h-6 w-36" />
          <SkeletonBox className="h-4 w-16" />
        </div>
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-40 sm:w-48 flex-shrink-0 space-y-2">
              <SkeletonBox className="w-full aspect-[2/3] rounded-[18px]" />
              <SkeletonBox className="h-4 w-3/4" />
              <SkeletonBox className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ListSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="space-y-3 w-full">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-4 p-3 rounded-[20px] border border-transparent">
          <SkeletonBox className="w-20 aspect-[2/3] rounded-[14px] flex-shrink-0" />
          <div className="flex-1 space-y-2.5 py-1">
            <SkeletonBox className="h-3 w-20" />
            <SkeletonBox className="h-5 w-3/4" />
            <SkeletonBox className="h-3 w-1/3" />
            <SkeletonBox className="h-2 w-full mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const MovieDetailsSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 w-full">
      <SkeletonBox className="w-full h-80 rounded-b-[28px]" />
      <div className="px-6 space-y-4 -mt-20 relative z-10">
        <div className="flex gap-5 items-end">
          <SkeletonBox className="w-32 aspect-[2/3] rounded-[18px] flex-shrink-0 shadow-xl" />
          <div className="flex-1 space-y-2 pb-2">
            <SkeletonBox className="h-4 w-28" />
            <SkeletonBox className="h-8 w-full" />
            <SkeletonBox className="h-4 w-1/2" />
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <SkeletonBox className="h-12 flex-1 rounded-full" />
          <SkeletonBox className="h-12 w-14 rounded-full" />
          <SkeletonBox className="h-12 w-14 rounded-full" />
        </div>
        <SkeletonBox className="h-24 w-full rounded-2xl" />
      </div>
    </div>
  );
};
