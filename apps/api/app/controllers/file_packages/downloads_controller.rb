module FilePackages
  class DownloadsController < ApplicationController
    def show
      download = FilePackages::Downloads::ShowService.new(
        download_token: params[:download_token],
        current_user: current_user
      ).call

      send_data(
        download[:data],
        filename: download[:filename],
        type: download[:type],
        disposition: download[:disposition]
      )
    end
  end
end
