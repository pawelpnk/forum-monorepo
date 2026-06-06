FactoryBot.define do
  factory :demo_email do
    sequence(:recipient_email) { |n| "recipient-#{n}@example.com" }
    subject { 'Forum email delivery test' }
    body_text { 'Application: Forum' }
    body_html { nil }
    kind { 'test_email' }
    metadata { {} }
    read_at { nil }
  end
end
