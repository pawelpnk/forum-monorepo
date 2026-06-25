class FilePackagesController < ApplicationController
  before_action :authenticate_user!

  def index
    file_packages = FilePackages::ListQuery.new(user: current_user).call

    render_payload(
      {
        file_packages: serialize_as_hash(
          blueprint: FilePackageBlueprint,
          value: file_packages
        )
      }
    )
  end

  def create
    file_package = FilePackages::CreateService.new(
      user: current_user,
      name: file_package_params[:name],
      files: file_package_params[:files],
      password: file_package_params[:password],
      public_access: file_package_params[:public_access]
    ).call

    render_payload(
      {
        file_package: serialize_as_hash(
          blueprint: FilePackageBlueprint,
          value: file_package
        )
      },
      status: :created
    )
  end

  def toggle_visibility
    file_package = FilePackages::ToggleVisibilityService.new(
      user: current_user,
      id: params[:id],
      public_access: visibility_params[:public_access]
    ).call

    render_payload(
      {
        file_package: serialize_as_hash(
          blueprint: FilePackageBlueprint,
          value: file_package
        )
      }
    )
  end

  def destroy
    FilePackages::DestroyService.new(
      user: current_user,
      id: params[:id]
    ).call

    render_no_content
  end

  private

  def file_package_params
    params.require(:file_package).permit(:name, :password, :public_access, files: [])
  end

  def visibility_params
    params.require(:file_package).permit(:public_access)
  end
end
