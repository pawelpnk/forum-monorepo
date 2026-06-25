module FilePackages
  class BuildFailureHandler
    def initialize(file_package:, error:)
      @file_package = file_package
      @error = error
    end

    def call
      return unless file_package

      file_package.update!(
        status: FilePackage::FAILED_STATUS,
        failure_message: failure_message.truncate(500)
      )
    rescue StandardError
      nil
    end

    private

    attr_reader :file_package, :error

    def failure_message
      return details_message if error.respond_to?(:details) && error.details.present?

      error.message.to_s
    end

    def details_message
      error.details.values.flatten.join(', ')
    end
  end
end
