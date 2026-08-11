# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_08_10_222447) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  # Custom types defined in this database.
  # Note that some types may not work with other database engines. Be careful if changing database.
  create_enum "conversation_kind", ["direct", "room"]
  create_enum "message_reaction_kind", ["heart"]
  create_enum "notification_kind", ["mention", "reply", "topic_subscription", "lounge_post_subscription", "followed_user_post", "message", "content_report"]
  create_enum "reaction_kind", ["like", "dislike"]
  create_enum "user_role", ["member", "admin"]

  create_table "active_storage_attachments", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.bigint "record_id", null: false
    t.string "record_type", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", force: :cascade do |t|
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.string "content_type"
    t.datetime "created_at", null: false
    t.string "filename", null: false
    t.string "key", null: false
    t.text "metadata"
    t.string "service_name", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "bookmarks", force: :cascade do |t|
    t.bigint "bookmarkable_id", null: false
    t.string "bookmarkable_type", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["bookmarkable_type", "bookmarkable_id"], name: "index_bookmarks_on_bookmarkable_type_and_bookmarkable_id"
    t.index ["user_id", "bookmarkable_type", "bookmarkable_id"], name: "idx_on_user_id_bookmarkable_type_bookmarkable_id_6ffe98ac1b", unique: true
    t.index ["user_id"], name: "index_bookmarks_on_user_id"
  end

  create_table "categories", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "name"
    t.datetime "updated_at", null: false
  end

  create_table "content_reports", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.text "reason"
    t.bigint "reportable_id", null: false
    t.jsonb "reportable_snapshot"
    t.string "reportable_type", null: false
    t.bigint "reporter_id", null: false
    t.text "resolution_note"
    t.datetime "reviewed_at"
    t.bigint "reviewed_by_id"
    t.string "status", default: "pending", null: false
    t.datetime "updated_at", null: false
    t.index ["reportable_type", "reportable_id"], name: "index_content_reports_on_reportable_type_and_reportable_id"
    t.index ["reporter_id", "reportable_type", "reportable_id"], name: "index_content_reports_on_unique_reporter_reportable", unique: true
    t.index ["reporter_id"], name: "index_content_reports_on_reporter_id"
    t.index ["reviewed_by_id"], name: "index_content_reports_on_reviewed_by_id"
    t.index ["status"], name: "index_content_reports_on_status"
  end

  create_table "conversation_memberships", force: :cascade do |t|
    t.bigint "conversation_id", null: false
    t.datetime "created_at", null: false
    t.datetime "last_read_at"
    t.bigint "last_read_message_id"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["conversation_id", "user_id"], name: "index_conversation_memberships_on_conversation_id_and_user_id", unique: true
    t.index ["conversation_id"], name: "index_conversation_memberships_on_conversation_id"
    t.index ["last_read_message_id"], name: "index_conversation_memberships_on_last_read_message_id"
    t.index ["user_id"], name: "index_conversation_memberships_on_user_id"
  end

  create_table "conversations", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "created_by_id", null: false
    t.enum "kind", null: false, enum_type: "conversation_kind"
    t.bigint "last_message_id"
    t.string "title"
    t.datetime "updated_at", null: false
    t.index ["created_by_id"], name: "index_conversations_on_created_by_id"
    t.index ["last_message_id"], name: "index_conversations_on_last_message_id"
    t.index ["updated_at"], name: "index_conversations_on_updated_at"
  end

  create_table "demo_emails", force: :cascade do |t|
    t.text "body_html"
    t.text "body_text", null: false
    t.datetime "created_at", null: false
    t.string "kind", null: false
    t.jsonb "metadata", default: {}, null: false
    t.datetime "read_at"
    t.string "recipient_email", null: false
    t.string "subject", null: false
    t.datetime "updated_at", null: false
    t.index ["created_at"], name: "index_demo_emails_on_created_at"
    t.index ["kind"], name: "index_demo_emails_on_kind"
    t.index ["read_at"], name: "index_demo_emails_on_read_at"
    t.index ["recipient_email"], name: "index_demo_emails_on_recipient_email"
  end

  create_table "email_two_factor_challenges", force: :cascade do |t|
    t.integer "attempts_count", default: 0, null: false
    t.string "challenge_token_digest", null: false
    t.string "code_digest", null: false
    t.datetime "completed_at"
    t.datetime "created_at", null: false
    t.datetime "expires_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["challenge_token_digest"], name: "index_email_two_factor_challenges_on_challenge_token_digest", unique: true
    t.index ["expires_at"], name: "index_email_two_factor_challenges_on_expires_at"
    t.index ["user_id"], name: "index_email_two_factor_challenges_on_user_id"
  end

  create_table "file_packages", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "download_count", default: 0, null: false
    t.string "download_token", null: false
    t.text "failure_message"
    t.datetime "last_downloaded_at"
    t.string "name", null: false
    t.boolean "public_access", default: true, null: false
    t.bigint "source_files_byte_size", default: 0, null: false
    t.string "status", default: "pending", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["download_token"], name: "index_file_packages_on_download_token", unique: true
    t.index ["status"], name: "index_file_packages_on_status"
    t.index ["user_id", "created_at"], name: "index_file_packages_on_user_id_and_created_at"
    t.index ["user_id"], name: "index_file_packages_on_user_id"
  end

  create_table "game_scores", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "duration_ms"
    t.string "game_key", null: false
    t.jsonb "metadata", default: {}, null: false
    t.integer "score", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["created_at"], name: "index_game_scores_on_created_at"
    t.index ["game_key", "score", "created_at"], name: "index_game_scores_on_game_key_and_score_and_created_at", order: { score: :desc }
    t.index ["game_key"], name: "index_game_scores_on_game_key"
    t.index ["score"], name: "index_game_scores_on_score"
    t.index ["user_id"], name: "index_game_scores_on_user_id"
  end

  create_table "lounge_posts", force: :cascade do |t|
    t.text "body", null: false
    t.datetime "created_at", null: false
    t.integer "lounge_replies_count", default: 0, null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["user_id"], name: "index_lounge_posts_on_user_id"
  end

  create_table "lounge_replies", force: :cascade do |t|
    t.text "body", null: false
    t.datetime "created_at", null: false
    t.bigint "lounge_post_id", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["lounge_post_id"], name: "index_lounge_replies_on_lounge_post_id"
    t.index ["user_id"], name: "index_lounge_replies_on_user_id"
  end

  create_table "message_reactions", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.enum "kind", null: false, enum_type: "message_reaction_kind"
    t.bigint "message_id", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["message_id", "user_id", "kind"], name: "index_message_reactions_on_message_id_and_user_id_and_kind", unique: true
    t.index ["message_id"], name: "index_message_reactions_on_message_id"
    t.index ["user_id"], name: "index_message_reactions_on_user_id"
  end

  create_table "messages", force: :cascade do |t|
    t.text "body", null: false
    t.bigint "conversation_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["conversation_id", "id"], name: "index_messages_on_conversation_id_and_id"
    t.index ["conversation_id"], name: "index_messages_on_conversation_id"
    t.index ["user_id"], name: "index_messages_on_user_id"
  end

  create_table "notifications", force: :cascade do |t|
    t.bigint "actor_id", null: false
    t.datetime "created_at", null: false
    t.enum "kind", null: false, enum_type: "notification_kind"
    t.jsonb "metadata", default: {}, null: false
    t.bigint "notifiable_id", null: false
    t.string "notifiable_type", null: false
    t.datetime "read_at"
    t.bigint "recipient_id", null: false
    t.datetime "updated_at", null: false
    t.index ["actor_id"], name: "index_notifications_on_actor_id"
    t.index ["notifiable_type", "notifiable_id"], name: "index_notifications_on_notifiable_type_and_notifiable_id"
    t.index ["recipient_id", "actor_id", "notifiable_type", "notifiable_id", "kind"], name: "index_notifications_on_unique_mention_target", unique: true
    t.index ["recipient_id", "created_at"], name: "index_notifications_on_recipient_id_and_created_at"
    t.index ["recipient_id", "read_at"], name: "index_notifications_on_recipient_id_and_read_at"
    t.index ["recipient_id"], name: "index_notifications_on_recipient_id"
  end

  create_table "poll_options", force: :cascade do |t|
    t.string "body", null: false
    t.datetime "created_at", null: false
    t.bigint "poll_id", null: false
    t.integer "position", null: false
    t.datetime "updated_at", null: false
    t.index ["poll_id", "position"], name: "index_poll_options_on_poll_id_and_position"
    t.index ["poll_id"], name: "index_poll_options_on_poll_id"
  end

  create_table "poll_votes", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "poll_id", null: false
    t.bigint "poll_option_id", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["poll_id", "user_id"], name: "index_poll_votes_on_poll_id_and_user_id", unique: true
    t.index ["poll_id"], name: "index_poll_votes_on_poll_id"
    t.index ["poll_option_id"], name: "index_poll_votes_on_poll_option_id"
    t.index ["user_id"], name: "index_poll_votes_on_user_id"
  end

  create_table "polls", force: :cascade do |t|
    t.datetime "closes_at"
    t.datetime "created_at", null: false
    t.bigint "pollable_id", null: false
    t.string "pollable_type", null: false
    t.string "question", null: false
    t.datetime "updated_at", null: false
    t.index ["pollable_type", "pollable_id"], name: "index_polls_on_pollable_type_and_pollable_id", unique: true
  end

  create_table "posts", force: :cascade do |t|
    t.text "body"
    t.datetime "created_at", null: false
    t.bigint "topic_id", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["topic_id"], name: "index_posts_on_topic_id"
    t.index ["user_id"], name: "index_posts_on_user_id"
  end

  create_table "reactions", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.enum "kind", null: false, enum_type: "reaction_kind"
    t.bigint "reactable_id", null: false
    t.string "reactable_type", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["reactable_type", "reactable_id"], name: "index_reactions_on_reactable_type_and_reactable_id"
    t.index ["user_id", "reactable_type", "reactable_id"], name: "index_reactions_on_user_and_reactable", unique: true
    t.index ["user_id"], name: "index_reactions_on_user_id"
  end

  create_table "subscriptions", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "last_seen_at"
    t.integer "last_seen_record_id"
    t.bigint "subscribable_id", null: false
    t.string "subscribable_type", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["subscribable_type", "subscribable_id"], name: "index_subscriptions_on_subscribable_type_and_subscribable_id"
    t.index ["user_id", "subscribable_type", "subscribable_id"], name: "idx_on_user_id_subscribable_type_subscribable_id_fb68f3bd3a", unique: true
    t.index ["user_id"], name: "index_subscriptions_on_user_id"
  end

  create_table "topics", force: :cascade do |t|
    t.bigint "category_id", null: false
    t.datetime "created_at", null: false
    t.string "title"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["category_id"], name: "index_topics_on_category_id"
    t.index ["user_id"], name: "index_topics_on_user_id"
  end

  create_table "user_follows", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "followed_id", null: false
    t.bigint "follower_id", null: false
    t.datetime "updated_at", null: false
    t.index ["followed_id"], name: "index_user_follows_on_followed_id"
    t.index ["follower_id", "followed_id"], name: "index_user_follows_on_follower_id_and_followed_id", unique: true
    t.index ["follower_id"], name: "index_user_follows_on_follower_id"
  end

  create_table "user_restrictions", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "expires_at"
    t.string "kind", null: false
    t.jsonb "metadata", default: {}, null: false
    t.bigint "moderator_id", null: false
    t.text "reason"
    t.datetime "revoked_at"
    t.bigint "revoked_by_id"
    t.datetime "starts_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["kind"], name: "index_user_restrictions_on_kind"
    t.index ["moderator_id"], name: "index_user_restrictions_on_moderator_id"
    t.index ["revoked_by_id"], name: "index_user_restrictions_on_revoked_by_id"
    t.index ["starts_at", "expires_at"], name: "index_user_restrictions_on_starts_at_and_expires_at"
    t.index ["user_id", "kind", "revoked_at"], name: "index_user_restrictions_on_user_id_and_kind_and_revoked_at"
    t.index ["user_id", "kind", "starts_at", "expires_at"], name: "index_user_restrictions_on_active_lookup", where: "(revoked_at IS NULL)"
    t.index ["user_id"], name: "index_user_restrictions_on_user_id"
  end

  create_table "user_sessions", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "expires_at", null: false
    t.datetime "last_used_at"
    t.string "refresh_token_digest", null: false
    t.datetime "revoked_at"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["refresh_token_digest"], name: "index_user_sessions_on_refresh_token_digest", unique: true
    t.index ["user_id"], name: "index_user_sessions_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "email", null: false
    t.boolean "email_two_factor_enabled", default: false, null: false
    t.datetime "last_seen_at"
    t.string "password_digest", null: false
    t.enum "role", default: "member", null: false, enum_type: "user_role"
    t.datetime "terms_accepted_at"
    t.datetime "updated_at", null: false
    t.string "username", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["username"], name: "index_users_on_username", unique: true
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "bookmarks", "users"
  add_foreign_key "content_reports", "users", column: "reporter_id"
  add_foreign_key "content_reports", "users", column: "reviewed_by_id"
  add_foreign_key "conversation_memberships", "conversations"
  add_foreign_key "conversation_memberships", "messages", column: "last_read_message_id"
  add_foreign_key "conversation_memberships", "users"
  add_foreign_key "conversations", "messages", column: "last_message_id"
  add_foreign_key "conversations", "users", column: "created_by_id"
  add_foreign_key "email_two_factor_challenges", "users"
  add_foreign_key "file_packages", "users"
  add_foreign_key "game_scores", "users"
  add_foreign_key "lounge_posts", "users"
  add_foreign_key "lounge_replies", "lounge_posts"
  add_foreign_key "lounge_replies", "users"
  add_foreign_key "message_reactions", "messages"
  add_foreign_key "message_reactions", "users"
  add_foreign_key "messages", "conversations"
  add_foreign_key "messages", "users"
  add_foreign_key "notifications", "users", column: "actor_id"
  add_foreign_key "notifications", "users", column: "recipient_id"
  add_foreign_key "poll_options", "polls"
  add_foreign_key "poll_votes", "poll_options"
  add_foreign_key "poll_votes", "polls"
  add_foreign_key "poll_votes", "users"
  add_foreign_key "posts", "topics"
  add_foreign_key "posts", "users"
  add_foreign_key "reactions", "users"
  add_foreign_key "subscriptions", "users"
  add_foreign_key "topics", "categories"
  add_foreign_key "topics", "users"
  add_foreign_key "user_follows", "users", column: "followed_id"
  add_foreign_key "user_follows", "users", column: "follower_id"
  add_foreign_key "user_restrictions", "users"
  add_foreign_key "user_restrictions", "users", column: "moderator_id"
  add_foreign_key "user_restrictions", "users", column: "revoked_by_id"
  add_foreign_key "user_sessions", "users"
end
