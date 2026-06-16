import React from 'react';

export const HomeCompanySkeleton = () => (
  <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs select-none">
    <div className="flex flex-col sm:flex-row items-center sm:items-start md:items-center gap-6 flex-1 w-full">
      {/* Logo skeleton */}
      <div className="w-[88px] h-[88px] rounded-xl shimmer shrink-0" />
      
      {/* Text skeleton */}
      <div className="flex flex-col gap-2 w-full items-center sm:items-start">
        <div className="w-56 h-6 rounded-lg shimmer" />
        <div className="w-36 h-4 rounded-lg shimmer" />
        <div className="w-48 h-4 rounded-lg shimmer mt-1" />
        <div className="w-full max-w-lg h-3.5 rounded-lg shimmer mt-2" />
      </div>
    </div>
    
    {/* Right side skeleton */}
    <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-6 border-t border-slate-100 md:border-t-0 pt-4 md:pt-0 w-full md:w-auto shrink-0 md:h-[88px]">
      <div className="w-28 h-3.5 rounded-lg shimmer" />
      <div className="w-24 h-9 rounded-lg shimmer" />
    </div>
  </div>
);

export const ReviewItemSkeleton = () => (
  <div className="flex items-start gap-4 text-left select-none">
    {/* Avatar skeleton */}
    <div className="w-12 h-12 rounded-full shimmer shrink-0" />
    <div className="flex-1 min-w-0 flex flex-col gap-2">
      <div className="flex items-center justify-between w-full">
        {/* Name skeleton */}
        <div className="w-32 h-4 rounded-lg shimmer" />
        {/* Rating skeleton */}
        <div className="w-20 h-4 rounded-lg shimmer" />
      </div>
      {/* Date skeleton */}
      <div className="w-24 h-3 rounded-lg shimmer mt-0.5" />
      {/* Text skeleton */}
      <div className="w-full h-3.5 rounded-lg shimmer mt-3" />
      <div className="w-4/5 h-3.5 rounded-lg shimmer" />
    </div>
  </div>
);

export const DetailHeaderSkeleton = () => (
  <div className="bg-white rounded-xl border border-slate-200 p-6 relative w-full">
    {/* Detail Header Section */}
    <section className="flex flex-col md:flex-row md:items-stretch justify-between gap-6 pb-6 border-b border-slate-200 relative">
      <div className="flex flex-col sm:flex-row items-center sm:items-start md:items-center gap-6 flex-1 w-full">
        {/* Logo skeleton */}
        <div className="w-20 h-20 rounded-2xl shimmer shrink-0" />
        <div className="flex flex-col gap-2 w-full text-center sm:text-left items-center sm:items-start">
          {/* Name skeleton */}
          <div className="w-48 h-7 rounded-lg shimmer" />
          {/* Location skeleton */}
          <div className="w-32 h-4 rounded-lg shimmer mt-1" />
          {/* Rating skeleton */}
          <div className="w-40 h-5 rounded-lg shimmer mt-2" />
        </div>
      </div>
      {/* Right side skeleton */}
      <div className="flex flex-col items-center md:items-end justify-between gap-6 md:absolute md:right-0 md:top-0 md:h-full pb-1 w-full md:w-auto">
        {/* Founded Date skeleton */}
        <div className="w-28 h-3.5 rounded-lg shimmer" />
        {/* Add Review button skeleton */}
        <div className="w-32 h-9 rounded-lg shimmer" />
      </div>
    </section>

    {/* Result Found skeleton */}
    <div className="my-6 text-left">
      <div className="w-24 h-4 rounded-lg shimmer" />
    </div>

    {/* Reviews list skeleton */}
    <section className="flex flex-col gap-8">
      <ReviewItemSkeleton />
      <ReviewItemSkeleton />
      <ReviewItemSkeleton />
    </section>
  </div>
);
