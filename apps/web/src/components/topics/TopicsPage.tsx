import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from '@tanstack/react-router';
import { useTopics } from '../../hooks/queries/topics/useTopics';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { Breadcrumbs } from '../../ui/navigation/Breadcrumbs';
import { Card } from '../../ui/primitives/card/Card';
import { NewTopicForm } from './NewTopicForm';
import { useAuth } from '../../ui/auth/useAuth';
import { useTopicCreationLimit } from '../../hooks/queries/topics/useTopicCreationLimit';
import { TopicCreationLimitNotice } from './TopicCreationLimitNotice';
import { Button } from '../../ui/primitives/button/Button';
import { useDeleteTopic } from '../../hooks/queries/topics/useDeleteTopic';
import { PaginationControls } from '../../ui/navigation/PaginationControls';
import { pageFromSearch } from '../../utils/navigation/pageFromSearch';
import {
  pageClass,
  titleClass,
  subtitleClass,
  listClass,
  cardClass,
  linkClass,
  metaClass,
  breadcrumbsWrapperClass,
  formCardClass,
  guestNoticeClass,
  emptyWrapperClass,
  limitNoticeWrapperClass,
  topicActionsClass,
  topicLinkClass,
} from '../../styles/topics/TopicsPage';

export function TopicsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { categoryId } = useParams({ from: '/categories/$categoryId/topics' });
  const categoryIdNum = Number(categoryId);
  const categoryIdOrNull = Number.isFinite(categoryIdNum)
    ? categoryIdNum
    : null;
  const page = pageFromSearch(location.search);

  const { data, isLoading, error } = useTopics(categoryIdOrNull, page);

  const { data: categories } = useCategories();
  const categoryName =
    categories?.find((category) => category.id === categoryIdNum)?.name ??
    `Category #${categoryIdNum}`;

  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const deleteTopic = useDeleteTopic(categoryIdNum);

  const { data: topicCreationLimit } = useTopicCreationLimit(isAuthenticated);
  const hasReachedTopicLimit =
    isAuthenticated &&
    topicCreationLimit?.unlimited === false &&
    topicCreationLimit.remaining === 0;

  if (!categoryIdOrNull) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>Topics</h1>
        <p className={subtitleClass}>Invalid category id.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>Topics</h1>
        <p className={subtitleClass}>Loading topics...</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  function confirmDelete(topicId: number) {
    if (!window.confirm('Delete this topic?')) return;

    deleteTopic.mutate(topicId);
  }

  function changePage(nextPage: number) {
    void navigate({
      to: '/categories/$categoryId/topics',
      params: { categoryId },
      search: nextPage === 1 ? {} : { page: nextPage },
    });
  }

  return (
    <div className={pageClass}>
      <div className={breadcrumbsWrapperClass}>
        <Breadcrumbs
          items={[
            { label: 'Categories', to: '/categories' },
            { label: categoryName },
            { label: 'Topics' },
          ]}
        />
      </div>

      <div>
        <h1 className={titleClass}>Topics</h1>
        <p className={subtitleClass}>
          Browse discussions inside {categoryName}.
        </p>
      </div>

      {deleteTopic.error && <ErrorState error={deleteTopic.error} />}

      {topicCreationLimit && (
        <div className={limitNoticeWrapperClass}>
          <TopicCreationLimitNotice limit={topicCreationLimit} />
        </div>
      )}

      {isAuthenticated && !hasReachedTopicLimit ? (
        <Card className={formCardClass}>
          <NewTopicForm categoryId={categoryIdNum} />
        </Card>
      ) : !isAuthenticated ? (
        <div className={guestNoticeClass}>Sign in to start a new topic.</div>
      ) : null}

      {data?.topics.length ? (
        <ul className={listClass}>
          {data.topics.map((topic) => (
            <li key={topic.id}>
              <Card className={cardClass}>
                <Link
                  to="/topics/$topicId/posts"
                  params={{ topicId: String(topic.id) }}
                  className={topicLinkClass}
                >
                  <span className={linkClass}>{topic.title}</span>
                  <p className={metaClass}>Open posts in this topic</p>
                </Link>

                {topic.can_delete && (
                  <div className={topicActionsClass}>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        confirmDelete(topic.id);
                      }}
                      disabled={deleteTopic.isPending}
                    >
                      {deleteTopic.isPending ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <div className={emptyWrapperClass}>
          <EmptyState
            title="No topics yet."
            description="Start the first discussion in this category."
          />
        </div>
      )}

      {data && data.pagination.total_pages > 1 && (
        <PaginationControls
          pagination={data.pagination}
          onPageChange={changePage}
        />
      )}
    </div>
  );
}
