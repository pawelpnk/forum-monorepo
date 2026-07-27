class UsersController < ApplicationController
  def show
    show_payload = Users::ShowPayloadBuilder.new(username: params[:username], current_user: current_user).call

    render_payload(
      {
        user: serialize_as_hash(
          blueprint: PublicUserBlueprint,
          value: show_payload[:user],
          options: serialization_options
        ),
        stats: show_payload[:stats],
        recent_topics: show_payload[:recent_topics],
        recent_posts: show_payload[:recent_posts]
      }
    )
  end
end
