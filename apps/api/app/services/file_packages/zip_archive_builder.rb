require 'zip'

module FilePackages
  class ZipArchiveBuilder
    def initialize(file_package:, password:)
      @file_package = file_package
      @password = password
      @entry_name_generator = FilePackages::ArchiveEntryNameGenerator.new
    end

    def call
      build_zip_buffer
    end

    private

    attr_reader :file_package, :password, :entry_name_generator

    def build_zip_buffer
      # rubyzip can write password-protected ZIP files only with traditional
      # ZipCrypto via TraditionalEncrypter; AES support is read-only, so this
      # archive format is suitable for this demo feature rather than high-security use.
      Zip::OutputStream.write_buffer(encrypter: encrypter) do |zip|
        source_file_attachments.find_each do |attachment|
          add_attachment(zip, attachment)
        end
      end
    end

    def source_file_attachments
      file_package.source_files.attachments.includes(:blob)
    end

    def add_attachment(zip, attachment)
      zip.put_next_entry(entry_name_for(attachment))
      zip.write(attachment.blob.download)
    end

    def entry_name_for(attachment)
      entry_name_generator.call(attachment.blob.filename.to_s)
    end

    def encrypter
      Zip::TraditionalEncrypter.new(password)
    end
  end
end
