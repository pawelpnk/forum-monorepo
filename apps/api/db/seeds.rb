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

general = Category.create!(name: "Ogólne")
dev = Category.create!(name: "Programowanie")

t1 = general.topics.create!(title: "Witamy na forum")
t2 = dev.topics.create!(title: "Stack i narzędzia")

t1.posts.create!(body: "Pierwszy post! 🎉")
t2.posts.create!(body: "TanStack Query + Zustand brzmi sensownie.")
