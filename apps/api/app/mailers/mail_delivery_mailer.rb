class MailDeliveryMailer < ApplicationMailer
  def generic_email(recipient_email:, subject:, body_text:, body_html: nil)
    mail(to: recipient_email, subject: subject) do |format|
      format.text { render plain: body_text }
      format.html { render html: body_html.html_safe } if body_html.present?
    end
  end
end
