export default function MouseBiteDivider() {
  return (
    <div className="w-full py-1 text-muted" aria-hidden="true">
      <span className="flex w-full items-center justify-between">
        {Array.from({ length: 48 }, (_, index) => (
          <i key={index} className={`size-1.5 shrink-0 rounded-full border border-current bg-perforation ${index >= 16 ? "hidden rail:block" : index >= 10 ? "hidden sm:block" : "block"}`} />
        ))}
      </span>
    </div>
  );
}
