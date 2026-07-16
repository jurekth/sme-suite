import { User } from "lucide-react";

function WallOfLoveCard({
  name,
  handle,
  content,
}: {
  name: string;
  handle: string;
  content: string;
}) {
  return (
    <div className="rounded-xl border-gray-200 bg-layer-1 p-4">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200">
          <User className="h-5 w-5 text-gray-600" />
        </div>
        <div>
          <p className="font-semibold">{name}</p>
          <p className="text-sm text-gray-500">{handle}</p>
        </div>
      </div>
      <p className="text-sm text-gray-600">{content}</p>
    </div>
  );
}

export { WallOfLoveCard };