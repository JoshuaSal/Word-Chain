export type GameMode = 'lonely' | 'race' | 'quick-play' | 'free-for-all';

export type ScreenState =
  | 'home'          // Landing menu: choose mode or open tutorial
  | 'mode-setup'    // Configure hints toggle & hit Start
  | 'generating'    // Building the word chain board
  | 'guessing'      // Active gameplay loop
  | 'ended';        // Win or surrender reveal

export interface GameConfig {
  mode: GameMode;
  hintsEnabled: boolean;
}