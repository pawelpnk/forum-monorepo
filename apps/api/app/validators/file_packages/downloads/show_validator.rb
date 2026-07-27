module FilePackages
  module Downloads
    class ShowValidator
      def initialize(file_package:, current_user:)
        @file_package = file_package
        @current_user = current_user
      end

      def call
        ensure_ready_for_download!
        authorize_download!
      end

      private

      attr_reader :file_package, :current_user

      def ensure_ready_for_download!
        return if file_package.ready_for_download?

        raise ConflictError.new(
          'File package is not ready for download',
          code: 'file_package_not_ready',
          details: { status: file_package.status }
        )
      end

      def authorize_download!
        return if file_package.downloadable_by?(current_user)

        raise ForbiddenError, 'You cannot download this private package'
      end
    end
  end
end
