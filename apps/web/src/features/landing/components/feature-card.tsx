function FeatureCard({
  number,
  title,
  description,
  visual,
}: {
  number: string;
  title: string;
  description: string;
  visual: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
      <div className="mb-4 inline-flex items-center justify-center rounded-lg bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
        {number}
      </div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
      {visual}
    </div>
  );
}

export { FeatureCard };