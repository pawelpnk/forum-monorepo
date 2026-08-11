import type { ApiClient } from './client';
import type {
  AuthResponse,
  AdminReportsPendingCountResponse,
  ConfirmEmailTwoFactorRequest,
  DisableEmailTwoFactorRequest,
  GameKey,
  GameLeaderboardResponse,
  GamesSummaryResponse,
  SubmitGameScoreRequest,
  SubmitGameScoreResponse,
  ReportResponse,
  ReportsResponse,
  BookmarkableType,
  BookmarkRequest,
  BookmarkResponse,
  BookmarksResponse,
  Category,
  AdminUserResponse,
  AdminUsersResponse,
  CreateCategoryRequest,
  CreateCategoryResponse,
  CreateReportRequest,
  CreateReportResponse,
  CreateFilePackageInput,
  CreateUserRestrictionRequest,
  DemoEmailResponse,
  DemoEmailsResponse,
  FilePackageResponse,
  FilePackagesResponse,
  LegalContact,
  AddConversationMembersRequest,
  ConversationResponse,
  ConversationsResponse,
  CreateDirectConversationRequest,
  CreateMessageRequest,
  CreateRoomConversationRequest,
  CreatePollParams,
  CreatePostResponse,
  MarkNotificationReadResponse,
  MarkConversationReadRequest,
  MarkConversationReadResponse,
  MarkSubscriptionSeenRequest,
  MessageReactionDetails,
  MessageResponse,
  MessagesResponse,
  NotificationStreamEvent,
  NotificationsResponse,
  PublicUserProfile,
  UnreadCountResponse,
  LoungePostResponse,
  LoungePostsResponse,
  LoungeRepliesResponse,
  LoungeReplyResponse,
  PollVoteResponse,
  ReactionDetails,
  TogglePostReactionResponse,
  ToggleMessageReactionRequest,
  MeResponse,
  ReactionKind,
  RefreshResponse,
  ResendTwoFactorRequest,
  ResendTwoFactorResponse,
  ReportableType,
  ReviewReportRequest,
  SearchResponse,
  SignInRequest,
  SignInResponse,
  SignUpRequest,
  StartEmailTwoFactorResponse,
  SubscribableType,
  SubscriptionRequest,
  SubscriptionResponse,
  SubscriptionsResponse,
  TopicPosts,
  TopicsResponse,
  CreateTopicRequest,
  CreateTopicResponse,
  TopicCreationLimit,
  UpdateCategoryRequest,
  UpdateCategoryResponse,
  UpdateFilePackageVisibilityRequest,
  UpdateLoungePostRequest,
  UpdateLoungeReplyRequest,
  UserFollowRequest,
  UserFollowResponse,
  UserFollowsResponse,
  UserRestrictionResponse,
  UploadAvatarCrop,
  VerifyTwoFactorRequest,
} from './types';

export function getCategories(api: ApiClient) {
  return api.get<Category[]>('/categories');
}

export function getLegalContact(api: ApiClient) {
  return api.get<LegalContact>('/legal_contact');
}

function bookmarkRequest(
  bookmarkableType: BookmarkableType,
  bookmarkableId: number,
): BookmarkRequest {
  return {
    bookmark: {
      bookmarkable_type: bookmarkableType,
      bookmarkable_id: bookmarkableId,
    },
  };
}

function subscriptionRequest(
  subscribableType: SubscribableType,
  subscribableId: number,
): SubscriptionRequest {
  return {
    subscription: {
      subscribable_type: subscribableType,
      subscribable_id: subscribableId,
    },
  };
}

function userFollowRequest(followedId: number): UserFollowRequest {
  return {
    user_follow: {
      followed_id: followedId,
    },
  };
}

function payloadWithImages(
  rootKey: string,
  body: string,
  images: File[] = [],
  poll?: CreatePollParams,
) {
  if (images.length === 0) {
    return {
      [rootKey]: {
        body,
        ...(poll ? { poll } : {}),
      },
    };
  }

  const formData = new FormData();
  formData.append(`${rootKey}[body]`, body);
  images.forEach((image) => formData.append(`${rootKey}[images][]`, image));

  if (poll) {
    formData.append(`${rootKey}[poll][question]`, poll.question);
    if (poll.duration) {
      formData.append(`${rootKey}[poll][duration]`, poll.duration);
    }
    poll.options.forEach((option) => {
      formData.append(`${rootKey}[poll][options][]`, option);
    });
  }

  return formData;
}

function avatarFormData(file: File, crop?: UploadAvatarCrop) {
  const formData = new FormData();
  formData.append('avatar[file]', file);

  if (crop) {
    formData.append('avatar[crop_x]', String(crop.crop_x));
    formData.append('avatar[crop_y]', String(crop.crop_y));
    formData.append('avatar[crop_width]', String(crop.crop_width));
    formData.append('avatar[crop_height]', String(crop.crop_height));
  }

  return formData;
}

function filePackageFormData(input: CreateFilePackageInput) {
  const formData = new FormData();
  formData.append('file_package[name]', input.name);
  formData.append('file_package[public_access]', String(input.public_access));

  if (input.password) {
    formData.append('file_package[password]', input.password);
  }

  input.files.forEach((file) => {
    formData.append('file_package[files][]', file);
  });

  return formData;
}

export function getConversations(api: ApiClient) {
  return api.get<ConversationsResponse>('/conversations');
}

export function getConversation(api: ApiClient, conversationId: number) {
  return api.get<ConversationResponse>(`/conversations/${conversationId}`);
}

export function createDirectConversation(api: ApiClient, userId: number) {
  const requestBody: CreateDirectConversationRequest = {
    conversation: {
      user_id: userId,
    },
  };

  return api.post<ConversationResponse>('/conversations/direct', requestBody);
}

export function createRoomConversation(
  api: ApiClient,
  title: string,
  userIds: number[],
) {
  const requestBody: CreateRoomConversationRequest = {
    conversation: {
      title,
      user_ids: userIds,
    },
  };

  return api.post<ConversationResponse>('/conversations/rooms', requestBody);
}

export function addConversationMembers(
  api: ApiClient,
  conversationId: number,
  userIds: number[],
) {
  const requestBody: AddConversationMembersRequest = {
    conversation: {
      user_ids: userIds,
    },
  };

  return api.post<ConversationResponse>(
    `/conversations/${conversationId}/members`,
    requestBody,
  );
}

export function getMessages(
  api: ApiClient,
  conversationId: number,
  options: { beforeId?: number; limit?: number } = {},
) {
  const query = new URLSearchParams();

  if (options.beforeId !== undefined) {
    query.set('before_id', String(options.beforeId));
  }

  if (options.limit !== undefined) {
    query.set('limit', String(options.limit));
  }

  const queryString = query.toString();

  return api.get<MessagesResponse>(
    `/conversations/${conversationId}/messages${
      queryString ? `?${queryString}` : ''
    }`,
  );
}

export function createMessage(
  api: ApiClient,
  conversationId: number,
  body: string,
  images: File[] = [],
) {
  const requestBody =
    images.length > 0
      ? payloadWithImages('message', body, images)
      : ({
          message: {
            body,
          },
        } satisfies CreateMessageRequest);

  return api.post<MessageResponse>(
    `/conversations/${conversationId}/messages`,
    requestBody,
  );
}

export function markConversationRead(
  api: ApiClient,
  conversationId: number,
  messageId: number,
) {
  const requestBody: MarkConversationReadRequest = {
    message_id: messageId,
  };

  return api.patch<MarkConversationReadResponse>(
    `/conversations/${conversationId}/read`,
    requestBody,
  );
}

export function toggleMessageReaction(
  api: ApiClient,
  conversationId: number,
  messageId: number,
  kind: 'heart',
) {
  const requestBody: ToggleMessageReactionRequest = {
    reaction: {
      kind,
    },
  };

  return api.put<MessageResponse>(
    `/conversations/${conversationId}/messages/${messageId}/reaction`,
    requestBody,
  );
}

export function getMessageReactionDetails(
  api: ApiClient,
  conversationId: number,
  messageId: number,
) {
  return api.get<MessageReactionDetails>(
    `/conversations/${conversationId}/messages/${messageId}/reactions`,
  );
}

export function getAdminUsers(api: ApiClient) {
  return api.get<AdminUsersResponse>('/admin/users');
}

export function getAdminUser(api: ApiClient, userId: number) {
  return api.get<AdminUserResponse>(`/admin/users/${userId}`);
}

export function createUserRestriction(
  api: ApiClient,
  userId: number,
  body: CreateUserRestrictionRequest,
) {
  return api.post<UserRestrictionResponse>(
    `/admin/users/${userId}/restrictions`,
    body,
  );
}

export function revokeUserRestriction(api: ApiClient, restrictionId: number) {
  return api.patch<UserRestrictionResponse>(
    `/admin/user_restrictions/${restrictionId}/revoke`,
  );
}

export function createReport(
  api: ApiClient,
  reportableType: ReportableType,
  reportableId: number,
  reason: string,
) {
  const requestBody: CreateReportRequest = {
    report: {
      reportable_type: reportableType,
      reportable_id: reportableId,
      reason,
    },
  };

  return api.post<CreateReportResponse>('/reports', requestBody);
}

export function getAdminReports(api: ApiClient, status = 'pending') {
  return api.get<ReportsResponse>(`/admin/reports?status=${status}`);
}

export function getDemoEmails(
  api: ApiClient,
  options: { recipientEmail?: string; kind?: string; limit?: number } = {},
) {
  const query = new URLSearchParams();

  if (options.recipientEmail) {
    query.set('recipient_email', options.recipientEmail);
  }

  if (options.kind) {
    query.set('kind', options.kind);
  }

  if (options.limit !== undefined) {
    query.set('limit', String(options.limit));
  }

  const queryString = query.toString();

  return api.get<DemoEmailsResponse>(
    `/demo_emails${queryString ? `?${queryString}` : ''}`,
  );
}

export function getDemoEmail(api: ApiClient, demoEmailId: number) {
  return api.get<DemoEmailResponse>(`/demo_emails/${demoEmailId}`);
}

export function markDemoEmailRead(api: ApiClient, demoEmailId: number) {
  return api.post<DemoEmailResponse>(`/demo_emails/${demoEmailId}/read`);
}

export function getFilePackages(api: ApiClient) {
  return api.get<FilePackagesResponse>('/file_packages');
}

export function createFilePackage(
  api: ApiClient,
  input: CreateFilePackageInput,
) {
  return api.post<FilePackageResponse>(
    '/file_packages',
    filePackageFormData(input),
  );
}

export function toggleFilePackageVisibility(
  api: ApiClient,
  filePackageId: number,
  publicAccess: boolean,
) {
  const requestBody: UpdateFilePackageVisibilityRequest = {
    file_package: {
      public_access: publicAccess,
    },
  };

  return api.patch<FilePackageResponse>(
    `/file_packages/${filePackageId}/visibility`,
    requestBody,
  );
}

export function deleteFilePackage(api: ApiClient, filePackageId: number) {
  return api.delete<void>(`/file_packages/${filePackageId}`);
}

export function filePackageDownloadPath(downloadToken: string) {
  return `/file_packages/${encodeURIComponent(downloadToken)}/download`;
}

export function getTwoFactorDemoEmails(
  api: ApiClient,
  challengeToken: string,
) {
  const query = new URLSearchParams({ challenge_token: challengeToken });

  return api.get<DemoEmailsResponse>(`/two_factor/demo_emails?${query}`);
}

export function getTwoFactorDemoEmail(
  api: ApiClient,
  demoEmailId: number,
  challengeToken: string,
) {
  const query = new URLSearchParams({ challenge_token: challengeToken });

  return api.get<DemoEmailResponse>(
    `/two_factor/demo_emails/${demoEmailId}?${query}`,
  );
}

export function getGamesSummary(api: ApiClient) {
  return api.get<GamesSummaryResponse>('/games');
}

export function getGameLeaderboard(
  api: ApiClient,
  gameKey: GameKey,
  options: { limit?: number } = {},
) {
  const query = options.limit === undefined ? '' : `?limit=${options.limit}`;

  return api.get<GameLeaderboardResponse>(
    `/games/${gameKey}/leaderboard${query}`,
  );
}

export function submitGameScore(
  api: ApiClient,
  gameKey: GameKey,
  payload: SubmitGameScoreRequest,
) {
  return api.post<SubmitGameScoreResponse>(`/games/${gameKey}/scores`, payload);
}

export function getAdminReport(api: ApiClient, reportId: number) {
  return api.get<ReportResponse>(`/admin/reports/${reportId}`);
}

export function getAdminReportsPendingCount(api: ApiClient) {
  return api.get<AdminReportsPendingCountResponse>(
    '/admin/reports/pending_count',
  );
}

export function reviewAdminReport(
  api: ApiClient,
  reportId: number,
  resolutionNote = '',
) {
  const requestBody: ReviewReportRequest = {
    report: {
      resolution_note: resolutionNote,
    },
  };

  return api.patch<ReportResponse>(
    `/admin/reports/${reportId}/review`,
    requestBody,
  );
}

export function deleteAdminReportable(
  api: ApiClient,
  reportId: number,
  resolutionNote = '',
) {
  const requestBody: ReviewReportRequest = {
    report: {
      resolution_note: resolutionNote,
    },
  };

  return api.patch<ReportResponse>(
    `/admin/reports/${reportId}/delete_reportable`,
    requestBody,
  );
}

export function uploadAvatar(api: ApiClient, file: File, crop?: UploadAvatarCrop) {
  return api.post<MeResponse>('/account/avatar', avatarFormData(file, crop));
}

export function deleteAvatar(api: ApiClient) {
  return api.delete<MeResponse>('/account/avatar');
}

export function getBookmarks(api: ApiClient) {
  return api.get<BookmarksResponse>('/bookmarks');
}

export function createBookmark(
  api: ApiClient,
  bookmarkableType: BookmarkableType,
  bookmarkableId: number,
) {
  return api.post<BookmarkResponse>(
    '/bookmarks',
    bookmarkRequest(bookmarkableType, bookmarkableId),
  );
}

export function deleteBookmark(
  api: ApiClient,
  bookmarkableType: BookmarkableType,
  bookmarkableId: number,
) {
  return api.delete<void>(
    '/bookmarks',
    bookmarkRequest(bookmarkableType, bookmarkableId),
  );
}

export function getSubscriptions(api: ApiClient) {
  return api.get<SubscriptionsResponse>('/subscriptions');
}

export function createSubscription(
  api: ApiClient,
  subscribableType: SubscribableType,
  subscribableId: number,
) {
  return api.post<SubscriptionResponse>(
    '/subscriptions',
    subscriptionRequest(subscribableType, subscribableId),
  );
}

export function deleteSubscription(
  api: ApiClient,
  subscribableType: SubscribableType,
  subscribableId: number,
) {
  return api.delete<void>(
    '/subscriptions',
    subscriptionRequest(subscribableType, subscribableId),
  );
}

export function markSubscriptionSeen(
  api: ApiClient,
  subscribableType: SubscribableType,
  subscribableId: number,
  lastSeenRecordId?: number,
) {
  const requestBody: MarkSubscriptionSeenRequest = {
    subscription: {
      subscribable_type: subscribableType,
      subscribable_id: subscribableId,
      ...(lastSeenRecordId ? { last_seen_record_id: lastSeenRecordId } : {}),
    },
  };

  return api.patch<void>('/subscriptions/seen', requestBody);
}

export function getUserFollows(api: ApiClient) {
  return api.get<UserFollowsResponse>('/user_follows');
}

export function createUserFollow(api: ApiClient, followedId: number) {
  return api.post<UserFollowResponse>(
    '/user_follows',
    userFollowRequest(followedId),
  );
}

export function deleteUserFollow(api: ApiClient, followedId: number) {
  return api.delete<void>('/user_follows', userFollowRequest(followedId));
}

export function createCategory(api: ApiClient, name: string) {
  const requestBody: CreateCategoryRequest = {
    category: { name },
  };

  return api.post<CreateCategoryResponse>('/categories', requestBody);
}

export function updateCategory(
  api: ApiClient,
  categoryId: number,
  name: string,
) {
  const requestBody: UpdateCategoryRequest = {
    category: { name },
  };

  return api.patch<UpdateCategoryResponse>(
    `/categories/${categoryId}`,
    requestBody,
  );
}

export function deleteCategory(api: ApiClient, categoryId: number) {
  return api.delete<void>(`/categories/${categoryId}`);
}

export function getCategoryTopics(
  api: ApiClient,
  categoryId: number,
  page = 1,
  perPage = 20,
) {
  return api.get<TopicsResponse>(
    `/categories/${categoryId}/topics?page=${page}&per_page=${perPage}`,
  );
}

export function createTopic(
  api: ApiClient,
  categoryId: number,
  body: CreateTopicRequest,
) {
  return api.post<CreateTopicResponse>(
    `/categories/${categoryId}/topics`,
    body,
  );
}

export function getTopicCreationLimit(api: ApiClient) {
  return api.get<TopicCreationLimit>('/topics/creation_limit');
}

export function getTopicPosts(
  api: ApiClient,
  topicId: number,
  page = 1,
  perPage = 20,
) {
  return api.get<TopicPosts>(
    `/topics/${topicId}/posts?page=${page}&per_page=${perPage}`,
  );
}

export function createPost(
  api: ApiClient,
  topicId: number,
  body: string,
  images: File[] = [],
  poll?: CreatePollParams,
) {
  return api.post<CreatePostResponse>(
    `/topics/${topicId}/posts`,
    payloadWithImages('post', body, images, poll),
  );
}

export function updatePost(
  api: ApiClient,
  topicId: number,
  postId: number,
  body: string,
) {
  return api.patch<CreatePostResponse>(`/topics/${topicId}/posts/${postId}`, {
    post: { body },
  });
}

export function deletePost(api: ApiClient, topicId: number, postId: number) {
  return api.delete<void>(`/topics/${topicId}/posts/${postId}`);
}

export function togglePostReaction(
  api: ApiClient,
  topicId: number,
  postId: number,
  kind: ReactionKind,
) {
  return api.put<TogglePostReactionResponse>(
    `/topics/${topicId}/posts/${postId}/reaction`,
    {
      reaction: { kind },
    },
  );
}

export function getPostReactionDetails(
  api: ApiClient,
  topicId: number,
  postId: number,
) {
  return api.get<ReactionDetails>(
    `/topics/${topicId}/posts/${postId}/reactions`,
  );
}

export function votePoll(api: ApiClient, pollId: number, pollOptionId: number) {
  return api.post<PollVoteResponse>(`/polls/${pollId}/votes`, {
    vote: {
      poll_option_id: pollOptionId,
    },
  });
}

export function getLoungePosts(
  api: ApiClient,
  beforeId: number | null = null,
  limit = 20,
) {
  const cursorParam = beforeId === null ? '' : `&before_id=${beforeId}`;

  return api.get<LoungePostsResponse>(
    `/lounge_posts?limit=${limit}${cursorParam}`,
  );
}

export function getLoungePost(api: ApiClient, loungePostId: number) {
  return api.get<LoungePostResponse>(`/lounge_posts/${loungePostId}`);
}

export function createLoungePost(
  api: ApiClient,
  body: string,
  images: File[] = [],
  poll?: CreatePollParams,
) {
  return api.post<LoungePostResponse>(
    '/lounge_posts',
    payloadWithImages('lounge_post', body, images, poll),
  );
}

export function updateLoungePost(
  api: ApiClient,
  loungePostId: number,
  body: string,
) {
  const requestBody: UpdateLoungePostRequest = {
    lounge_post: { body },
  };

  return api.patch<LoungePostResponse>(
    `/lounge_posts/${loungePostId}`,
    requestBody,
  );
}

export function deleteLoungePost(api: ApiClient, loungePostId: number) {
  return api.delete<void>(`/lounge_posts/${loungePostId}`);
}

export function toggleLoungePostReaction(
  api: ApiClient,
  loungePostId: number,
  kind: ReactionKind,
) {
  return api.put<LoungePostResponse>(
    `/lounge_posts/${loungePostId}/reaction`,
    {
      reaction: { kind },
    },
  );
}

export function getLoungePostReactionDetails(
  api: ApiClient,
  loungePostId: number,
) {
  return api.get<ReactionDetails>(`/lounge_posts/${loungePostId}/reactions`);
}

export function getLoungeReplies(api: ApiClient, loungePostId: number) {
  return api.get<LoungeRepliesResponse>(
    `/lounge_posts/${loungePostId}/replies`,
  );
}

export function createLoungeReply(
  api: ApiClient,
  loungePostId: number,
  body: string,
  images: File[] = [],
) {
  return api.post<LoungeReplyResponse>(
    `/lounge_posts/${loungePostId}/replies`,
    payloadWithImages('lounge_reply', body, images),
  );
}

export function updateLoungeReply(
  api: ApiClient,
  loungePostId: number,
  replyId: number,
  body: string,
) {
  const requestBody: UpdateLoungeReplyRequest = {
    lounge_reply: { body },
  };

  return api.patch<LoungeReplyResponse>(
    `/lounge_posts/${loungePostId}/replies/${replyId}`,
    requestBody,
  );
}

export function deleteLoungeReply(
  api: ApiClient,
  loungePostId: number,
  replyId: number,
) {
  return api.delete<void>(`/lounge_posts/${loungePostId}/replies/${replyId}`);
}

export function toggleLoungeReplyReaction(
  api: ApiClient,
  loungePostId: number,
  replyId: number,
  kind: ReactionKind,
) {
  return api.put<LoungeReplyResponse>(
    `/lounge_posts/${loungePostId}/replies/${replyId}/reaction`,
    {
      reaction: { kind },
    },
  );
}

export function getLoungeReplyReactionDetails(
  api: ApiClient,
  loungePostId: number,
  replyId: number,
) {
  return api.get<ReactionDetails>(
    `/lounge_posts/${loungePostId}/replies/${replyId}/reactions`,
  );
}

export function search(api: ApiClient, query: string) {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    return Promise.resolve<SearchResponse>({ query: '', results: [] });
  }

  return api.get<SearchResponse>(
    `/search?q=${encodeURIComponent(trimmedQuery)}`,
  );
}

export function deleteTopic(
  api: ApiClient,
  categoryId: number,
  topicId: number,
) {
  return api.delete<void>(`/categories/${categoryId}/topics/${topicId}`);
}

export function getNotifications(
  api: ApiClient,
  beforeId: number | null = null,
  limit = 20,
) {
  const cursorParam = beforeId === null ? '' : `&before_id=${beforeId}`;

  return api.get<NotificationsResponse>(
    `/notifications?limit=${limit}${cursorParam}`,
  );
}

export function getUserProfile(api: ApiClient, username: string) {
  return api.get<PublicUserProfile>(`/users/${username}`);
}

export function getNotificationUnreadCount(api: ApiClient) {
  return api.get<UnreadCountResponse>('/notifications/unread_count');
}

export function markNotificationRead(api: ApiClient, notificationId: number) {
  return api.patch<MarkNotificationReadResponse>(
    `/notifications/${notificationId}/read`,
  );
}

export function markAllNotificationsRead(api: ApiClient) {
  return api.patch<UnreadCountResponse>('/notifications/read_all');
}

export function toggleUserReaction(
  api: ApiClient,
  username: string,
  kind: ReactionKind,
) {
  return api.put<PublicUserProfile>(`/users/${username}/reaction`, {
    reaction: { kind },
  });
}

export function parseNotificationStreamEvent(data: string) {
  return JSON.parse(data) as NotificationStreamEvent;
}

export function signUp(api: ApiClient, body: SignUpRequest) {
  return api.post<AuthResponse>('/sign_up', body);
}

export function signIn(api: ApiClient, body: SignInRequest) {
  return api.post<SignInResponse>('/sign_in', body);
}

export function refreshSession(api: ApiClient) {
  return api.post<RefreshResponse>('/refresh', undefined, {
    timeoutMs: 10_000,
  });
}

export function signOut(api: ApiClient) {
  return api.delete<void>('/sign_out');
}

export function getMe(api: ApiClient) {
  return api.get<MeResponse>('/me');
}

export function verifyTwoFactor(api: ApiClient, body: VerifyTwoFactorRequest) {
  return api.post<AuthResponse>('/two_factor/verify', body);
}

export function resendTwoFactor(api: ApiClient, body: ResendTwoFactorRequest) {
  return api.post<ResendTwoFactorResponse>('/two_factor/resend', body);
}

export function startEmailTwoFactor(api: ApiClient) {
  return api.post<StartEmailTwoFactorResponse>('/account/email_two_factor');
}

export function confirmEmailTwoFactor(
  api: ApiClient,
  body: ConfirmEmailTwoFactorRequest,
) {
  return api.post<MeResponse>('/account/email_two_factor/confirm', body);
}

export function disableEmailTwoFactor(
  api: ApiClient,
  body: DisableEmailTwoFactorRequest,
) {
  return api.delete<MeResponse>('/account/email_two_factor', body);
}
