'use client';
import Image from 'next/image';
import { useState } from 'react';

export default function Gallery({ images, name }: { images: { src: string; alt: string }[]; name: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="grid aspect-[17/25] place-items-center rounded-3xl bg-cream-deep text-ink/50">Photo coming soon</div>;
  return (
    <div>
      <div className="relative aspect-[17/25] overflow-hidden rounded-3xl bg-cream-deep">
        <Image src={images[i].src} alt={images[i].alt || name} fill priority sizes="(max-width:768px) 100vw, 50vw" className="object-cover" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2">
          {images.map((im, n) => (
            <button key={im.src} type="button" onClick={() => setI(n)} aria-label={`Show photo ${n + 1}`} aria-current={n === i}
              className={`relative h-20 w-14 overflow-hidden rounded-xl ring-2 ${n === i ? 'ring-brand' : 'ring-transparent'}`}>
              <Image src={im.src} alt="" fill sizes="56px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
