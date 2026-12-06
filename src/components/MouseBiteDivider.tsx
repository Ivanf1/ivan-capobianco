export default function MouseBiteDivider() {
  return (
    <div className="mouse-bite-divider" aria-hidden="true">
      <span className="mouse-bite-holes">
        {Array.from({ length: 48 }, (_, index) => (
          <i key={index} />
        ))}
      </span>
    </div>
  );
}
