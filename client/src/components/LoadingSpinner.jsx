export default function LoadingSpinner({ size = 'md', fullPage = false }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };

  const spinner = (
    <div className={`${sizes[size]} border-2 border-surface-3 border-t-accent rounded-full`} style={{ animation: 'spin 0.8s linear infinite' }} />
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-primary/80 flex items-center justify-center z-50">
        {spinner}
      </div>
    );
  }

  return <div className="flex items-center justify-center py-12">{spinner}</div>;
}
