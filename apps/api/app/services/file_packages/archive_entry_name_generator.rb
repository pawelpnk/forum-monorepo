require 'set'

module FilePackages
  class ArchiveEntryNameGenerator
    def initialize
      @used_names = Set.new
    end

    def call(filename)
      sanitized_filename = FilePackage.sanitize_filename(filename)
      return use_name(sanitized_filename) unless used?(sanitized_filename)

      next_available_name_for(sanitized_filename)
    end

    private

    attr_reader :used_names

    def next_available_name_for(filename)
      basename = File.basename(filename, '.*')
      extension = File.extname(filename)
      counter = 2

      loop do
        candidate = "#{basename}-#{counter}#{extension}"
        return use_name(candidate) unless used?(candidate)

        counter += 1
      end
    end

    def used?(name)
      used_names.include?(name)
    end

    def use_name(name)
      used_names.add(name)
      name
    end
  end
end
