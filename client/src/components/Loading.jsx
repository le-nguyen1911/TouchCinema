const Loading = () => {
  return (
    <div className="flex flex-col justify-center items-center h-[75vh] gap-4">
      <div className="relative size-16">
        <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
        <div className="absolute inset-0 rounded-full border-2 border-t-primary border-r-accent animate-spin" />
        <div className="absolute inset-3 rounded-full bg-primary/20 blur-md animate-pulse" />
      </div>
      <p className="text-xs tracking-[0.25em] uppercase text-slate-400">
        TouchCinema
      </p>
    </div>
  );
};

export default Loading;
