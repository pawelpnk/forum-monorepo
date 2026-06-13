RSpec.describe Poll, type: :model do
  include ActiveSupport::Testing::TimeHelpers

  describe 'validations' do
    subject(:poll) { build(:poll, pollable: pollable, question: question) }

    let(:question) { 'Which feature next?' }
    let(:topic) { create(:topic) }
    let(:first_post) { create(:post, topic: topic) }

    context 'when pollable is the first topic post' do
      let(:pollable) { first_post }

      it 'is valid' do
        expect(poll).to be_valid
      end
    end

    context 'when pollable is a lounge post' do
      let(:pollable) { create(:lounge_post) }

      it 'is valid' do
        expect(poll).to be_valid
      end
    end

    context 'when pollable is a lounge reply' do
      let(:pollable) { create(:lounge_reply) }

      it 'is invalid' do
        expect(poll).not_to be_valid
        expect(poll.errors[:pollable_type]).to include('is not included in the list')
      end
    end

    context 'when pollable is not the first topic post' do
      let(:pollable) { create(:post, topic: topic) }

      before do
        first_post
      end

      it 'is invalid' do
        expect(poll).not_to be_valid
        expect(poll.errors[:pollable]).to include('must be the first post in the topic')
      end
    end

    context 'when question is blank' do
      let(:pollable) { first_post }
      let(:question) { '' }

      it 'is invalid' do
        expect(poll).not_to be_valid
        expect(poll.errors[:question]).to include("can't be blank")
      end
    end

    context 'when pollable already has a poll' do
      let(:pollable) { first_post }

      it 'is invalid' do
        create(:poll, pollable: pollable)

        expect(poll).not_to be_valid
        expect(poll.errors[:pollable_id]).to include('has already been taken')
      end
    end
  end

  describe '#expired?' do
    let(:current_time) { Time.zone.parse('2026-06-13 12:00:00') }

    it 'keeps polls without closes_at active forever' do
      poll = build(:poll, closes_at: nil)

      travel_to(current_time) do
        expect(poll).not_to be_expired
        expect(poll).to be_active
      end
    end

    it 'is active before closes_at' do
      poll = build(:poll, closes_at: current_time + 1.minute)

      travel_to(current_time) do
        expect(poll).not_to be_expired
        expect(poll).to be_active
      end
    end

    it 'is expired at closes_at' do
      poll = build(:poll, closes_at: current_time)

      travel_to(current_time) do
        expect(poll).to be_expired
        expect(poll).not_to be_active
      end
    end

    it 'is expired after closes_at' do
      poll = build(:poll, closes_at: current_time - 1.minute)

      travel_to(current_time) do
        expect(poll).to be_expired
        expect(poll).not_to be_active
      end
    end
  end
end
