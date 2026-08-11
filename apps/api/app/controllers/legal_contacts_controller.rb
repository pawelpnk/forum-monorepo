class LegalContactsController < ApplicationController
  def show
    render_payload(LegalContacts::ResponseService.new.call)
  end
end
