class ConvertUsersRoleToPostgresqlEnum < ActiveRecord::Migration[8.1]
  def up
    execute <<~SQL
      CREATE TYPE user_role AS ENUM ('member', 'admin')
    SQL

    change_column_default :users, :role, nil

    execute <<~SQL
      ALTER TABLE users
      ALTER COLUMN role TYPE user_role
      USING role::user_role
    SQL

    change_column_default :users, :role, 'member'
  end

  def down
    change_column_default :users, :role, nil

    execute <<~SQL
      ALTER TABLE users
      ALTER COLUMN role TYPE varchar
      USING role::text
    SQL

    change_column_default :users, :role, 'member'

    execute <<~SQL
      DROP TYPE user_role
    SQL
  end
end
