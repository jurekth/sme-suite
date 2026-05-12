function MoreFeatureCard({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border-gray-200 bg-layer-1 p-6 text-center transition-shadow hover:shadow-md">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
        {icon}
      </div>
      <p className="text-sm font-medium">{title}</p>
    </div>
  );
}

export { MoreFeatureCard };