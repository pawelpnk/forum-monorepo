class RemovePasswordDigestFromFilePackages < ActiveRecord::Migration[8.1]
  def change
    remove_column :file_packages, :password_digest, :string
  end
end
