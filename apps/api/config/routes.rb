require 'sidekiq/web'

if Rails.env.production?
  Sidekiq::Web.use Rack::Auth::Basic do |username, password|
    ActiveSupport::SecurityUtils.secure_compare(username, ENV.fetch('SIDEKIQ_WEB_USER')) &
      ActiveSupport::SecurityUtils.secure_compare(password, ENV.fetch('SIDEKIQ_WEB_PASSWORD'))
  end
end

Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  # get "up" => "rails/health#show", as: :rails_health_check

  # Defines the root path route ("/")
  # root "posts#index"
  mount Sidekiq::Web => '/sidekiq'
  mount ActionCable.server => '/cable'

  get '/status', to: 'status#show'
  get '/legal_contact', to: 'legal_contacts#show'
  get '/search', to: 'search#index'

  post '/sign_up', to: 'auth/registrations#create'
  post '/sign_in', to: 'auth/sessions#create'
  get '/me', to: 'auth/me#show'
  delete '/sign_out', to: 'auth/sessions#destroy'
  post '/refresh', to: 'auth/tokens#create'
  # Password reset routes are intentionally disabled in demo mailbox mode.
  # Password reset requires real email delivery ownership guarantees.
  post '/two_factor/verify', to: 'two_factor/verifications#create'
  post '/two_factor/resend', to: 'two_factor/resends#create'
  get '/two_factor/demo_emails', to: 'two_factor/demo_emails#index'
  get '/two_factor/demo_emails/:id', to: 'two_factor/demo_emails#show'
  post '/account/avatar', to: 'account/avatars#create'
  delete '/account/avatar', to: 'account/avatars#destroy'
  post '/account/email_two_factor', to: 'account/email_two_factor#create'
  post '/account/email_two_factor/confirm', to: 'account/email_two_factor#confirm'
  delete '/account/email_two_factor', to: 'account/email_two_factor#destroy'

  namespace :admin do
    get '/reports/pending_count', to: 'reports#pending_count'
    resources :reports, only: [ :index, :show ] do
      patch :review, on: :member
      patch :delete_reportable, on: :member
    end

    resources :users, only: [ :index, :show ] do
      resources :restrictions, only: [ :create ], controller: 'user_restrictions'
    end

    patch '/user_restrictions/:id/revoke', to: 'user_restrictions#revoke'
  end

  get '/users/:username', to: 'users#show'
  put '/users/:username/reaction', to: 'users/reactions#update'
  get '/notifications', to: 'notifications#index'
  get '/notifications/unread_count', to: 'notifications#unread_count'
  patch '/notifications/:id/read', to: 'notifications#read'
  patch '/notifications/read_all', to: 'notifications#read_all'
  get '/notifications/stream', to: 'notifications/streams#show'
  resources :demo_emails, only: [ :index, :show ] do
    post :read, on: :member
  end
  get 'file_packages/:download_token/download',
      to: 'file_packages/downloads#show',
      as: :file_package_download
  resources :file_packages, only: [ :index, :create, :destroy ] do
    patch :visibility, on: :member, action: :toggle_visibility
  end
  post '/reports', to: 'reports#create'
  post '/polls/:poll_id/votes', to: 'polls/votes#create'
  get '/games', to: 'games#index'
  get '/games/:game_key/leaderboard', to: 'games/leaderboards#show'
  post '/games/:game_key/scores', to: 'games/scores#create'
  get '/conversations', to: 'conversations#index'
  get '/conversations/:id', to: 'conversations#show'
  post '/conversations/direct', to: 'conversations#direct'
  post '/conversations/rooms', to: 'conversations#rooms'
  post '/conversations/:id/members', to: 'conversations#members'
  get '/conversations/:conversation_id/messages', to: 'messages#index'
  post '/conversations/:conversation_id/messages', to: 'messages#create'
  patch '/conversations/:conversation_id/read', to: 'messages#read'
  put '/conversations/:conversation_id/messages/:message_id/reaction', to: 'message_reactions#update'
  get '/conversations/:conversation_id/messages/:message_id/reactions', to: 'message_reactions#index'
  get '/bookmarks', to: 'bookmarks#index'
  post '/bookmarks', to: 'bookmarks#create'
  delete '/bookmarks', to: 'bookmarks#destroy'
  get '/subscriptions', to: 'subscriptions#index'
  post '/subscriptions', to: 'subscriptions#create'
  delete '/subscriptions', to: 'subscriptions#destroy'
  patch '/subscriptions/seen', to: 'subscriptions#seen'
  get '/user_follows', to: 'user_follows#index'
  post '/user_follows', to: 'user_follows#create'
  delete '/user_follows', to: 'user_follows#destroy'

  resources :lounge_posts, only: [ :index, :show, :create, :update, :destroy ] do
    resource :reaction, only: [ :update ], controller: 'lounge_posts/reactions'
    get :reactions, on: :member, controller: 'lounge_posts/reactions', action: :index
    resources :replies, only: [ :index, :create, :update, :destroy ], controller: 'lounge_posts/replies' do
      resource :reaction, only: [ :update ], controller: 'lounge_posts/replies/reactions'
      get :reactions, on: :member, controller: 'lounge_posts/replies/reactions', action: :index
    end
  end

  resources :categories, only: [ :index, :create, :update, :destroy ] do
    get :topics, on: :member, controller: 'categories/topics', action: :index
    post :topics, on: :member, controller: 'categories/topics', action: :create
    resources :topics, only: [ :destroy ], controller: 'categories/topics'
  end

  resources :topics, only: [] do
    resources :posts, only: [ :index, :create, :update, :destroy ], controller: 'topics/posts' do
      resource :reaction, only: [ :update ], controller: 'topics/posts/reactions'
      get :reactions, on: :member, controller: 'topics/posts/reactions', action: :index
    end
  end

  namespace :topics do
    resource :creation_limit, only: :show
  end
end
