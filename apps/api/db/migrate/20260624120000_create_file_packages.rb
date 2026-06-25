class CreateFilePackages < ActiveRecord::Migration[8.1]
  def change
    create_table :file_packages do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.string :status, null: false, default: 'pending'
      t.boolean :public_access, null: false, default: true
      t.string :download_token, null: false
      t.string :password_digest
      t.integer :download_count, null: false, default: 0
      t.datetime :last_downloaded_at
      t.bigint :source_files_byte_size, null: false, default: 0
      t.text :failure_message
      t.timestamps
    end

    add_index :file_packages, :download_token, unique: true
    add_index :file_packages, [ :user_id, :created_at ]
    add_index :file_packages, :status
  end
end
