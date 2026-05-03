module Reactions
  class ToggleService
    def initialize(user:, reactable:, kind:)
      @user = user
      @reactable = reactable
      @kind = kind
    end

    def call
      raise ActiveRecord::RecordInvalid.new(reaction_record) unless reactable_by_user?

      ActiveRecord::Base.transaction do
        toggle_reaction
        reactable
      end
    end

    private

    attr_reader :user, :reactable, :kind

    def reactable_by_user?
      return false unless user

      return reactable.reactable_by?(user) if reactable.respond_to?(:reactable_by?)

      true
    end

    def toggle_reaction
      existing_reaction = reactable.reactions.find_by(user: user)
      return create_reaction if existing_reaction.blank?

      return existing_reaction.destroy! if existing_reaction.kind == kind

      existing_reaction.update!(kind: kind)
    end

    def create_reaction
      reactable.reactions.create!(user: user, kind: kind)
    end

    def reaction_record
      reactable.reactions.build(user: user, kind: kind).tap do |reaction|
        reaction.errors.add(:base, 'User cannot react to this resource')
      end
    end
  end
end
