module LoungePosts
  class ShowQuery
    def initialize(id:)
      @id = id
    end

    def call
      LoungePost
        .includes(
          :reactions,
          { user: { avatar_attachment: :blob } },
          { poll: [ :poll_options, :poll_votes ] },
          images_attachments: :blob
        )
        .find(id)
    end

    private

    attr_reader :id
  end
end
