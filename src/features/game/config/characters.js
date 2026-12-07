import capybaraSheet from "@/assets/images/game/characters/capybara/spritesheet.png";

export const CHARACTER_CONFIGS = {
  capybara: {
    key: "capybara",
    displayName: "Capybara",
    spriteSheet: capybaraSheet,
    frameWidth: 64,
    frameHeight: 64,
    // Row 0 hiện có 6 frame idle (64x64). Khi thêm hàng mới vào spritesheet.png,
    // chỉ cần cập nhật row / frames cho từng trạng thái bên dưới.
    animations: {
      FULL: { row: 0, frames: 6, fps: 7 },
      NORMAL: { row: 0, frames: 6, fps: 6 },
      PECKISH: { row: 0, frames: 6, fps: 5 },
      HUNGRY: { row: 0, frames: 6, fps: 4 },
      HIBERNATING: { row: 0, frames: 6, fps: 2 },
      EAT: { row: 0, frames: 6, fps: 9 },
    },
  },
};

export function getCharacterConfig(characterKey) {
  return CHARACTER_CONFIGS[characterKey] || CHARACTER_CONFIGS.capybara;
}

export const PET_STATE_META = {
  FULL: { label: "No bụng", tone: "full" },
  NORMAL: { label: "Bình thường", tone: "normal" },
  PECKISH: { label: "Hơi đói", tone: "peckish" },
  HUNGRY: { label: "Đói", tone: "hungry" },
  HIBERNATING: { label: "Ngủ đông", tone: "hibernating" },
};
