import { useEffect } from 'react';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | TechPulse` : 'TechPulse | Technology news';
  }, [title]);
}
