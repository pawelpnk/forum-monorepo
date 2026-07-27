module Categories
  class UpdateService
    def initialize(id:, attributes:)
      @id = id
      @attributes = attributes
    end

    def call
      find_category
      update_category

      category
    end

    private

    attr_reader :id, :attributes, :category

    def find_category
      @category = Category.find(id)
    end

    def update_category
      category.update!(attributes)
    end
  end
end
