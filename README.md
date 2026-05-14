Setup:
node - 25.2.1
ruby - ruby 3.3.10
ruby on rails - 8.1.1
react - 19.2.0
react mobile - 19.1.0
react-native - 0.81.5
Docker
pnpm

commands for working with the application:

# docker

- Build new image

pnpm docker:up:build

- run application

pnpm docker:up

- stop application

pnpm docker:down

- database reset

pnpm docker:down:volumes

# api

- rails console

pnpm api:rails

- migrations

pnpm api:migrate

- migration rollback

pnpm api:rollback

- database prepare

pnpm api:prepare

- rspec tests

pnpm api:rspec

- bundle install

pnpm api:bundle:install

- rubocop

pnpm api:rubocop

- rubocop fix

pnpm api:rubocop:fix

- bundle audit check

pnpm api:audit:check

- rebuild search index locally after search mapping changes

pnpm elasticsearch:rebuild:index

# web

- web tests

pnpm web:test

- lint

pnpm web:lint

- lint fix

pnpm web:lint:fix

- prettier

pnpm web:format

- prettier fix

pnpm web:format:fix

# mobile

- expo start

pnpm mobile:start

- expo android start

pnpm mobile:android

- expo ios start

pnpm mobile:ios

- expo reset

pnpm mobile:reset

- mobile tests

pnpm mobile:test

- lint

pnpm mobile:lint

- lint fix

pnpm mobile:lint:fix

- prettier

pnpm mobile:format

- prettier fix

pnpm mobile:format:fix

# shared

- build packages

pnpm shared:build
