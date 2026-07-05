module FilePackages
  module Downloads
    class ShowService
      def initialize(download_token:, current_user:)
        @download_token = download_token
        @current_user = current_user
      end

      def call
        find_file_package
        validate_file_package
        record_download
        download_payload
      end

      private

      attr_reader :download_token, :current_user, :file_package

      def find_file_package
        @file_package = FilePackage.find_by!(download_token: download_token)
      end

      def validate_file_package
        FilePackages::Downloads::ShowValidator.new(
          file_package: file_package,
          current_user: current_user
        ).call
      end

      def record_download
        file_package.record_download!
      end

      def download_payload
        {
          data: file_package.archive.download,
          filename: file_package.archive_filename,
          type: 'application/zip',
          disposition: 'attachment'
        }
      end
    end
  end
end
