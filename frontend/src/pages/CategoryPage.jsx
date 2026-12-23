import { useParams } from 'react-router-dom';
import ArticleFeed from '../components/ArticleFeed.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { categoryBySlug } from '../utils/categories.js';
import NotFoundPage from './NotFoundPage.jsx';

export default function CategoryPage() {
  const category = categoryBySlug(useParams().slug);
  useDocumentTitle(category?.label ?? 'Page not found');
  if (!category) return <NotFoundPage />;
  return <ArticleFeed key={category.slug} heading={category.label} category={category.slug} featured emptyTitle={`No ${category.label} stories yet`} emptyText="New stories are collected regularly. Try another section for now." />;
}
