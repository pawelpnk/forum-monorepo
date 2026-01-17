# Api

Setup:
node - 25.2.1
ruby - ruby 3.3.10
ruby on rails - 8.1.1
Docker
pnpm

commands for working with the application:

- Build new image

pnpm docker:up:build

- run application

pnpm docker:up

- stop application

pnpm docker:down

- database reset

pnpm docker:down:volumes

- rails console

pnpm api:rails

- migrations

pnpm api:migrate

- migration rollback

pnpm api:rollback

- rspec tests

pnpm api:rspec

- web tests

pnpm web:test
