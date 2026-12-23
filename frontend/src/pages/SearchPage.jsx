import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import ArticleFeed from '../components/ArticleFeed.jsx';
import { EmptyState } from '../components/States.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = (params.get('q') ?? '').trim().slice(0, 100);
  useDocumentTitle(q ? `Search: ${q}` : 'Search');
  if (!q) {
    return (
      <div className="wrap py-8">
        <EmptyState title="Search TechPulse" icon={Search}><p>Type a word or phrase to search headlines and summaries.</p></EmptyState>
      </div>
    );
  }
  return <ArticleFeed heading={`Results for “${q}”`} q={q} emptyTitle="No stories match your search" emptyText="Check the spelling or try a shorter phrase." />;
}
