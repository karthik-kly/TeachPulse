import { useState } from 'react';
import { safeUrl } from '../utils/format.js';
import { categoryByValue } from '../utils/categories.js';

/** Publisher image, or a category-coloured cover plate when there is none or it fails. */
export default function Thumbnail({ article, className = '', eager = false }) {
  const src = safeUrl(article.imageUrl);
  const [failed, setFailed] = useState(null);
  const category = categoryByValue(article.category);

  if (src && failed !== src) {
    return (
      <img
        src={src}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(src)}
        className={`w-full bg-wash object-cover ${className}`}
      />
    );
  }
  return (
    <div aria-hidden className={`relative w-full overflow-hidden ${className}`} style={{ backgroundColor: category.color }}>
      <svg className="absolute inset-0 size-full text-white/25" preserveAspectRatio="xMidYMid slice" viewBox="0 0 320 200" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M-10 130H70l18-52 30 104 22-72 14 20H330" />
        <path d="M-10 154H62l26-52 30 92 24-62 12 16H330" opacity=".55" />
        <path d="M-10 178H54l34-52 30 80 26-52 10 12H330" opacity=".3" />
      </svg>
      <span className="absolute bottom-3 left-3 text-sm font-bold text-white">{category.label}</span>
    </div>
  );
}
