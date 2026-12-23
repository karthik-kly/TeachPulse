import ArticleFeed from '../components/ArticleFeed.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function HomePage() {
  useDocumentTitle();
  return <ArticleFeed heading="Latest technology news" featured emptyTitle="No stories yet" emptyText="The news collector has not stored any articles. Check back shortly." />;
}
