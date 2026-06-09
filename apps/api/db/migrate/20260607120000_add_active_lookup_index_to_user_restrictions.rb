class AddActiveLookupIndexToUserRestrictions < ActiveRecord::Migration[8.1]
  def change
    add_index :user_restrictions,
              [ :user_id, :kind, :starts_at, :expires_at ],
              where: 'revoked_at IS NULL',
              name: 'index_user_restrictions_on_active_lookup'
  end
end
