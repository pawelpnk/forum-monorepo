class FilePackageDownloadsController < ApplicationController
  def show
    file_package = FilePackage.find_by!(download_token: params[:download_token])

    validate_downloadable!(file_package)
    file_package.record_download!

    send_data(
      file_package.archive.download,
      filename: file_package.archive_filename,
      type: 'application/zip',
      disposition: 'attachment'
    )
  end

  private

  def validate_downloadable!(file_package)
    unless file_package.ready_for_download?
      raise ConflictError.new(
        'File package is not ready for download',
        code: 'file_package_not_ready',
        details: { status: file_package.status }
      )
    end

    return if file_package.downloadable_by?(current_user)

    raise ForbiddenError, 'You cannot download this private package'
  end
end
