class FilePackagesController < ApplicationController
  before_action :authenticate_user!

  def index
    file_packages = current_user.file_packages.with_attached_archive.latest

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

    render_file_package(file_package, status: :created)
  end

  def toggle_visibility
    file_package = FilePackages::UpdateVisibilityService.new(
      file_package: owned_file_package,
      public_access: visibility_params[:public_access]
    ).call

    render_file_package(file_package)
  end

  def destroy
    FilePackages::DestroyService.new(file_package: owned_file_package).call

    render_no_content
  end

  private

  def file_package_params
    params.require(:file_package).permit(:name, :password, :public_access, files: [])
  end

  def visibility_params
    params.require(:file_package).permit(:public_access)
  end

  def owned_file_package
    @owned_file_package ||= FilePackage.find(params[:id]).tap do |file_package|
      raise ForbiddenError, 'You can only manage your own packages' unless file_package.user_id == current_user.id
    end
  end

  def render_file_package(file_package, status: :ok)
    render_payload(
      {
        file_package: serialize_as_hash(
          blueprint: FilePackageBlueprint,
          value: file_package
        )
      },
      status: status
    )
  end
end
