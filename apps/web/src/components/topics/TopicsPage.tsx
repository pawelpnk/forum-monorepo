import type { MouseEvent } from 'react';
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
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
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

const TOPICS_TITLE = 'Topics';
const INVALID_CATEGORY_MESSAGE = 'Invalid category id.';
const LOADING_TOPICS_MESSAGE = 'Loading topics...';
const GUEST_TOPIC_NOTICE = 'Sign in to start a new topic.';
const DELETE_TOPIC_CONFIRM_MESSAGE = 'Delete this topic?';
const DELETE_TOPIC_LABEL = 'Delete';
const DELETING_TOPIC_LABEL = 'Deleting...';
const TOPIC_META_LABEL = 'Open posts in this topic';
const CATEGORIES_BREADCRUMB_LABEL = 'Categories';
const EMPTY_TOPICS_TITLE = 'No topics yet.';
const EMPTY_TOPICS_DESCRIPTION = 'Start the first discussion in this category.';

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

  const { isAuthenticated } = useAuthAccess();
  const deleteTopic = useDeleteTopic(categoryIdNum);

  const { data: topicCreationLimit } = useTopicCreationLimit(isAuthenticated);
  const hasReachedTopicLimit =
    isAuthenticated &&
    topicCreationLimit?.unlimited === false &&
    topicCreationLimit.remaining === 0;
  const canCreateTopic = isAuthenticated && !hasReachedTopicLimit;
  const topics = data?.topics ?? [];
  const hasTopics = topics.length > 0;
  const showPaginationControls =
    data !== undefined && data.pagination.total_pages > 1;
  const deleteTopicLabel = deleteTopic.isPending
    ? DELETING_TOPIC_LABEL
    : DELETE_TOPIC_LABEL;
  const breadcrumbsItems = [
    { label: CATEGORIES_BREADCRUMB_LABEL, to: '/categories' },
    { label: categoryName },
    { label: TOPICS_TITLE },
  ];

  if (!categoryIdOrNull) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>{TOPICS_TITLE}</h1>
        <p className={subtitleClass}>{INVALID_CATEGORY_MESSAGE}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>{TOPICS_TITLE}</h1>
        <p className={subtitleClass}>{LOADING_TOPICS_MESSAGE}</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  function confirmDelete(topicId: number) {
    if (!window.confirm(DELETE_TOPIC_CONFIRM_MESSAGE)) return;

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
        <Breadcrumbs items={breadcrumbsItems} />
      </div>

      <div>
        <h1 className={titleClass}>{TOPICS_TITLE}</h1>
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

      {canCreateTopic && (
        <Card className={formCardClass}>
          <NewTopicForm categoryId={categoryIdNum} />
        </Card>
      )}

      {!isAuthenticated && (
        <div className={guestNoticeClass}>{GUEST_TOPIC_NOTICE}</div>
      )}

      {hasTopics ? (
        <ul className={listClass}>
          {topics.map((topic) => {
            const topicParams = { topicId: String(topic.id) };

            function deleteCurrentTopic(event: MouseEvent<HTMLButtonElement>) {
              event.preventDefault();
              event.stopPropagation();
              confirmDelete(topic.id);
            }

            return (
              <li key={topic.id}>
                <Card className={cardClass}>
                  <Link
                    to="/topics/$topicId/posts"
                    params={topicParams}
                    className={topicLinkClass}
                  >
                    <span className={linkClass}>{topic.title}</span>
                    <p className={metaClass}>{TOPIC_META_LABEL}</p>
                  </Link>

                  {topic.can_delete && (
                    <div className={topicActionsClass}>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={deleteCurrentTopic}
                        disabled={deleteTopic.isPending}
                      >
                        {deleteTopicLabel}
                      </Button>
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={emptyWrapperClass}>
          <EmptyState
            title={EMPTY_TOPICS_TITLE}
            description={EMPTY_TOPICS_DESCRIPTION}
          />
        </div>
      )}

      {showPaginationControls && (
        <PaginationControls
          pagination={data.pagination}
          onPageChange={changePage}
        />
      )}
    </div>
  );
}
