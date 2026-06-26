class FilePackageBlueprint < Blueprinter::Base
  identifier :id

  fields :name,
         :status,
         :public_access,
         :download_token,
         :download_count,
         :last_downloaded_at,
         :failure_message,
         :created_at,
         :updated_at

  field :zip_filename do |file_package, _options|
    file_package.archive_filename
  end

  field :download_url do |file_package, _options|
    FilePackages::DownloadUrlBuilder.new(
      download_token: file_package.download_token
    ).call
  end
end
