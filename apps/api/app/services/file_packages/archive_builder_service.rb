require 'zip'
require 'set'

module FilePackages
  class ArchiveBuilderService
    def initialize(file_package:, password:)
      @file_package = file_package
      @password = password
    end

    def call
      validate_source_files
      attach_archive
    end

    private

    attr_reader :file_package, :password

    def validate_source_files
      return if file_package.source_files.attached?

      raise ValidationError.new(
        'File package is invalid',
        details: { files: [ 'must include at least one file' ] }
      )
    end

    def attach_archive
      buffer = build_zip_buffer
      buffer.rewind

      file_package.archive.attach(
        io: buffer,
        filename: file_package.archive_filename,
        content_type: 'application/zip'
      )
    end

    def build_zip_buffer
      used_names = Set.new

      # rubyzip can write password-protected ZIP files only with traditional
      # ZipCrypto via TraditionalEncrypter; AES support is read-only, so this
      # archive format is suitable for this demo feature rather than high-security use.
      Zip::OutputStream.write_buffer(encrypter: Zip::TraditionalEncrypter.new(password)) do |zip|
        file_package.source_files.attachments.includes(:blob).find_each do |attachment|
          zip.put_next_entry(unique_entry_name(attachment.blob.filename.to_s, used_names))
          zip.write(attachment.blob.download)
        end
      end
    end

    def unique_entry_name(filename, used_names)
      sanitized_filename = FilePackage.sanitize_filename(filename)
      return used_names.add(sanitized_filename) && sanitized_filename unless used_names.include?(sanitized_filename)

      basename = File.basename(sanitized_filename, '.*')
      extension = File.extname(sanitized_filename)
      counter = 2

      loop do
        candidate = "#{basename}-#{counter}#{extension}"
        return used_names.add(candidate) && candidate unless used_names.include?(candidate)

        counter += 1
      end
    end
  end
end
