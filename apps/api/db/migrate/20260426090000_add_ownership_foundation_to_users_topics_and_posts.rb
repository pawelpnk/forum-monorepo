class AddOwnershipFoundationToUsersTopicsAndPosts < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :role, :string, null: false, default: 'member'

    reversible do |dir|
      dir.up do
        Post.delete_all
        Topic.delete_all
      end
    end

    add_reference :topics, :user, null: false, foreign_key: true
    add_reference :posts, :user, null: false, foreign_key: true
  end
end
