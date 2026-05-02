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

user = User.find_or_create_by!(email: "admin@example.com") do |record|
  record.username = "admin"
  record.password = "password123"
  record.password_confirmation = "password123"
  record.role = "admin"
end

general = Category.create!(name: "General")
dev = Category.create!(name: "Programming")

t1 = general.topics.create!(title: "Welcome to forum", user: user)
t2 = dev.topics.create!(title: "Stack and tools", user: user)

t1.posts.create!(body: "First post! 🎉", user: user)
t2.posts.create!(body: "TanStack Query + Zustand makes sense.", user: user)
