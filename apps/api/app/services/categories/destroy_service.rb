module Categories
  class DestroyService
    def initialize(id:)
      @id = id
    end

    def call
      find_category
      destroy_category
    end

    private

    attr_reader :id, :category

    def find_category
      @category = Category.find(id)
    end

    def destroy_category
      category.destroy!
    end
  end
end
