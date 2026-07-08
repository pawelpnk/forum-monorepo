export type Category = { id: number; name: string };

export type PaginationMeta = {
  page: number;
  per_page: number;
  total_pages: number;
  total_count: number;
  has_next_page: boolean;
  has_prev_page: boolean;
};

export type InfinitePaginationMeta = {
  next_cursor: number | null;
  has_more: boolean;
};

export type Topic = {
  id: number;
  title: string;
  category_id: number;
  can_delete: boolean;
  bookmarked: boolean;
  can_bookmark: boolean;
  subscribed: boolean;
  can_subscribe: boolean;
};

export type UserRole = 'member' | 'admin';

export type ImageAttachment = {
  id: number;
  url: string;
  thumbnail_url: string;
  width: number | null;
  height: number | null;
};

export type PostAuthor = {
  id: number;
  username: string;
  role: UserRole;
  avatar_url?: string | null;
  online?: boolean;
};

export type ContentAuthor = PostAuthor;

export type PollOption = {
  id: number;
  body: string;
  position: number;
  votes_count: number;
  percentage: number;
};

export type Poll = {
  id: number;
  question: string;
  created_at: string;
  closes_at: string | null;
  expired: boolean;
  can_vote: boolean;
  total_votes: number;
  user_voted: boolean;
  user_vote_option_id: number | null;
  options: PollOption[];
};

export type PollDuration =
  | '1h'
  | '3h'
  | '6h'
  | '12h'
  | '24h'
  | '3d'
  | '7d';

export type CreatePollParams = {
  question: string;
  options: string[];
  duration?: PollDuration;
};

export type PollVoteResponse = {
  poll: Poll;
};

export type Post = {
  id: number;
  body: string;
  topic_id: number;
  user_id: number;
  created_at: string;
  author: PostAuthor;
  can_edit: boolean;
  can_delete: boolean;
  reaction_score: number;
  my_reaction: ReactionKind | null;
  can_react: boolean;
  bookmarked: boolean;
  can_bookmark: boolean;
  can_report?: boolean;
  mentioned_users: MentionedUser[];
  images?: ImageAttachment[];
  poll?: Poll | null;
};

export type ReactionKind = 'like' | 'dislike';

export type RestrictionKind = 'login_ban' | 'posting_ban';

export type PostingRestrictionArea = 'forum' | 'lounge' | 'messaging';

export type RestrictionDurationOption =
  | '1_hour'
  | '12_hours'
  | '1_day'
  | '2_days'
  | '3_days'
  | '5_days'
  | '10_days'
  | '30_days'
  | '90_days'
  | '180_days'
  | '1_year'
  | '5_years'
  | 'permanent';

export type UserRestrictionModerator = {
  id: number;
  username: string;
  role: UserRole;
};

export type UserRestriction = {
  id: number;
  kind: RestrictionKind;
  reason: string | null;
  starts_at: string;
  expires_at: string | null;
  revoked_at: string | null;
  metadata: Partial<Record<PostingRestrictionArea, boolean>>;
  created_at: string;
  permanent: boolean;
  active: boolean;
  blocked_areas: PostingRestrictionArea[];
  moderator: UserRestrictionModerator;
  revoked_by: UserRestrictionModerator | null;
};

export type UserRestrictionStatus = {
  login_ban: UserRestriction | null;
  posting_bans: UserRestriction[];
  blocked_areas: PostingRestrictionArea[];
};

export type User = {
  id: number;
  email: string;
  username: string;
  role: UserRole;
  avatar_url?: string | null;
  online?: boolean;
  email_two_factor_enabled?: boolean;
  restriction_status?: UserRestrictionStatus;
};

export type GameKey =
  | 'snake'
  | 'tetris'
  | 'breakout'
  | 'dx_ball'
  | 'dino_runner'
  | 'twenty_forty_eight'
  | 'minesweeper_easy'
  | 'minesweeper_medium'
  | 'minesweeper_hard'
  | 'spider_solitaire_easy'
  | 'spider_solitaire_medium'
  | 'spider_solitaire_hard';

export type GameScore = {
  id: number;
  game_key: GameKey;
  score: number;
  duration_ms: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type GameLeaderboardUser = {
  id: number;
  username: string;
  role: UserRole;
  avatar_url?: string | null;
  online: boolean;
};

export type GameLeaderboardItem = {
  rank: number;
  score: number;
  duration_ms: number | null;
  achieved_at: string;
  user: GameLeaderboardUser;
};

export type GamePersonalBest = {
  score: number;
  rank: number;
  achieved_at: string;
};

export type GameLeaderboardResponse = {
  game_key: GameKey;
  leaderboard: GameLeaderboardItem[];
  personal_best: GamePersonalBest | null;
};

export type SubmitGameScoreRequest = {
  score: {
    score: number;
    duration_ms?: number;
    metadata?: Record<string, unknown>;
  };
};

export type SubmitGameScoreResponse = {
  score: GameScore;
  leaderboard: GameLeaderboardItem[];
  personal_best: GamePersonalBest | null;
};

export type GameSummary = GameLeaderboardResponse;

export type GamesSummaryResponse = {
  games: GameSummary[];
};

export type AdminUser = User & {
  created_at: string;
  active_restrictions: UserRestriction[];
  restrictions?: UserRestriction[];
};

export type AdminUsersResponse = {
  users: AdminUser[];
};

export type AdminUserResponse = {
  user: AdminUser;
};

export type CreateUserRestrictionRequest = {
  restriction: {
    kind: RestrictionKind;
    reason?: string;
    duration?: RestrictionDurationOption;
    expires_at?: string;
    blocked_areas?: PostingRestrictionArea[];
    metadata?: Partial<Record<PostingRestrictionArea, boolean>>;
  };
};

export type UserRestrictionResponse = {
  restriction: UserRestriction;
};

export type ConversationKind = 'direct' | 'room';

export type ConversationParticipant = {
  id: number;
  username: string;
  role: UserRole;
  avatar_url?: string | null;
  online?: boolean;
};

export type MessageReadParticipant = {
  id: number;
  username: string;
};

export type Message = {
  id: number;
  conversation_id: number;
  body: string;
  author: ConversationParticipant;
  created_at: string;
  mine: boolean;
  heart_count: number;
  hearted_by_current_user: boolean;
  read_by: MessageReadParticipant[];
  unread_by: MessageReadParticipant[];
  images?: ImageAttachment[];
};

export type ConversationLastMessage = {
  id: number;
  body: string;
  author: ConversationParticipant;
  created_at: string;
};

export type Conversation = {
  id: number;
  kind: ConversationKind;
  title: string | null;
  participants: ConversationParticipant[];
  created_by_id: number;
  last_message: ConversationLastMessage | null;
  unread_count: number;
  updated_at: string;
  can_add_members?: boolean;
};

export type MessageReactionDetails = {
  hearts: MessageReadParticipant[];
};

export type ConversationsResponse = {
  conversations: Conversation[];
};

export type ConversationResponse = {
  conversation: Conversation;
};

export type MessagesResponse = {
  messages: Message[];
  next_before_id: number | null;
  has_more: boolean;
};

export type MessageResponse = {
  message: Message;
};

export type MarkConversationReadResponse = {
  last_read_message_id: number;
  last_read_at: string;
};

export type CreateDirectConversationRequest = {
  conversation: {
    user_id: number;
  };
};

export type CreateRoomConversationRequest = {
  conversation: {
    title?: string;
    user_ids: number[];
  };
};

export type AddConversationMembersRequest = {
  conversation: {
    user_ids: number[];
  };
};

export type CreateMessageRequest = {
  message: {
    body: string;
  };
};

export type UploadAvatarCrop = {
  crop_x: number;
  crop_y: number;
  crop_width: number;
  crop_height: number;
};

export type MarkConversationReadRequest = {
  message_id: number;
};

export type ToggleMessageReactionRequest = {
  reaction: {
    kind: 'heart';
  };
};

export type CreateCategoryRequest = {
  category: {
    name: string;
  };
};

export type CreateCategoryResponse = {
  category: Category;
};

export type UpdateCategoryRequest = CreateCategoryRequest;

export type UpdateCategoryResponse = CreateCategoryResponse;

export type PublicUser = {
  id: number;
  username: string;
  role: UserRole;
  avatar_url?: string | null;
  online: boolean;
  last_seen_at: string | null;
  reaction_score: number;
  my_reaction: ReactionKind | null;
  can_react: boolean;
  followed_by_current_user: boolean;
  can_follow: boolean;
  followers_count: number;
  following_count: number;
};

export type PublicUserStats = {
  topics_count: number;
  posts_count: number;
  posts_reaction_score: number;
};

export type PublicUserTopic = {
  id: number;
  title: string;
  category_id: number;
  category_name: string;
  created_at: string;
};

export type PublicUserPost = {
  id: number;
  excerpt: string;
  topic_id: number;
  topic_title: string;
  category_id: number;
  category_name: string;
  created_at: string;
  reaction_score: number;
};

export type PublicUserProfile = {
  user: PublicUser;
  stats: PublicUserStats;
  recent_topics: PublicUserTopic[];
  recent_posts: PublicUserPost[];
};

export type NotificationActor = {
  id: number;
  username: string;
};

export type NotificationMetadata = {
  topic_id?: number;
  post_id?: number;
  post_page?: number;
  report_id?: number;
  reportable_type?: ReportableType;
  reportable_id?: number;
  lounge_post_id?: number;
  lounge_reply_id?: number;
  target_type?: string;
  target_url?: string;
  excerpt?: string;
  actor_username?: string;
  unread_count?: number;
  [key: string]: unknown;
};

export type Notification = {
  id: number;
  kind: string;
  read_at: string | null;
  created_at: string;
  metadata: NotificationMetadata;
  notifiable_type: string;
  notifiable_id: number;
  actor: NotificationActor;
};

export type NotificationsResponse = {
  notifications: Notification[];
  pagination: InfinitePaginationMeta;
};

export type UnreadCountResponse = {
  unread_count: number;
};

export type MarkNotificationReadResponse = {
  notification: Notification;
  unread_count: number;
};

export type NotificationStreamEvent = {
  type: 'notification.created';
  notification: Notification;
  unread_count: number;
};

export type DemoEmail = {
  id: number;
  recipient_email: string;
  subject: string;
  body_text: string;
  body_html: string | null;
  kind: string;
  metadata: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
};

export type DemoEmailsResponse = {
  demo_emails: DemoEmail[];
};

export type DemoEmailResponse = {
  demo_email: DemoEmail;
};

export type FilePackageStatus = 'pending' | 'processing' | 'ready' | 'failed';

export type FilePackage = {
  id: number;
  name: string;
  status: FilePackageStatus;
  public_access: boolean;
  download_token: string;
  download_url: string;
  zip_filename: string;
  download_count: number;
  last_downloaded_at: string | null;
  failure_message: string | null;
  created_at: string;
  updated_at: string;
};

export type FilePackagesResponse = {
  file_packages: FilePackage[];
};

export type FilePackageResponse = {
  file_package: FilePackage;
};

export type CreateFilePackageInput = {
  name: string;
  files: File[];
  password?: string;
  public_access: boolean;
};

export type UpdateFilePackageVisibilityRequest = {
  file_package: {
    public_access: boolean;
  };
};

export type ContentReportStatus = 'pending' | 'reviewed';

export type ReportableType = 'Post' | 'LoungePost' | 'LoungeReply';

export type ContentReport = {
  id: number;
  status: ContentReportStatus;
  reportable_type: ReportableType;
  reportable_id: number;
  reason: string | null;
  created_at: string;
};

export type ContentReportUser = {
  id: number;
  username: string;
  role: UserRole;
  avatar_url?: string | null;
  online?: boolean;
};

export type ReviewedByUser = {
  id: number;
  username: string;
  role: UserRole;
  online?: boolean;
};

export type AdminReportableContent = {
  type: ReportableType;
  id: number;
  body: string | null;
  excerpt: string;
  url: string | null;
  deleted: boolean;
  author: ContentReportUser | null;
};

export type AdminContentReport = ContentReport & {
  reviewed_at: string | null;
  resolution_note: string | null;
  reporter: ContentReportUser;
  reviewed_by: ReviewedByUser | null;
  reportable: AdminReportableContent;
};

export type ReportsResponse = {
  reports: AdminContentReport[];
};

export type ReportResponse = {
  report: AdminContentReport;
};

export type CreateReportResponse = {
  report: ContentReport;
};

export type CreateReportRequest = {
  report: {
    reportable_type: ReportableType;
    reportable_id: number;
    reason?: string;
  };
};

export type ReviewReportRequest = {
  report: {
    resolution_note?: string;
  };
};

export type AdminReportsPendingCountResponse = {
  pending_count: number;
};

export type TopicsResponse = {
  topics: Topic[];
  pagination: PaginationMeta;
};

export type TopicPosts = {
  topic: Topic;
  posts: Post[];
  pagination: PaginationMeta;
};

export type CreateTopicRequest = {
  topic: {
    title: string;
    body: string;
    poll?: CreatePollParams;
  };
};

export type CreateTopicResponse = {
  topic: Topic;
};

export type TopicCreationLimit = {
  limit: number | null;
  used: number | null;
  remaining: number | null;
  unlimited: boolean;
};

export type CreatePostRequest = {
  post: {
    body: string;
    poll?: CreatePollParams;
  };
};

export type CreatePostResponse = {
  post: Post;
};

export type TogglePostReactionRequest = {
  reaction: {
    kind: ReactionKind;
  };
};

export type TogglePostReactionResponse = {
  post: Post;
};

export type ReactionUser = {
  id: number;
  username: string;
};

export type MentionedUser = {
  id: number;
  username: string;
};

export type ReactionDetails = {
  likes: ReactionUser[];
  dislikes: ReactionUser[];
};

export type PostReactionDetails = ReactionDetails;

export type LoungeReply = {
  id: number;
  lounge_post_id: number;
  body: string;
  created_at: string;
  author: ContentAuthor;
  mentioned_users: MentionedUser[];
  reaction_score: number;
  my_reaction: ReactionKind | null;
  can_react: boolean;
  can_edit: boolean;
  can_delete: boolean;
  bookmarked: boolean;
  can_bookmark: boolean;
  can_report?: boolean;
  images?: ImageAttachment[];
};

export type LoungePost = {
  id: number;
  body: string;
  created_at: string;
  author: ContentAuthor;
  mentioned_users: MentionedUser[];
  reaction_score: number;
  my_reaction: ReactionKind | null;
  can_react: boolean;
  can_edit: boolean;
  can_delete: boolean;
  bookmarked: boolean;
  can_bookmark: boolean;
  subscribed: boolean;
  can_subscribe: boolean;
  can_report?: boolean;
  replies_count: number;
  images?: ImageAttachment[];
  poll?: Poll | null;
};

export type LoungePostResponse = {
  lounge_post: LoungePost;
};

export type LoungeReplyResponse = {
  lounge_reply: LoungeReply;
};

export type LoungePostsResponse = {
  lounge_posts: LoungePost[];
  pagination: InfinitePaginationMeta;
};

export type LoungeRepliesResponse = {
  replies: LoungeReply[];
};

export type CreateLoungePostRequest = {
  lounge_post: {
    body: string;
    poll?: CreatePollParams;
  };
};

export type UpdateLoungePostRequest = CreateLoungePostRequest;

export type CreateLoungeReplyRequest = {
  lounge_reply: {
    body: string;
  };
};

export type UpdateLoungeReplyRequest = CreateLoungeReplyRequest;

export type SearchResult = {
  type: string;
  record_id: number;
  title: string;
  excerpt: string | null;
  url: string;
  created_at: string;
};

export type SearchResponse = {
  query: string;
  results: SearchResult[];
};

export type BookmarkableType =
  | 'Topic'
  | 'Post'
  | 'LoungePost'
  | 'LoungeReply';

export type BookmarkItem = {
  type: BookmarkableType;
  id: number;
  title: string | null;
  excerpt: string | null;
  url: string;
  bookmarked_at: string;
};

export type BookmarksResponse = {
  topics: BookmarkItem[];
  posts: BookmarkItem[];
  lounge_posts: BookmarkItem[];
  lounge_replies: BookmarkItem[];
};

export type BookmarkRequest = {
  bookmark: {
    bookmarkable_type: BookmarkableType;
    bookmarkable_id: number;
  };
};

export type BookmarkResponse = {
  bookmark: BookmarkItem;
};

export type SubscribableType = 'Topic' | 'LoungePost';

export type SubscriptionItem = {
  type: SubscribableType;
  id: number;
  title: string | null;
  excerpt: string | null;
  url: string;
  subscribed_at: string;
  unread_count: number;
  last_target_url: string;
};

export type SubscriptionsResponse = {
  topics: SubscriptionItem[];
  lounge_posts: SubscriptionItem[];
};

export type SubscriptionRequest = {
  subscription: {
    subscribable_type: SubscribableType;
    subscribable_id: number;
  };
};

export type MarkSubscriptionSeenRequest = {
  subscription: {
    subscribable_type: SubscribableType;
    subscribable_id: number;
    last_seen_record_id?: number;
  };
};

export type SubscriptionResponse = {
  subscription: SubscriptionItem;
};

export type UserFollow = {
  id: number;
  username: string;
  role: UserRole;
  url: string;
  followed_at: string;
};

export type UserFollowsResponse = {
  users: UserFollow[];
};

export type UserFollowRequest = {
  user_follow: {
    followed_id: number;
  };
};

export type UserFollowResponse = {
  user: UserFollow;
};

export type AuthResponse = {
  user: User;
  access_token: string;
  expires_at: string;
};

export type TwoFactorChallengeResponse = {
  two_factor_required: true;
  challenge_token: string;
  expires_at: string;
};

export type SignInResponse = AuthResponse | TwoFactorChallengeResponse;

export type MeResponse = {
  user: User;
};

export type SignUpRequest = {
  user: {
    email: string;
    username: string;
    password: string;
    password_confirmation: string;
  };
};

export type SignInRequest = {
  email: string;
  password: string;
};

export type VerifyTwoFactorRequest = {
  two_factor: {
    challenge_token: string;
    code: string;
  };
};

export type ResendTwoFactorRequest = {
  two_factor: {
    challenge_token: string;
  };
};

export type ResendTwoFactorResponse = {
  challenge_token: string;
  expires_at: string;
};

export type StartEmailTwoFactorResponse = {
  challenge_token: string;
  expires_at: string;
};

export type ConfirmEmailTwoFactorRequest = VerifyTwoFactorRequest;

export type DisableEmailTwoFactorRequest = {
  two_factor: {
    password: string;
  };
};

export type RefreshResponse = {
  user: User;
  access_token: string;
  expires_at: string;
};
