module Categories
  class CreateService
    def initialize(attributes:)
      @attributes = attributes
    end

    def call
      create_category

      category
    end

    private

    attr_reader :attributes, :category

    def create_category
      @category = Category.create!(attributes)
    end
  end
end
