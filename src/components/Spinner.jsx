export default function Spinner({ size = 32, message }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3.5 py-16">
      <div
        className="border-2 border-border2 border-t-cyan rounded-full animate-spin-slow"
        style={{ width: size, height: size }}
      />
      {message && <p className="text-t2 text-sm">{message}</p>}
    </div>
  )
}
