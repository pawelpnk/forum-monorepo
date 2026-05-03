FROM ruby:3.3

RUN apt-get update -qq && apt-get install -y \
  build-essential \
  libpq-dev \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Gems cache
COPY Gemfile Gemfile.lock ./
RUN gem install bundler && bundle install

# App code
COPY . .

EXPOSE 3000

CMD ["bash", "-lc", "rm -f /app/tmp/pids/server.pid && bundle exec rails db:prepare && bundle exec rails s -b 0.0.0.0 -p 3000"]
