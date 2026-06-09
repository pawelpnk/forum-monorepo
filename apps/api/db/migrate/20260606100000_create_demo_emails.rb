class CreateDemoEmails < ActiveRecord::Migration[8.1]
  def change
    create_table :demo_emails do |t|
      t.string :recipient_email, null: false
      t.string :subject, null: false
      t.text :body_text, null: false
      t.text :body_html
      t.string :kind, null: false
      t.jsonb :metadata, null: false, default: {}
      t.datetime :read_at

      t.timestamps
    end

    add_index :demo_emails, :recipient_email
    add_index :demo_emails, :kind
    add_index :demo_emails, :created_at
    add_index :demo_emails, :read_at
  end
end
