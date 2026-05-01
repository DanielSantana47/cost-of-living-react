export default function ErrorBox({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 px-5 text-center">
      <span className="text-5xl">⚠</span>
      <p className="text-t1 font-semibold">{message || 'Failed to load data.'}</p>
      <p className="text-t3 text-xs">
        Make sure Django is running on{' '}
        <code className="font-mono bg-elevated px-1.5 py-0.5 rounded text-cyan">localhost:8000</code>
      </p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 btn-cyan px-6 py-2">
          Try again
        </button>
      )}
    </div>
  )
}
