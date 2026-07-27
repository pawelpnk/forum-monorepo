RSpec.describe Games::Scores::CreateResponseService do
  describe '#call' do
    subject(:create_response) do
      described_class.new(
        user: user,
        game_key: game_key,
        attributes: attributes
      ).call
    end

    let(:user) { create(:user) }
    let(:game_key) { 'snake' }
    let(:attributes) { { score: 1200, duration_ms: 90_000, metadata: { length: 8 } } }
    let(:score) { instance_double(GameScore) }
    let(:response_payload) do
      {
        score: { id: 1, game_key: 'snake', score: 1200 },
        leaderboard: [],
        personal_best: nil
      }
    end
    let(:submit_score_service) { instance_double(Games::SubmitScoreService, call: score) }
    let(:response_builder) { instance_double(Games::ScoreSubmissionResponseBuilder, call: response_payload) }

    before do
      allow(Games::SubmitScoreService).to receive(:new).and_return(submit_score_service)
      allow(Games::ScoreSubmissionResponseBuilder).to receive(:new).and_return(response_builder)
    end

    it 'submits the score' do
      create_response

      expect(Games::SubmitScoreService).to have_received(:new).with(
        user: user,
        game_key: game_key,
        attributes: attributes
      )
      expect(submit_score_service).to have_received(:call)
    end

    it 'builds the score submission response payload' do
      create_response

      expect(Games::ScoreSubmissionResponseBuilder).to have_received(:new).with(score: score, user: user)
      expect(response_builder).to have_received(:call)
    end

    it 'returns the response payload' do
      expect(create_response).to eq(response_payload)
    end
  end
end
