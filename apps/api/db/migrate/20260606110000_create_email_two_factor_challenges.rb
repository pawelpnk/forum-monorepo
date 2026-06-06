class CreateEmailTwoFactorChallenges < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :email_two_factor_enabled, :boolean, default: false, null: false

    create_table :email_two_factor_challenges do |t|
      t.references :user, null: false, foreign_key: true
      t.string :challenge_token_digest, null: false
      t.string :code_digest, null: false
      t.integer :attempts_count, default: 0, null: false
      t.datetime :expires_at, null: false
      t.datetime :completed_at

      t.timestamps
    end

    add_index :email_two_factor_challenges, :challenge_token_digest, unique: true
    add_index :email_two_factor_challenges, :expires_at
  end
end
