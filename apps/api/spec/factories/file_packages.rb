FactoryBot.define do
  factory :file_package do
    user
    sequence(:name) { |n| "Package #{n}" }
    status { FilePackage::PENDING_STATUS }
    public_access { true }
    source_files_byte_size { 12 }
  end
end
