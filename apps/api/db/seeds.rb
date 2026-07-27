# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).
#
# Example:
#
#   ["Action", "Comedy", "Drama", "Horror"].each do |genre_name|
#     MovieGenre.find_or_create_by!(name: genre_name)
#   end

Category.destroy_all

seed_user = nil

if Rails.env.development?
  admin_email = ENV.fetch("SEED_ADMIN_EMAIL", "admin@example.com")
  admin_password = ENV["SEED_ADMIN_PASSWORD"]

  if admin_password.blank?
    Rails.logger.warn("Skipping admin seed: SEED_ADMIN_PASSWORD is not set")
  else
    seed_user = User.find_or_initialize_by(email: admin_email)
    seed_user.assign_attributes(
      username: "admin",
      password: admin_password,
      password_confirmation: admin_password,
      role: "admin"
    )
    seed_user.save!
  end
end

general = Category.create!(name: "General")
dev = Category.create!(name: "Programming")

if seed_user
  t1 = general.topics.create!(title: "Welcome to forum", user: seed_user)
  t2 = dev.topics.create!(title: "Stack and tools", user: seed_user)

  t1.posts.create!(body: "First post! 🎉", user: seed_user)
  t2.posts.create!(body: "TanStack Query + Zustand makes sense.", user: seed_user)
else
  Rails.logger.warn("Skipping topic/post seeds: seeded admin user is unavailable")
end
