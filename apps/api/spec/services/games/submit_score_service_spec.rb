RSpec.describe Games::SubmitScoreService do
  subject(:call_service) { service.call }

  let(:user) { create(:user) }
  let(:game_key) { 'snake' }
  let(:attributes) do
    {
      score: 1200,
      duration_ms: 90_000,
      metadata: {
        length: 8,
        board_width: 20,
        board_height: 20
      }
    }
  end
  let(:service) { described_class.new(user: user, game_key: game_key, attributes: attributes) }

  it 'creates snake score' do
    expect { call_service }.to change(GameScore, :count).by(1)
  end

  it 'stores metadata' do
    expect(call_service.metadata).to include('length' => 8, 'board_width' => 20, 'board_height' => 20)
  end

  it 'returns score' do
    expect(call_service).to have_attributes(user: user, game_key: 'snake', score: 1200)
  end

  context 'with tetris game key' do
    let(:game_key) { 'tetris' }
    let(:attributes) do
      {
        score: 2400,
        duration_ms: 120_000,
        metadata: {
          lines: 12,
          level: 4
        }
      }
    end

    it 'creates tetris score' do
      expect(call_service).to have_attributes(game_key: 'tetris', score: 2400)
    end
  end

  context 'with breakout game key' do
    let(:game_key) { 'breakout' }
    let(:attributes) do
      {
        score: 1800,
        duration_ms: 150_000,
        metadata: {
          level: 3,
          lives: 1,
          bricks_cleared: 48
        }
      }
    end

    it 'creates breakout score' do
      expect(call_service).to have_attributes(game_key: 'breakout', score: 1800)
    end
  end

  context 'with dx_ball game key' do
    let(:game_key) { 'dx_ball' }
    let(:attributes) do
      {
        score: 2600,
        duration_ms: 180_000,
        metadata: {
          level: 4,
          lives: 2,
          bricks_cleared: 52
        }
      }
    end

    it 'creates dx_ball score' do
      expect(call_service).to have_attributes(game_key: 'dx_ball', score: 2600)
    end
  end

  context 'with 2048 game key' do
    let(:game_key) { 'twenty_forty_eight' }
    let(:attributes) do
      {
        score: 4096,
        duration_ms: 210_000,
        metadata: {
          moves: 144,
          max_tile: 2048,
          won: true
        }
      }
    end

    it 'creates 2048 score' do
      expect(call_service).to have_attributes(game_key: 'twenty_forty_eight', score: 4096)
    end
  end

  context 'with dino runner game key' do
    let(:game_key) { 'dino_runner' }
    let(:attributes) do
      {
        score: 720,
        duration_ms: 65_000,
        metadata: {
          distance: 1480,
          max_speed: 540,
          run_end_reason: 'automatic'
        }
      }
    end

    it 'creates dino runner score' do
      expect(call_service).to have_attributes(game_key: 'dino_runner', score: 720)
    end
  end

  context 'with minesweeper difficulty game keys' do
    let(:attributes) do
      {
        score: 24_820,
        duration_ms: 180_000,
        metadata: {
          difficulty: 'medium',
          elapsed_seconds: 180,
          mines: 24,
          won: true
        }
      }
    end

    %w[minesweeper_easy minesweeper_medium minesweeper_hard].each do |key|
      context "with #{key} game key" do
        let(:game_key) { key }

        it 'creates minesweeper score' do
          expect(call_service).to have_attributes(game_key: key, score: 24_820)
        end
      end
    end
  end

  context 'with spider solitaire difficulty game keys' do
    let(:attributes) do
      {
        score: 3200,
        duration_ms: 420_000,
        metadata: {
          difficulty: 'hard',
          level: 3,
          completed_boards: 2,
          completed_sequences: 17
        }
      }
    end

    %w[spider_solitaire_easy spider_solitaire_medium spider_solitaire_hard].each do |key|
      context "with #{key} game key" do
        let(:game_key) { key }

        it 'creates spider solitaire score' do
          expect(call_service).to have_attributes(game_key: key, score: 3200)
        end
      end
    end
  end

  context 'with invalid game key' do
    let(:game_key) { 'pong' }

    it 'raises not found' do
      expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end

  context 'with invalid score' do
    let(:attributes) { { score: -1 } }

    it 'raises validation error' do
      expect { call_service }.to raise_error(ValidationError, 'Validation failed')
    end
  end

  context 'with invalid metadata' do
    let(:attributes) { { score: 10, metadata: { board_width: 0 } } }

    it 'raises validation error' do
      expect { call_service }.to raise_error(ValidationError, 'Validation failed')
    end
  end
end
