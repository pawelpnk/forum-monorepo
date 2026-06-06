require 'active_support/core_ext/integer/time'
require Rails.root.join('lib/media/public_url_options_builder')

Rails.application.configure do
  # Settings specified here will take precedence over those in config/application.rb.

  # Code is not reloaded between requests.
  config.enable_reloading = false

  # Eager load code on boot for better performance and memory savings (ignored by Rake tasks).
  config.eager_load = true

  # Full error reports are disabled.
  config.consider_all_requests_local = false

  # Cache assets for far-future expiry since they are all digest stamped.
  config.public_file_server.headers = { 'cache-control' => "public, max-age=#{1.year.to_i}" }

  # Enable serving of images, stylesheets, and JavaScripts from an asset server.
  # config.asset_host = "http://assets.example.com"

  # Store uploaded files on the local file system (see config/storage.yml for options).
  config.active_storage.service = :local

  # Assume all access to the app is happening through a SSL-terminating reverse proxy.
  # config.assume_ssl = true

  # Force all access to the app over SSL, use Strict-Transport-Security, and use secure cookies.
  # config.force_ssl = true

  # Skip http-to-https redirect for the default health check endpoint.
  # config.ssl_options = { redirect: { exclude: ->(request) { request.path == "/up" } } }

  # Log to STDOUT with the current request id as a default log tag.
  config.log_tags = [ :request_id ]
  config.logger   = ActiveSupport::TaggedLogging.logger(STDOUT)

  # Change to "debug" to log everything (including potentially personally-identifiable information!).
  config.log_level = ENV.fetch('RAILS_LOG_LEVEL', 'info')

  # Prevent health checks from clogging up the logs.
  config.silence_healthcheck_path = '/up'

  # Don't log any deprecations.
  config.active_support.report_deprecations = false

  # Use Redis-backed cache in Docker production so Rails only needs the primary
  # PostgreSQL database.
  config.cache_store = :redis_cache_store, { url: ENV.fetch('REDIS_URL', 'redis://redis:6379/0') }

  # Sidekiq is the production worker service in the Docker Compose stack.
  config.active_job.queue_adapter = :sidekiq

  mail_delivery_mode = ENV.fetch('MAIL_DELIVERY_MODE', 'demo_mailbox')
  smtp_delivery_enabled = mail_delivery_mode == 'smtp'

  config.action_mailer.raise_delivery_errors = smtp_delivery_enabled
  config.action_mailer.perform_deliveries = smtp_delivery_enabled

  public_url_options = Media::PublicUrlOptionsBuilder.new(
    public_api_url: config.x.public_api_url
  ).call

  # Use the browser-visible API origin for Rails-generated URLs, including
  # ActiveStorage routes behind Dockerized nginx on custom public ports.
  config.action_controller.default_url_options = public_url_options
  config.action_mailer.default_url_options = public_url_options
  config.after_initialize do
    Rails.application.routes.default_url_options.merge!(public_url_options)
  end

  if smtp_delivery_enabled
    smtp_port = Integer(ENV.fetch('SMTP_PORT', 587).presence || 587)
    smtp_settings = {
      address: ENV.fetch('SMTP_ADDRESS', nil).presence || 'smtp-relay.brevo.com',
      port: smtp_port,
      user_name: ENV.fetch('SMTP_USERNAME', nil),
      password: ENV.fetch('SMTP_PASSWORD', nil),
      authentication: :plain,
      enable_starttls_auto: true
    }

    config.action_mailer.delivery_method = :smtp
    config.action_mailer.smtp_settings = smtp_settings
  else
    config.action_mailer.delivery_method = :test
  end

  # Enable locale fallbacks for I18n (makes lookups for any locale fall back to
  # the I18n.default_locale when a translation cannot be found).
  config.i18n.fallbacks = true

  # Do not dump schema after migrations.
  config.active_record.dump_schema_after_migration = false

  # Only use :id for inspections in production.
  config.active_record.attributes_for_inspect = [ :id ]

  # Enable DNS rebinding protection and other `Host` header attacks.
  # config.hosts = [
  #   "example.com",     # Allow requests from example.com
  #   /.*\.example\.com/ # Allow requests from subdomains like `www.example.com`
  # ]
  #
  # Skip DNS rebinding protection for the default health check endpoint.
  # config.host_authorization = { exclude: ->(request) { request.path == "/up" } }
end
