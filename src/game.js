import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

const $ = (selector) => document.querySelector(selector);
const SAVE_KEY = "dtu-quang-trung-save";
const KEY_BINDINGS_KEY = `${SAVE_KEY}-key-bindings`;
const MUSIC_KEY = `${SAVE_KEY}-music`;
const MUSIC_VOLUME_KEY = `${SAVE_KEY}-music-volume`;
const GAME_SOUND_KEY = `${SAVE_KEY}-game-sounds`;
const GAME_SOUND_VOLUME_KEY = `${SAVE_KEY}-game-sound-volume`;
const sceneRoot = $("#scene-root");
const startScreen = $("#start-screen");
const titleScreen = $("#title-screen");
const shiftBriefing = $("#shift-briefing");
const startButton = $("#start-button");
const titleStartButton = $("#title-start-button");
const beginShiftButton = $("#begin-shift-button");
const loadingError = $("#loading-error");
const canvasMap = $("#minimap");
const mapContext = canvasMap.getContext("2d");
const clock = new THREE.Clock();
const backgroundMusic = new Audio("./assets/audio/01_ngay_truoc_cong_truong.mp3");
backgroundMusic.loop = true;
backgroundMusic.preload = "none";
const cardScanSound = new Audio(new URL("../assets/audio/sfx_quet_the_sinh_vien.wav", import.meta.url));
cardScanSound.preload = "auto";

const WORLD = {
  entryGateZ: -21,
  entryLaneX: -4,
  exitLaneX: 4,
  entryStopZ: -23,
  exitStopZ: -18.5,
  parkingX: 0,
  parkingZ: 42.2,
  parkingWidth: 26,
  parkingDepth: 24,
};
const FRONT_GATE_PIER_X = 10.5;
const FRONT_GATE_PIER_WIDTH = 1.6;
const FRONT_GATE_PIER_BASE_WIDTH_EXTRA = 0.22;
const FRONT_GATE_PIER_DEPTH = 1.25;
const FRONT_GATE_PIER_BASE_DEPTH_EXTRA = 0.23;
const FRONT_GATE_SENSOR_PAD_OFFSET = 1;
const FRONT_GATE_SENSOR_PAD_SIZE = 0.8;
const CONCRETE_APRON_WIDTH =
  FRONT_GATE_PIER_X * 2 + FRONT_GATE_PIER_WIDTH + FRONT_GATE_PIER_BASE_WIDTH_EXTRA;
const CONCRETE_APRON_DEPTH = 16;
const CONCRETE_APRON_SURFACE_Y = -0.033;
const CONCRETE_APRON_GATE_EDGE_Z =
  WORLD.entryGateZ - FRONT_GATE_SENSOR_PAD_OFFSET + FRONT_GATE_SENSOR_PAD_SIZE / 2;
const CONCRETE_APRON_CENTER_Z = CONCRETE_APRON_GATE_EDGE_Z + CONCRETE_APRON_DEPTH / 2;
const EXIT_QUEUE_SPACING = 2.2;
const PARKING_ROW_CAPACITY = 10;
const PARKING_COLUMNS = PARKING_ROW_CAPACITY;
const PARKING_QUEUE_ROWS = 2;
const PARKING_SLOT_SPACING = 2.2;
const PARKING_ROW_SPACING = 8;
const PARKING_COLUMN_CLEARANCE = 0.5;
const PARKING_AISLE_Z = WORLD.parkingZ - WORLD.parkingDepth / 2 - 1.2;
const PARKING_MAIN_ROW_Z = WORLD.parkingZ - 6;
const MAX_ACTIVE_STUDENTS = 18;
const MAX_WAITING_STUDENTS = 5;
const MAX_PARKING_FULL_NOTICES = 3;
const ENTRY_QUEUE_SPACING = 2.3;
const STUDENT_SPAWN_INTERVAL = 2;
const STUDENT_WALKWAY_POINTS = [{ x: 0, z: 23 }];

const GUARD_OFFICE_POSITION = { x: -14, z: -12 };
const GUARD_OFFICE_WIDTH = 4.8;
const GUARD_OFFICE_DEPTH = 2.8;
const GATE_PIER_HEIGHT = 7.9;
const CAMPUS_NAME_WALL_X = -17.4;
const CAMPUS_NAME_WALL_WIDTH = 12.2;
const CAMPUS_BOUNDS = { minX: -55, maxX: 55, minZ: -42, maxZ: 102 };
const MAP_BOUNDS = { ...CAMPUS_BOUNDS, maxX: 112 };
const FUGITIVE_ESCAPE_ROUTE = [
  { x: 4, z: -24 },
  { x: 28, z: -24 },
  { x: 51, z: -24 },
  { x: 60, z: -24 },
  { x: 64, z: -17 },
  { x: 70, z: -8 },
  { x: 78, z: -1 },
  { x: 88, z: 7 },
  { x: 98, z: 12 },
  { x: 105, z: 7 },
  { x: 108, z: -1 },
];
const PLAYER_HEIGHT = 1.85;
const MAX_JUMPABLE_OBSTACLE_HEIGHT = 0.85;
const MAX_JUMPABLE_OBSTACLE_WIDTH = 1.45;
const MAX_JUMPABLE_OBSTACLE_SPAN = 5.5;
const MAX_STEP_UP_HEIGHT = 0.32;
const WALKABLE_SCHOOL_SURFACE_PREFIXES = [
  "Classroom_Floor_Slab",
  "Corridor_Floor_Slab",
  "Classroom_Tile_Floor",
  "Stair_Step",
  "Stair_Mid_Landing",
  "Stairwell_Top_Landing",
  "Entrance_Step",
  "Accessibility_Ramp",
];
const GAME_MINUTES_PER_DAY = 24 * 60;
const GAME_MINUTES_PER_REAL_SECOND = 1;
const MORNING_MINUTE = 6 * 60;
const SLEEP_START_MINUTE = 18 * 60 + 30;
const MORNING_CLASS_START_MINUTE = 7 * 60 + 30;
const MORNING_CLASS_END_MINUTE = 11 * 60 + 30;
const AFTERNOON_CLASS_START_MINUTE = MORNING_CLASS_END_MINUTE;
const AFTERNOON_CLASS_END_MINUTE = 17 * 60 + 30;
const AUTO_STUDENT_DEPARTURE_MINUTE = 21 * 60;
const WORLD_TIME_KEYFRAMES = [
  { minute: 0, sky: 0x101827, fog: 0x1b2533, skyLight: 0x7d8fb1, groundLight: 0x202530, ambient: 0.4, sun: 0, moon: 0.34, sunColor: 0x7188b0 },
  { minute: 300, sky: 0x283248, fog: 0x33394b, skyLight: 0x8999b7, groundLight: 0x292a32, ambient: 0.48, sun: 0, moon: 0.3, sunColor: 0x8292b4 },
  { minute: 360, sky: 0x9a706d, fog: 0x76696c, skyLight: 0xe7ad82, groundLight: 0x4d4647, ambient: 0.82, sun: 0.45, moon: 0.04, sunColor: 0xffb875 },
  { minute: 450, sky: 0x9bbcc3, fog: 0x9bbcc3, skyLight: 0xdce9e5, groundLight: 0x4b5148, ambient: 1.35, sun: 1.9, moon: 0, sunColor: 0xffe6bf },
  { minute: 660, sky: 0x8dbdce, fog: 0x9bbcc3, skyLight: 0xdce9e5, groundLight: 0x4b5148, ambient: 2.05, sun: 3.25, moon: 0, sunColor: 0xffedcf },
  { minute: 930, sky: 0x9ebdc4, fog: 0xa2b9ba, skyLight: 0xdce8e7, groundLight: 0x4c514b, ambient: 1.72, sun: 2.7, moon: 0, sunColor: 0xffdcae },
  { minute: 1080, sky: 0xd9906b, fog: 0xb47d70, skyLight: 0xe2a47e, groundLight: 0x524445, ambient: 1.05, sun: 1.0, moon: 0, sunColor: 0xffa05f },
  { minute: 1110, sky: 0x9a6268, fog: 0x795e67, skyLight: 0xa99bb5, groundLight: 0x373542, ambient: 0.72, sun: 0.18, moon: 0.12, sunColor: 0xf58f6b },
  { minute: 1200, sky: 0x252d43, fog: 0x31394a, skyLight: 0x8493b2, groundLight: 0x292c38, ambient: 0.44, sun: 0, moon: 0.34, sunColor: 0x8795b8 },
  { minute: GAME_MINUTES_PER_DAY, sky: 0x101827, fog: 0x1b2533, skyLight: 0x7d8fb1, groundLight: 0x202530, ambient: 0.4, sun: 0, moon: 0.34, sunColor: 0x7188b0 },
];
const WORLD_TIME_COLOR_FRAMES = WORLD_TIME_KEYFRAMES.map(({ sky, fog, skyLight, groundLight, sunColor }) => ({
  sky: new THREE.Color(sky),
  fog: new THREE.Color(fog),
  skyLight: new THREE.Color(skyLight),
  groundLight: new THREE.Color(groundLight),
  sunColor: new THREE.Color(sunColor),
}));
const worldLightingFrame = {
  sky: new THREE.Color(),
  fog: new THREE.Color(),
  skyLight: new THREE.Color(),
  groundLight: new THREE.Color(),
  sunColor: new THREE.Color(),
  ambient: 0,
  sun: 0,
  moon: 0,
};

const ranks = [
  "BẢO VỆ TẬP SỰ",
  "NHÂN VIÊN AN NINH",
  "ĐIỀU PHỐI VIÊN",
  "TỔ TRƯỞNG CA TRỰC",
  "ĐỘI TRƯỞNG BẢO VỆ",
  "QUẢN LÝ KHUÔN VIÊN",
];

const MAX_EMPLOYEES = 8;
const PROFILE_GENDERS = ["nam", "nu", "khac"];
const PROFILE_GENDER_LABELS = { nam: "Nam", nu: "Nữ", khac: "Khác / Không muốn nêu" };
const MAX_PROFILE_AVATAR_DATA_LENGTH = 1_000_000;

const shopItems = [
  { id: "hat-security", slot: "hat", category: "Mũ", icon: "♟", name: "Mũ trực ban tiêu chuẩn", detail: "Trang bị ban đầu", price: 0, color: "#243a38" },
  { id: "jacket-uniform", slot: "jacket", category: "Áo", icon: "▰", name: "Áo đồng phục bảo vệ", detail: "Trang bị ban đầu", price: 0, color: "#2868a2" },
  { id: "pants-uniform", slot: "pants", category: "Quần", icon: "▤", name: "Quần đồng phục", detail: "Trang bị ban đầu", price: 0, color: "#343c37" },
  { id: "shoes-black", slot: "shoes", category: "Giày", icon: "◢", name: "Giày công tác", detail: "Trang bị ban đầu", price: 0, color: "#24211e" },
  { id: "cap-classic", slot: "hat", category: "Mũ", icon: "♟", name: "Mũ kê-pi trực ban", detail: "Form gọn, huy hiệu đồng", price: 140, color: "#243a38" },
  { id: "cap-field", slot: "hat", category: "Mũ", icon: "♟", name: "Mũ lưỡi trai dã chiến", detail: "Nhẹ, thoáng cho ca ngoài trời", price: 110, color: "#526444" },
  { id: "jacket-navy", slot: "jacket", category: "Áo", icon: "▰", name: "Áo khoác tuần tra", detail: "Áo khoác xanh than, phản quang nhẹ", price: 260, color: "#183f4b" },
  { id: "jacket-sand", slot: "jacket", category: "Áo", icon: "▰", name: "Áo gió công tác", detail: "Tông cát nhạt cho ngày nắng", price: 220, color: "#9b8060" },
  { id: "pants-cargo", slot: "pants", category: "Quần", icon: "▤", name: "Quần túi hộp", detail: "Dáng thoải mái, dễ vận động", price: 190, color: "#38493b" },
  { id: "boots-leather", slot: "shoes", category: "Giày", icon: "◢", name: "Giày da bảo vệ", detail: "Đế bám tốt, hợp ca dài", price: 240, color: "#201d19" },
  { id: "sneakers", slot: "shoes", category: "Giày", icon: "◢", name: "Giày thể thao", detail: "Nhẹ hơn khi di chuyển nhanh", price: 180, color: "#e5e3d6" },
  { id: "glasses", slot: "accessory", category: "Phụ kiện", icon: "◉", name: "Kính mát tuần tra", detail: "Phụ kiện thời trang", price: 120, color: "#2b3736" },
];

const missions = [
  { id: "check", icon: "▣", name: "Kiểm tra thẻ vào cổng", description: "Xác minh thẻ sinh viên hợp lệ ở làn vào và cho phép vào trường.", target: 3, rewardXP: 70, rewardMoney: 180 },
  { id: "park", icon: "⌖", name: "Xếp xe đúng ô", description: "Đến gần xe đã gửi và căn xe ngay ngắn vào vạch đỗ.", target: 2, rewardXP: 65, rewardMoney: 160 },
  { id: "exit", icon: "↗", name: "Điều phối tan học", description: "Kiểm tra thẻ ra cổng trước 21:00; sau đó sinh viên tự ra về.", target: 2, rewardXP: 90, rewardMoney: 220 },
  { id: "fugitive", icon: "!", name: "Ngăn chặn sinh viên trốn học", description: "Đuổi theo và bắt sinh viên bỏ trốn khỏi khuôn viên.", target: 1, rewardXP: 120, rewardMoney: 300 },
  { id: "staff", icon: "♙", name: "Tuyển đồng đội", description: "Thuê một nhân viên bảo vệ hỗ trợ làn vào.", target: 1, rewardXP: 100, rewardMoney: 260 },
];

const achievements = [
  { id: "check", icon: "▣", name: "Người gác cổng tận tâm", description: "Kiểm tra thẻ sinh viên hợp lệ tại cổng vào.", unit: "lượt", thresholds: [10, 50, 100], title: "Mắt Cổng Tinh Anh" },
  { id: "park", icon: "⌖", name: "Nhà xe ngăn nắp", description: "Hướng dẫn và xếp xe đúng ô, thẳng hàng.", unit: "xe", thresholds: [10, 50, 100], title: "Bậc Thầy Nhà Xe" },
  { id: "exit", icon: "↗", name: "Tan học an toàn", description: "Hỗ trợ sinh viên lấy xe và ra về đúng quy trình.", unit: "lượt", thresholds: [10, 50, 100], title: "Người Dẫn Lối An Toàn" },
  { id: "fugitive", icon: "!", name: "Tuần tra truy bắt", description: "Ngăn sinh viên trốn học và bảo vệ an ninh khuôn viên.", unit: "lượt", thresholds: [5, 20, 50], title: "Khắc Tinh Trốn Học" },
  { id: "staff", icon: "♙", name: "Đồng đội sát cánh", description: "Tuyển thêm nhân viên bảo vệ cho ca trực.", unit: "nhân viên", thresholds: [1, 3, 5], title: "Chỉ Huy Ca Trực" },
  { id: "level", icon: "↑", name: "Vững bước nghề nghiệp", description: "Phát triển cấp độ trong sự nghiệp bảo vệ.", unit: "cấp", thresholds: [10, 50, 100], title: "Huyền Thoại Bảo Vệ" },
  { id: "days", icon: "◷", name: "Bền bỉ với mái trường", description: "Sống và làm việc qua những ngày trực tại trường.", unit: "ngày", thresholds: [7, 30, 100], title: "Người Giữ Nhịp Khuôn Viên" },
];

const defaultSave = {
  level: 1,
  xp: 0,
  money: 360,
  gameDay: 1,
  gameMinutes: 7 * 60 + 30,
  counts: { check: 0, park: 0, exit: 0, fugitive: 0, staff: 0 },
  achievementStats: { check: 0, park: 0, exit: 0, fugitive: 0, staff: 0 },
  fugitiveDailyTarget: 0,
  fugitivesSpawnedToday: 0,
  fugitivePending: false,
  equippedTitle: "",
  completed: {},
  owned: ["hat-security", "jacket-uniform", "pants-uniform", "shoes-black"],
  equipped: { hat: "hat-security", jacket: "jacket-uniform", pants: "pants-uniform", shoes: "shoes-black", accessory: "" },
  employees: 0,
  profile: { name: "", gender: "", birthDate: "", avatar: "" },
};

const KEY_BINDING_SECTIONS = [
  {
    title: "DI CHUYỂN",
    actions: [
      { id: "forward", label: "Tiến lên" },
      { id: "back", label: "Lùi lại" },
      { id: "left", label: "Sang trái" },
      { id: "right", label: "Sang phải" },
    ],
  },
  {
    title: "THAO TÁC",
    actions: [
      { id: "sprint", label: "Chạy nhanh" },
      { id: "jump", label: "Nhảy" },
      { id: "interact", label: "Tương tác" },
      { id: "missions", label: "Mở nhiệm vụ" },
      { id: "shop", label: "Mở cửa hàng" },
      { id: "inventory", label: "Mở tủ đồ" },
      { id: "map", label: "Mở bản đồ toàn khuôn viên" },
    ],
  },
];

const KEY_BINDING_ACTIONS = KEY_BINDING_SECTIONS.flatMap((section) => section.actions);

const DEFAULT_KEY_BINDINGS = {
  forward: ["KeyW", "ArrowUp"],
  back: ["KeyS", "ArrowDown"],
  left: ["KeyA", "ArrowLeft"],
  right: ["KeyD", "ArrowRight"],
  sprint: ["ShiftLeft", "ShiftRight"],
  jump: ["Space"],
  interact: ["KeyE"],
  missions: ["KeyJ"],
  map: ["KeyM"],
  shop: ["KeyB"],
  inventory: ["KeyI"],
};

const KEY_CODE_LABELS = {
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  Space: "SPACE",
  ShiftLeft: "SHIFT",
  ShiftRight: "SHIFT",
  Backquote: "`",
  Minus: "-",
  Equal: "=",
  BracketLeft: "[",
  BracketRight: "]",
  Backslash: "\\",
  Semicolon: ";",
  Quote: "'",
  Comma: ",",
  Period: ".",
  Slash: "/",
};

function defaultKeyBindings() {
  return Object.fromEntries(Object.entries(DEFAULT_KEY_BINDINGS).map(([action, codes]) => [action, [...codes]]));
}

function isRebindableKeyCode(code) {
  return /^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Space|ShiftLeft|ShiftRight|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|Numpad([0-9]|Add|Subtract|Multiply|Divide|Decimal))$/.test(code);
}

function readKeyBindings() {
  try {
    const raw = localStorage.getItem(KEY_BINDINGS_KEY);
    if (!raw) return defaultKeyBindings();
    const loaded = JSON.parse(raw);
    if (!loaded || typeof loaded !== "object" || Array.isArray(loaded)) {
      throw new TypeError("Dữ liệu phím điều khiển không đúng định dạng.");
    }

    const bindings = {};
    const assignedCodes = new Set();
    for (const { id } of KEY_BINDING_ACTIONS) {
      const mapKeys = ["KeyM", ...Array.from({ length: 26 }, (_, index) => `Key${String.fromCharCode(65 + index)}`)];
      const codes = id === "map" && loaded[id] === undefined
        ? [mapKeys.find((code) => !assignedCodes.has(code)) || "Digit0"]
        : loaded[id];
      if (!Array.isArray(codes) || codes.length < 1 || codes.length > 2
        || new Set(codes).size !== codes.length
        || codes.some((code) => typeof code !== "string" || !isRebindableKeyCode(code))
        || (id !== "sprint" && codes.some((code) => code === "ShiftLeft" || code === "ShiftRight"))
        || codes.some((code) => assignedCodes.has(code))) {
        return defaultKeyBindings();
      }
      bindings[id] = [...codes];
      codes.forEach((code) => assignedCodes.add(code));
    }
    return bindings;
  } catch (error) {
    console.warn("Không thể đọc phím điều khiển đã lưu; dùng phím mặc định.", error);
    return defaultKeyBindings();
  }
}

let keyBindings = readKeyBindings();

function formatKeyCode(code) {
  if (KEY_CODE_LABELS[code]) return KEY_CODE_LABELS[code];
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (code.startsWith("Numpad")) return `NUM ${code.slice(6)}`;
  return code;
}

function getKeyBindingLabel(actionId) {
  return [...new Set(keyBindings[actionId].map(formatKeyCode))].join(" / ");
}

function saveKeyBindings() {
  try {
    localStorage.setItem(KEY_BINDINGS_KEY, JSON.stringify(keyBindings));
    return true;
  } catch (error) {
    console.error("Không thể lưu phím điều khiển.", error);
    return false;
  }
}

function readMusicEnabled() {
  try {
    const stored = localStorage.getItem(MUSIC_KEY);
    if (stored === null) return true;
    if (stored === "true") return true;
    if (stored === "false") return false;
    throw new TypeError("Cài đặt nhạc nền không đúng định dạng.");
  } catch (error) {
    console.warn("Không thể đọc cài đặt nhạc nền; mặc định bật nhạc.", error);
    return true;
  }
}

let musicEnabled = readMusicEnabled();

function readGameSoundEnabled() {
  try {
    const stored = localStorage.getItem(GAME_SOUND_KEY);
    if (stored === null) return true;
    if (stored === "true") return true;
    if (stored === "false") return false;
    throw new TypeError("Cài đặt âm thanh game không đúng định dạng.");
  } catch (error) {
    console.warn("Không thể đọc cài đặt âm thanh game; mặc định bật hiệu ứng.", error);
    return true;
  }
}

let gameSoundEnabled = readGameSoundEnabled();

function readMusicVolume() {
  try {
    const stored = localStorage.getItem(MUSIC_VOLUME_KEY);
    if (stored === null) return 30;
    const volume = Number(stored);
    if (Number.isInteger(volume) && volume >= 0 && volume <= 100) return volume;
    throw new TypeError("Mức âm lượng nhạc không đúng định dạng.");
  } catch (error) {
    console.warn("Không thể đọc âm lượng nhạc đã lưu; dùng mức 30%.", error);
    return 30;
  }
}

let musicVolume = readMusicVolume();
backgroundMusic.volume = musicVolume / 100;

function readGameSoundVolume() {
  try {
    const stored = localStorage.getItem(GAME_SOUND_VOLUME_KEY);
    if (stored === null) return 80;
    const volume = Number(stored);
    if (Number.isInteger(volume) && volume >= 0 && volume <= 100) return volume;
    throw new TypeError("Âm lượng âm thanh game không đúng định dạng.");
  } catch (error) {
    console.warn("Không thể đọc âm lượng âm thanh game; dùng mức 80%.", error);
    return 80;
  }
}

let gameSoundVolume = readGameSoundVolume();
cardScanSound.volume = gameSoundVolume / 100;

function updateMusicVolume(value, persist = false) {
  const volume = Number(value);
  if (!Number.isInteger(volume) || volume < 0 || volume > 100) return;
  musicVolume = volume;
  backgroundMusic.volume = volume / 100;
  const output = $("#music-volume-value");
  if (output) output.textContent = `${volume}%`;
  const slider = $("#music-volume");
  if (slider) slider.setAttribute("aria-valuetext", `${volume}%`);
  if (!persist) return;
  try {
    localStorage.setItem(MUSIC_VOLUME_KEY, String(volume));
  } catch (error) {
    console.error("Không thể lưu âm lượng nhạc.", error);
    showToast("Đã đổi âm lượng cho phiên này nhưng không lưu được cài đặt.", "warn");
  }
}

function updateGameSoundVolume(value, persist = false) {
  const volume = Number(value);
  if (!Number.isInteger(volume) || volume < 0 || volume > 100) return;
  gameSoundVolume = volume;
  cardScanSound.volume = volume / 100;
  const output = $("#game-sound-volume-value");
  if (output) output.textContent = `${volume}%`;
  const slider = $("#game-sound-volume");
  if (slider) slider.setAttribute("aria-valuetext", `${volume}%`);
  if (!persist) return;
  try {
    localStorage.setItem(GAME_SOUND_VOLUME_KEY, String(volume));
  } catch (error) {
    console.error("Không thể lưu âm lượng âm thanh game.", error);
    showToast("Đã đổi âm lượng cho phiên này nhưng không lưu được cài đặt.", "warn");
  }
}

function syncBackgroundMusic() {
  if (!musicEnabled || !running) {
    backgroundMusic.pause();
    return;
  }
  if (!backgroundMusic.paused) return;
  backgroundMusic.play().catch((error) => {
    if (!musicEnabled || !running) return;
    console.error("Không thể phát nhạc nền.", error);
    showToast("Không phát được nhạc nền. Hãy kiểm tra tệp nhạc.", "warn");
  });
}

function playCardScanSound() {
  if (!gameSoundEnabled || gameSoundVolume === 0) return;
  cardScanSound.volume = gameSoundVolume / 100;
  cardScanSound.pause();
  cardScanSound.currentTime = 0;
  cardScanSound.play().catch((error) => {
    if (!gameSoundEnabled) return;
    console.error("Không thể phát âm thanh soát thẻ.", error);
    showToast("Không phát được âm thanh soát thẻ.", "warn");
  });
}

function toggleBackgroundMusic() {
  musicEnabled = !musicEnabled;
  let saved = true;
  try {
    localStorage.setItem(MUSIC_KEY, String(musicEnabled));
  } catch (error) {
    saved = false;
    console.error("Không thể lưu cài đặt nhạc nền.", error);
  }
  syncBackgroundMusic();
  renderSettings();
  showToast(saved
    ? `Đã ${musicEnabled ? "bật" : "tắt"} nhạc nền.`
    : "Đã đổi nhạc nền cho phiên này nhưng không lưu được cài đặt.", saved ? undefined : "warn");
}

function toggleGameSound() {
  gameSoundEnabled = !gameSoundEnabled;
  let saved = true;
  try {
    localStorage.setItem(GAME_SOUND_KEY, String(gameSoundEnabled));
  } catch (error) {
    saved = false;
    console.error("Không thể lưu cài đặt âm thanh game.", error);
  }
  if (!gameSoundEnabled) {
    cardScanSound.pause();
    cardScanSound.currentTime = 0;
  }
  renderSettings();
  showToast(saved
    ? `Đã ${gameSoundEnabled ? "bật" : "tắt"} âm thanh game.`
    : "Đã đổi âm thanh cho phiên này nhưng không lưu được cài đặt.", saved ? undefined : "warn");
}

function updateKeyHintLabels() {
  document.querySelectorAll("[data-key-hint]").forEach((element) => {
    const actionId = element.dataset.keyHint;
    const label = actionId === "movement"
      ? ["forward", "left", "back", "right"].map((id) => formatKeyCode(keyBindings[id][0])).join(" / ")
      : getKeyBindingLabel(actionId);
    element.textContent = label;
  });
  document.querySelectorAll("[data-hotkey]").forEach((button) => {
    const actionId = button.dataset.hotkey;
    const label = { missions: "Nhiệm vụ", map: "Bản đồ", shop: "Cửa hàng", inventory: "Tủ đồ" }[actionId];
    if (label) button.title = `${label} (${getKeyBindingLabel(actionId)})`;
    if (actionId === "map") {
      button.setAttribute("aria-label", `${mapExpanded ? "Đóng" : "Mở"} bản đồ toàn khuôn viên (${getKeyBindingLabel(actionId)}${mapExpanded ? " hoặc Esc" : ""})`);
    }
  });
}

function readSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return structuredClone(defaultSave);
    const loaded = JSON.parse(raw);
    if (!loaded || typeof loaded !== "object" || Array.isArray(loaded)) {
      throw new TypeError("Dữ liệu tiến trình không đúng định dạng.");
    }
    const toSaveInteger = (value, fallback = 0) => Number.isSafeInteger(value) ? Math.max(0, value) : fallback;
    const level = Math.max(1, toSaveInteger(loaded.level, defaultSave.level));
    const xp = Math.min(toSaveInteger(loaded.xp), xpForNextLevel(level) - 1);
    const gameDay = Math.max(1, toSaveInteger(loaded.gameDay, defaultSave.gameDay));
    const fugitiveDailyTarget = Math.min(2, toSaveInteger(loaded.fugitiveDailyTarget));
    const fugitivesSpawnedToday = Math.min(fugitiveDailyTarget, toSaveInteger(loaded.fugitivesSpawnedToday));
    const fugitivePending = loaded.fugitivePending === true && fugitivesSpawnedToday > 0;
    const gameMinutes = Number.isSafeInteger(loaded.gameMinutes)
      && loaded.gameMinutes >= 0
      && loaded.gameMinutes < GAME_MINUTES_PER_DAY
      ? loaded.gameMinutes
      : defaultSave.gameMinutes;
    const loadedCounts = loaded.counts && typeof loaded.counts === "object" ? loaded.counts : {};
    const loadedCompleted = loaded.completed && typeof loaded.completed === "object" ? loaded.completed : {};
    const counts = Object.fromEntries(missions.map((mission) => [
      mission.id,
      Math.min(mission.target, toSaveInteger(loadedCounts[mission.id])),
    ]));
    const loadedStats = loaded.achievementStats && typeof loaded.achievementStats === "object" && !Array.isArray(loaded.achievementStats)
      ? loaded.achievementStats
      : {};
    const achievementStats = Object.fromEntries(missions.map((mission) => {
      const max = achievements.find((achievement) => achievement.id === mission.id)?.thresholds[2] || mission.target;
      const legacyValue = mission.id === "staff" ? toSaveInteger(loaded.employees) : counts[mission.id];
      return [mission.id, Math.min(max, Math.max(toSaveInteger(loadedStats[mission.id]), legacyValue))];
    }));
    const completed = Object.fromEntries(missions.map((mission) => [
      mission.id,
      loadedCompleted[mission.id] === true || counts[mission.id] >= mission.target,
    ]));
    for (const mission of missions) {
      if (completed[mission.id]) counts[mission.id] = mission.target;
    }
    const loadedOwned = Array.isArray(loaded.owned)
      ? loaded.owned.filter((id) => shopItems.some((item) => item.id === id))
      : defaultSave.owned;
    const owned = [...new Set([...defaultSave.owned, ...loadedOwned])];
    const loadedEquipped = loaded.equipped && typeof loaded.equipped === "object" ? loaded.equipped : {};
    const equipped = { ...defaultSave.equipped };
    for (const slot of Object.keys(equipped)) {
      const item = shopItems.find((entry) => entry.id === loadedEquipped[slot] && entry.slot === slot && owned.includes(entry.id));
      if (item) equipped[slot] = item.id;
    }
    const achievementData = { level, gameDay, achievementStats };
    const unlockedTitleIds = achievements
      .filter((achievement) => achievementStars(achievement, achievementData) === 3)
      .map((achievement) => achievement.id);
    return {
      ...defaultSave,
      ...loaded,
      level,
      xp,
      money: toSaveInteger(loaded.money, defaultSave.money),
      gameDay,
      gameMinutes,
      counts,
      achievementStats,
      fugitiveDailyTarget,
      fugitivesSpawnedToday,
      fugitivePending,
      equippedTitle: unlockedTitleIds.includes(loaded.equippedTitle) ? loaded.equippedTitle : "",
      completed,
      owned,
      equipped,
      employees: Math.min(MAX_EMPLOYEES, toSaveInteger(loaded.employees)),
      profile: normalizeProfile(loaded.profile),
    };
  } catch (error) {
    console.warn("Không thể đọc tiến trình đã lưu; bắt đầu với ca trực mới.", error);
    return structuredClone(defaultSave);
  }
}

const save = readSave();
let storageAvailable = true;
let renderer;
let scene;
let camera;
let campusGateLed;
let hemisphereLight;
let sunLight;
let moonLight;
let sunOrb;
let moonOrb;
let starField;
let officeDoor;
let officeDoorCollider;
let officeDoorAngle = 0;
let player;
let playerVisual;
let playerGear;
let schoolTemplate;
let officeTemplate;
let benchTemplate;
let classroomRoutes = [];
let seatedVisual;
let seatedGear;
let pointerLocked = false;
let running = false;
let thirdPersonView = false;
let assetsReady = false;
let currentPanel = "";
let captureReportOpen = false;
let nextParkingQueueOrder = 0;
let profileEditExpanded = false;
let mapExpanded = false;
let pendingKeyBinding = "";
let sitting = false;
let sleeping = false;
let activeBench = null;
let toastTimer = 0;
let parkingCapacityNoticeTimer = 0;
let parkingCapacityNoticeHideTimer = 0;
let shiftElapsed = 0;
let gameMinuteAccumulator = 0;
let sleepTimer = 0;
let spawnTimer = STUDENT_SPAWN_INTERVAL;
let fugitiveSpawnTimer = 20;
let staffTimer = 0;
let mapTimer = 0;
let yaw = 0;
let pitch = 0;
let jumpVelocity = 0;
let nextStudentId = 1;
let nextExitQueueOrder = 0;
let parkingFullNoticeCount = 0;
let assetWarningCount = 0;
const pressedKeys = new Set();
const capturedKeyCodes = new Set();
const touchKeys = new Set();
const students = [];
const employees = [];
const nightLights = [];
let nightGlowTexture = null;
const characterTemplates = {};
const bikeTemplates = {};
const desiredDirection = new THREE.Vector3();
const cameraTargetPosition = new THREE.Vector3();
const cameraBoom = new THREE.Vector3();
const cameraSamplePosition = new THREE.Vector3();
const benches = [];
const sleepBeds = [];
const blockingObjects = [];
const playerColliders = [];
const schoolMeshColliders = [];
const schoolWalkableSurfaces = [];
const schoolCollisionRaycaster = new THREE.Raycaster();
const schoolCollisionMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
const schoolCollisionOrigin = new THREE.Vector3();
const schoolMovementDirection = new THREE.Vector3();
const schoolMovementSide = new THREE.Vector3();
const schoolMovementOffsetFactors = [-0.85, -0.4, 0, 0.4, 0.85];
const schoolCollisionIntersections = [];
const schoolSupportRaycaster = new THREE.Raycaster();
const schoolSupportOrigin = new THREE.Vector3();
const schoolSupportDirection = new THREE.Vector3(0, -1, 0);
const schoolSupportNormal = new THREE.Vector3();
const schoolSupportNormalMatrix = new THREE.Matrix3();
const schoolSupportIntersections = [];
const schoolCollisionDirections = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2;
  return new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
});
const parkingColumnBounds = [];
const playerRadius = 0.38;

const playerStart = new THREE.Vector3(WORLD.entryLaneX, 0, -5);
const studentNames = [
  "Nguyễn Minh Anh", "Trần Quang Huy", "Lê Bảo Ngọc", "Phạm Gia Bảo",
  "Võ Hoàng Yến", "Đặng Nhật Nam", "Ngô Thu Hà", "Bùi Đức Anh",
  "Trương Khánh Linh", "Đỗ Tuấn Kiệt", "Phan Thảo Vy", "Lý Quốc Bảo",
];
const studentModels = ["casualMale", "casualFemale"];
const bikeColors = [0x314d5b, 0x8e573d, 0x526448, 0x9a3f35, 0x56545a, 0x777e70];

function saveProgress() {
  if (!storageAvailable) return false;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    return true;
  } catch (error) {
    storageAvailable = false;
    console.warn("Không thể lưu tiến trình vào bộ nhớ trình duyệt.", error);
    showToast("Không lưu được tiến trình trong trình duyệt này.", "warn");
    return false;
  }
}

function showToast(message, kind = "") {
  const toast = $("#toast");
  toast.textContent = message;
  toast.className = `toast is-visible${kind ? ` toast-${kind}` : ""}`;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.className = "toast";
  }, 2700);
}

function showParkingCapacityNotice() {
  const notice = $("#parking-capacity-notice");
  if (!notice) return;

  const mainCapacity = getParkingSlotPositions().length;
  const queueCapacity = getParkingQueuePositions().length;
  const totalCapacity = mainCapacity + queueCapacity;
  const mainOccupied = students.filter((student) => student.parkingReserved && Number.isInteger(student.slot)).length;
  const waitingCount = students.filter((student) => (
    student.parkingReserved && Number.isInteger(student.parkingQueueIndex)
  )).length;
  const occupied = mainOccupied + waitingCount;
  const isFull = totalCapacity === 0 || occupied >= totalCapacity;
  const isMainFull = !isFull && mainCapacity > 0 && mainOccupied >= mainCapacity;

  $("#parking-capacity-count").textContent = `${occupied}/${totalCapacity} XE`;
  $("#parking-capacity-status").textContent = isFull
    ? "ĐÃ ĐẦY"
    : isMainFull
      ? `HÀNG CHÍNH ĐẦY · ${waitingCount} CHỜ`
      : "CÒN CHỖ";
  notice.classList.toggle("is-full", isFull);
  notice.classList.toggle("is-main-full", isMainFull);
  window.clearTimeout(parkingCapacityNoticeTimer);
  window.clearTimeout(parkingCapacityNoticeHideTimer);
  notice.hidden = false;
  window.requestAnimationFrame(() => notice.classList.add("is-visible"));
  parkingCapacityNoticeTimer = window.setTimeout(() => {
    notice.classList.remove("is-visible");
    parkingCapacityNoticeHideTimer = window.setTimeout(() => {
      if (!notice.classList.contains("is-visible")) notice.hidden = true;
    }, 200);
  }, 3000);
}

function moneyText(value) {
  return new Intl.NumberFormat("vi-VN").format(Math.max(0, Math.floor(value)));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character]);
}

function localDateInputValue(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function isValidBirthDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  const [year, month, day] = value.split("-").map(Number);
  return !Number.isNaN(date.getTime())
    && date.getFullYear() === year
    && date.getMonth() + 1 === month
    && date.getDate() === day
    && date <= new Date();
}

function normalizeProfile(profile) {
  const candidate = profile && typeof profile === "object" && !Array.isArray(profile) ? profile : {};
  const name = typeof candidate.name === "string" ? candidate.name.trim().slice(0, 24) : "";
  const gender = PROFILE_GENDERS.includes(candidate.gender) ? candidate.gender : "";
  const birthDate = isValidBirthDate(candidate.birthDate) ? candidate.birthDate : "";
  const avatar = typeof candidate.avatar === "string"
    && candidate.avatar.length <= MAX_PROFILE_AVATAR_DATA_LENGTH
    && /^data:image\/jpeg;base64,[a-z\d+/]+=*$/i.test(candidate.avatar)
    ? candidate.avatar
    : "";
  return { name, gender, birthDate, avatar };
}

function profileInitials(name = save.profile.name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "DT";
  return `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : ""}`.toUpperCase();
}

function updateAvatarElement(element) {
  if (!element) return;
  element.replaceChildren();
  if (save.profile.avatar) {
    const image = document.createElement("img");
    image.src = save.profile.avatar;
    image.alt = "";
    element.append(image);
  } else {
    element.textContent = profileInitials();
  }
}

function updateProfileIdentity() {
  const name = save.profile.name || "NHÂN VẬT";
  $("#hud-player-name").textContent = name;
  const title = $("#hud-player-title");
  if (title) title.textContent = achievements.find((achievement) => achievement.id === save.equippedTitle)?.title || "CHƯA CÓ DANH HIỆU";
  updateAvatarElement($("#hud-avatar"));
  updateAvatarElement($("#profile-avatar-preview"));
  const summaryName = $("#profile-summary-name");
  if (summaryName) summaryName.textContent = save.profile.name || "Chưa đặt tên";
}

function configureProfileSetup() {
  $("#setup-gender").value = save.profile.gender;
  $("#setup-birthdate").value = save.profile.birthDate;
  $("#setup-birthdate").max = localDateInputValue();
  $("#setup-name").value = save.profile.name;
  updateProfileSetupState();
}

function updateProfileSetupState() {
  const gender = $("#setup-gender");
  const birthDate = $("#setup-birthdate");
  const name = $("#setup-name");
  const nameValid = name.value.trim().length >= 2;
  birthDate.disabled = !nameValid;
  if (!nameValid) birthDate.value = "";
  const birthDateValid = nameValid && isValidBirthDate(birthDate.value);
  gender.disabled = !birthDateValid;
  if (!birthDateValid) gender.value = "";
  const genderValid = PROFILE_GENDERS.includes(gender.value);
  const complete = nameValid && birthDateValid && genderValid;
  startButton.disabled = !assetsReady || !complete;
  $(".button-label").textContent = !assetsReady
    ? "ĐANG TẢI KHUÔN VIÊN"
    : complete ? "BẮT ĐẦU CA TRỰC" : "HOÀN TẤT HỒ SƠ";
  $("#profile-setup-hint").textContent = !nameValid
    ? "Nhập tên nhân vật (ít nhất 2 ký tự) để tiếp tục."
    : !birthDateValid ? "Chọn ngày sinh hợp lệ để mở bước tiếp theo."
      : !genderValid ? "Chọn giới tính để hoàn tất hồ sơ."
        : "Thông tin được lưu trên thiết bị này và có thể sửa trong Cài đặt → Hồ sơ.";
}

function showProfileSetup() {
  titleScreen.classList.add("is-hidden");
  titleScreen.setAttribute("aria-hidden", "true");
  startScreen.classList.remove("is-hidden");
  startScreen.setAttribute("aria-hidden", "false");
  $("#setup-name").focus();
}

function returnToTitle() {
  startScreen.classList.add("is-hidden");
  startScreen.setAttribute("aria-hidden", "true");
  titleScreen.classList.remove("is-hidden");
  titleScreen.setAttribute("aria-hidden", "false");
  titleStartButton.focus();
}

function startGame(event) {
  event.preventDefault();
  updateProfileSetupState();
  if (!assetsReady || startButton.disabled) return;
  save.profile = normalizeProfile({
    name: $("#setup-name").value,
    gender: $("#setup-gender").value,
    birthDate: $("#setup-birthdate").value,
    avatar: save.profile.avatar,
  });
  saveProgress();
  updateProfileIdentity();
  $("#briefing-player-name").textContent = save.profile.name;
  updateKeyHintLabels();
  startScreen.classList.add("is-hidden");
  startScreen.setAttribute("aria-hidden", "true");
  shiftBriefing.hidden = false;
  beginShiftButton.focus();
}

function returnToProfile() {
  shiftBriefing.hidden = true;
  startScreen.classList.remove("is-hidden");
  startScreen.setAttribute("aria-hidden", "false");
  $("#setup-name").focus();
}

function beginShift() {
  if (!assetsReady || running) return;
  shiftBriefing.hidden = true;
  pressedKeys.clear();
  touchKeys.clear();
  running = true;
  syncBackgroundMusic();
  showGameHud();
  showParkingCapacityNotice();
  if (!save.fugitiveDailyTarget) {
    save.fugitiveDailyTarget = 1 + Math.floor(Math.random() * 2);
    fugitiveSpawnTimer = 14 + Math.random() * 12;
    saveProgress();
  }
  spawnTimer = nextStudentSpawnDelay();
  spawnStudent();
  renderer.domElement.focus();
  renderer.domElement.requestPointerLock?.();
}

function xpForNextLevel(level = save.level) {
  return 100 + Math.max(0, level - 1) * 55;
}

function addXP(amount, message = "") {
  save.xp += amount;
  let leveled = false;
  while (save.xp >= xpForNextLevel()) {
    save.xp -= xpForNextLevel();
    save.level += 1;
    leveled = true;
  }
  if (leveled) showToast(`LÊN CẤP ${String(save.level).padStart(2, "0")} · ${ranks[Math.min(save.level - 1, ranks.length - 1)]}`, "level");
  else if (message) showToast(`${message}  +${amount} XP`);
  updateHud();
  saveProgress();
}

function award(xp, credits, message) {
  save.money += credits;
  addXP(xp, message);
  updateHud();
}

function updateHud() {
  $("#level-value").textContent = String(save.level).padStart(2, "0");
  $("#money-value").textContent = moneyText(save.money);
  $("#panel-currency").textContent = `₫ ${moneyText(save.money)}`;
  $("#rank-label").textContent = ranks[Math.min(save.level - 1, ranks.length - 1)];
  updateProfileIdentity();
  const threshold = xpForNextLevel();
  $("#xp-label").textContent = `${save.xp} / ${threshold} XP`;
  $("#xp-fill").style.width = `${Math.min(100, (save.xp / threshold) * 100)}%`;
  renderMissionPeek();
  if (currentPanel) renderPanel(currentPanel);
}

function missionValue(mission) {
  return Math.min(mission.target, Number(save.counts[mission.id] || 0));
}

function recordMission(id) {
  const mission = missions.find((entry) => entry.id === id);
  if (!mission) return;
  save.counts[id] = Math.min(mission.target, Number(save.counts[id] || 0) + 1);
  const achievement = achievements.find((entry) => entry.id === id);
  if (achievement) {
    save.achievementStats[id] = Math.min(
      achievement.thresholds[2],
      Number(save.achievementStats[id] || 0) + 1,
    );
  }
  if (save.counts[id] >= mission.target && !save.completed[id]) {
    save.completed[id] = true;
    save.money += mission.rewardMoney;
    addXP(mission.rewardXP);
    showToast(`NHIỆM VỤ HOÀN THÀNH · +${moneyText(mission.rewardMoney)} ₫`, "level");
  } else {
    updateHud();
  }
  saveProgress();
}

function missionMarkup(mission) {
  const value = missionValue(mission);
  const done = Boolean(save.completed[mission.id]);
  const percent = Math.min(100, (value / mission.target) * 100);
  return `<article class="mission-card${done ? " is-done" : ""}">
    <div class="mission-card-head">
      <span class="mission-icon">${mission.icon}</span>
      <div class="mission-card-copy"><strong>${mission.name}</strong><p>${mission.description}</p></div>
      <span class="mission-reward">+${mission.rewardXP} XP</span>
    </div>
    <div class="mission-progress-line"><span>${done ? "HOÀN THÀNH" : "TIẾN ĐỘ"}</span><span>${value} / ${mission.target}</span></div>
    <div class="mission-progress-track"><div class="mission-progress-fill" style="width:${percent}%"></div></div>
  </article>`;
}

function renderMissionPeek() {
  const progress = $("#mission-progress-count");
  if (!progress) return;
  const completed = missions.filter((mission) => Boolean(save.completed[mission.id])).length;
  progress.textContent = `${completed} / ${missions.length} HOÀN THÀNH`;
}

function getMissionResetCountdown() {
  const minutesUntilMidnight = GAME_MINUTES_PER_DAY - save.gameMinutes;
  const elapsedMinute = gameMinuteAccumulator;
  const secondsUntilReset = Math.max(
    0,
    Math.ceil((minutesUntilMidnight - elapsedMinute) / GAME_MINUTES_PER_REAL_SECOND),
  );
  const minutes = Math.floor(secondsUntilReset / 60);
  const seconds = secondsUntilReset % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateMissionResetCountdown() {
  const element = $("#mission-reset-countdown");
  if (!element) return;
  const countdown = getMissionResetCountdown();
  if (element.textContent !== countdown) element.textContent = countdown;
}

function missionResetCountdownMarkup() {
  return `<div class="mission-reset-countdown-card">
    <span class="mission-reset-icon" aria-hidden="true">↻</span>
    <span class="mission-reset-copy"><strong>LÀM MỚI NHIỆM VỤ SAU</strong><small>Đếm đến 00:00 trong game</small></span>
    <strong id="mission-reset-countdown" class="mission-reset-time" aria-live="off">${getMissionResetCountdown()}</strong>
  </div>`;
}

function resetDailyMissions() {
  save.counts = Object.fromEntries(missions.map((mission) => [mission.id, 0]));
  save.completed = Object.fromEntries(missions.map((mission) => [mission.id, false]));
  for (const student of students.filter((actor) => actor.state === "fleeing")) finishActor(student);
  save.fugitiveDailyTarget = 1 + Math.floor(Math.random() * 2);
  save.fugitivesSpawnedToday = 0;
  save.fugitivePending = false;
  fugitiveSpawnTimer = 18 + Math.random() * 14;
  renderMissionPeek();
}

function renderShop() {
  const gear = shopItems.map((item) => {
    const owned = save.owned.includes(item.id);
    const equipped = save.equipped[item.slot] === item.id;
    const buttonText = owned ? (equipped ? "ĐANG MẶC" : "TRANG BỊ") : "MUA";
    return `<article class="shop-card">
      <div class="shop-art" style="color:${item.color}">${item.icon}</div>
      <strong>${item.name}</strong><p>${item.detail}</p>
      <div class="shop-card-bottom"><span class="shop-price">${owned ? "ĐÃ SỞ HỮU" : `₫ ${moneyText(item.price)}`}</span>
      <button class="small-button" data-item-action="${owned ? "equip" : "buy"}" data-item-id="${item.id}" ${equipped ? "disabled" : ""}>${buttonText}</button></div>
    </article>`;
  }).join("");
  const staffPrice = 720 + save.employees * 280;
  const staffFull = save.employees >= MAX_EMPLOYEES;
  return `<p class="section-label">TRANG PHỤC & PHỤ KIỆN</p><div class="shop-grid">${gear}</div>
    <p class="section-label">NHÂN SỰ CA TRỰC</p>
    <article class="staff-status"><strong>Nhân viên bảo vệ · ${save.employees}/${MAX_EMPLOYEES} đang trực</strong>
      <p>Đồng đội tự kiểm tra thẻ tại làn vào khi bạn đang làm việc ở nhà xe. Mức lương tuyển dụng: ₫ ${moneyText(staffPrice)}.</p>
      <button class="small-button" data-item-action="hire" style="margin-top:10px" ${staffFull ? "disabled" : ""}>${staffFull ? "ĐỘI ĐÃ ĐỦ NHÂN SỰ" : `TUYỂN NHÂN VIÊN · ₫ ${moneyText(staffPrice)}`}</button>
    </article>`;
}

function renderInventory() {
  const ownedItems = shopItems.filter((item) => save.owned.includes(item.id));
  const gear = ownedItems.map((item) => {
    const equipped = save.equipped[item.slot] === item.id;
    return `<div class="inventory-row">
      <span class="inventory-icon" style="color:${item.color}">${item.icon}</span>
      <span class="inventory-copy"><strong>${item.name}</strong><small>${item.category}</small></span>
      ${equipped ? '<span class="equipped-tag">ĐANG MẶC</span>' : `<button class="small-button" data-item-action="equip" data-item-id="${item.id}">TRANG BỊ</button>`}
    </div>`;
  }).join("");
  return `<p class="section-label">ĐỒ ĐANG SỞ HỮU · ${ownedItems.length} MÓN</p>
    ${gear || '<div class="empty-inventory">Tủ đồ đang trống. Hoàn thành nhiệm vụ để mua trang phục mới.</div>'}
    <article class="staff-status"><strong>Đội bảo vệ · ${save.employees} nhân viên</strong><p>Đội ngũ hỗ trợ sẽ ưu tiên xử lý sinh viên đang chờ ở làn vào.</p></article>`;
}

function renderPanel(kind) {
  const content = $("#panel-content");
  const titles = {
    missions: ["NHIỆM VỤ", "Nhiệm vụ hôm nay"],
    shop: ["CỬA HÀNG KHUÔN VIÊN", "Cửa hàng"],
    inventory: ["TRANG BỊ CÁ NHÂN", "Tủ đồ"],
    achievements: ["SỔ THÀNH TÍCH", "Thành tích"],
    settings: ["TÙY CHỈNH TRÒ CHƠI", "Cài đặt"],
    profile: ["THÔNG TIN CÁ NHÂN", "Hồ sơ nhân vật"],
    guide: ["SỔ TAY CA TRỰC", "Hướng dẫn thao tác"],
  };
  const selected = titles[kind] || titles.missions;
  $("#panel-eyebrow").textContent = selected[0];
  $("#panel-title").textContent = selected[1];
  $("#panel-currency").textContent = `₫ ${moneyText(save.money)}`;
  $("#panel-tabs").hidden = ["settings", "profile", "achievements", "guide"].includes(kind);
  $("#panel-footer-label").textContent = kind === "settings"
    ? "CÀI ĐẶT ĐƯỢC LƯU TỰ ĐỘNG"
    : kind === "guide" ? "MỞ LẠI TRONG CÀI ĐẶT BẤT CỨ LÚC NÀO"
      : kind === "profile" ? "HỒ SƠ ĐƯỢC LƯU TRÊN THIẾT BỊ"
        : kind === "achievements" ? "THÀNH TÍCH CẬP NHẬT THEO TIẾN TRÌNH" : "TIẾN TRÌNH ĐƯỢC LƯU TỰ ĐỘNG";
  $("#panel-tabs").querySelectorAll("[data-panel-tab]").forEach((tab) => tab.classList.toggle("is-active", tab.dataset.panelTab === kind));
  if (kind === "shop") content.innerHTML = renderShop();
  else if (kind === "inventory") content.innerHTML = renderInventory();
  else if (kind === "achievements") content.innerHTML = renderAchievements();
  else if (kind === "profile") content.innerHTML = renderProfileSettings();
  else if (kind === "settings") renderSettings();
  else if (kind === "guide") content.innerHTML = renderGuide();
  else content.innerHTML = `${missionResetCountdownMarkup()}${missions.map(missionMarkup).join("")}<button class="button button-quiet" data-action="call-students">☀ &nbsp; GỌI SINH VIÊN LẤY XE · ĐÚNG GIỜ TAN HỌC</button>
    <p class="section-label" style="margin-top:17px">NHỊP CA TRỰC</p><div class="staff-status"><strong>Cổng trước · hai làn riêng</strong><p>Làn trái dành cho sinh viên vào trường. Làn phải dành cho sinh viên dắt xe ra cổng sau giờ học. Lượt sinh viên mới xuất hiện mỗi 2 giây. Ca sáng: 07:30–11:30; ca chiều nhận sinh viên sau 11:30 và tan học lúc 17:30. Sau 17:30 không có lượt vào mới; từ 21:00 sinh viên tự ra về, không cần soát vé. Đi bộ đến gần và nhấn ${getKeyBindingLabel("interact")} để xử lý từng lượt.</p></div>`;
}

function renderAchievements() {
  const achievementProgress = achievements.map((achievement) => {
    const value = achievementValue(achievement);
    const stars = achievementStars(achievement);
    const currentTarget = achievement.thresholds[Math.min(stars, 2)];
    const progress = stars === 3 ? 1 : Math.max(0, Math.min(1, value / currentTarget));
    return { ...achievement, value, stars, currentTarget, progress, complete: stars === 3 };
  });
  const starCount = achievementProgress.reduce((total, achievement) => total + achievement.stars, 0);
  const maxStars = achievementProgress.length * 3;
  const overallProgress = (starCount / maxStars) * 100;
  return `<section class="achievement-overview">
    <div class="achievement-overview-heading"><span class="section-label">TỔNG SAO THÀNH TÍCH</span><strong>${starCount}<i> / ${maxStars} SAO</i></strong></div>
    <div class="achievement-overview-track"><i style="width:${overallProgress}%"></i></div>
    <p>Mỗi thành tích có 3 mốc khó dần. Đạt đủ 3 sao để nhận danh hiệu riêng.</p>
  </section>
  <div class="achievement-list">
    ${achievementProgress.map((achievement) => `<article class="achievement-card${achievement.complete ? " is-unlocked" : ""}">
      <span class="achievement-icon" aria-hidden="true">${achievement.icon}</span>
      <div class="achievement-copy">
        <div class="achievement-title-row"><strong>${achievement.name}</strong><span>${achievement.complete ? "HOÀN THÀNH · 3 SAO" : `${achievement.stars}/3 SAO`}</span></div>
        <p>${achievement.description}</p>
        <div class="achievement-star-row" aria-label="${achievement.stars} trên 3 sao">
          ${achievement.thresholds.map((target, index) => `<span class="${index < achievement.stars ? "is-earned" : ""}" title="${index + 1} sao: ${target} ${achievement.unit}">${index < achievement.stars ? "★" : "☆"}</span>`).join("")}
        </div>
        <div class="achievement-difficulty">${achievement.thresholds.map((target, index) => `<span class="${index < achievement.stars ? "is-earned" : ""}">${index + 1}★ ${target} ${achievement.unit}</span>`).join("")}</div>
        <div class="achievement-progress-row"><div class="achievement-progress-track" role="progressbar" aria-label="${achievement.name}" aria-valuemin="0" aria-valuemax="${achievement.complete ? achievement.thresholds[2] : achievement.currentTarget}" aria-valuenow="${Math.min(achievement.value, achievement.complete ? achievement.thresholds[2] : achievement.currentTarget)}"><i style="width:${achievement.progress * 100}%"></i></div><small>${achievement.complete ? `3/3 sao · ${achievement.title}` : `${achievement.value}/${achievement.currentTarget} ${achievement.unit} · mốc ${achievement.stars + 1}`}</small></div>
        ${achievement.complete ? `<div class="achievement-title-reward">DANH HIỆU ĐÃ NHẬN · ${achievement.title}</div>` : `<div class="achievement-title-locked">Đạt 3 sao để nhận danh hiệu “${achievement.title}”</div>`}
      </div>
    </article>`).join("")}
  </div>`;
}

function achievementValue(achievement, source = save) {
  if (achievement.id === "level") return source.level;
  if (achievement.id === "days") return source.gameDay;
  return source.achievementStats?.[achievement.id] || 0;
}

function achievementStars(achievement, source = save) {
  const value = achievementValue(achievement, source);
  return achievement.thresholds.filter((threshold) => value >= threshold).length;
}

function unlockedAchievementTitles(source = save) {
  return achievements.filter((achievement) => achievementStars(achievement, source) === 3);
}

function renderKeyBindingSection(section) {
  return `<section class="keybind-section">
    <p class="section-label">${section.title}</p>
    ${section.actions.map(({ id, label }) => {
      const listening = pendingKeyBinding === id;
      return `<div class="keybind-row">
        <span>${label}</span>
        <button type="button" class="keybind-button${listening ? " is-listening" : ""}" data-action="rebind-key" data-key-action="${id}" aria-label="Đổi phím ${label}; hiện tại ${getKeyBindingLabel(id)}">${listening ? "NHẤN PHÍM…" : getKeyBindingLabel(id)}</button>
      </div>`;
    }).join("")}
  </section>`;
}

function renderProfileSettings() {
  const { name, gender, birthDate, avatar } = save.profile;
  const avatarMarkup = avatar
    ? `<img src="${escapeHTML(avatar)}" alt="">`
    : `<span>${escapeHTML(profileInitials(name))}</span>`;
  const genderOptions = PROFILE_GENDERS.map((value) => (
    `<option value="${value}"${gender === value ? " selected" : ""}>${PROFILE_GENDER_LABELS[value]}</option>`
  )).join("");
  const titleCards = achievements.map((achievement) => ({
    ...achievement,
    complete: achievementStars(achievement) === 3,
    stars: achievementStars(achievement),
    equipped: save.equippedTitle === achievement.id,
  })).sort((first, second) => Number(second.complete) - Number(first.complete)).map((achievement) => `
    <article class="profile-title-row${achievement.complete ? " is-earned" : " is-locked"}${achievement.equipped ? " is-equipped" : ""}">
      <span class="profile-title-icon" aria-hidden="true">${achievement.complete ? "★" : "☆"}</span>
      <div class="profile-title-copy">
        <strong>${achievement.title}</strong>
        <small>${achievement.complete ? `Hoàn thành: ${achievement.name}` : `Cần ${achievement.thresholds[2]} ${achievement.unit} · ${achievement.stars}/3 sao`}</small>
      </div>
      ${achievement.equipped
        ? '<span class="profile-title-status">ĐANG DÙNG</span>'
        : achievement.complete
          ? `<button class="small-button" type="button" data-action="equip-achievement-title" data-title-id="${achievement.id}">TRANG BỊ</button>`
          : '<span class="profile-title-status">CHƯA CÓ</span>'}
    </article>`).join("");
  const unlockedTitleCount = unlockedAchievementTitles().length;
  return `<section class="profile-setting" aria-labelledby="profile-summary-name">
    <header class="profile-setting-hero">
      <div id="profile-avatar-preview" class="profile-avatar profile-avatar-large" aria-label="Ảnh đại diện">${avatarMarkup}</div>
      <div class="profile-setting-identity">
        <p class="section-label">HỒ SƠ NHÂN VẬT</p>
        <strong id="profile-summary-name">${escapeHTML(name || "Chưa đặt tên")}</strong>
        <small>${escapeHTML(ranks[Math.min(save.level - 1, ranks.length - 1)])}</small>
      </div>
      <span class="profile-level-badge"><small>LV</small><strong>${String(save.level).padStart(2, "0")}</strong></span>
    </header>
    <div class="profile-lived-days">
      <span class="profile-lived-days-icon" aria-hidden="true">◷</span>
      <span class="profile-lived-days-copy"><small>THỜI GIAN ĐỒNG HÀNH</small><strong><span id="profile-days-lived">${save.gameDay}</span> ngày đã sống</strong></span>
    </div>
    <button class="button profile-edit-toggle" type="button" data-action="toggle-profile-edit" aria-expanded="${profileEditExpanded}" aria-controls="profile-edit-fields">
      <span>Thay đổi Thông tin Nhân vật</span><span class="profile-edit-chevron" aria-hidden="true">⌄</span>
    </button>
    <div id="profile-edit-fields" class="profile-edit-fields" ${profileEditExpanded ? "" : "hidden"}>
      <label class="profile-avatar-upload">
        <span>THAY ẢNH ĐẠI DIỆN</span>
        <input type="file" accept="image/png,image/jpeg,image/webp" data-profile-avatar aria-label="Chọn ảnh đại diện">
      </label>
      <div class="profile-form-grid">
        <label class="profile-form-field">
          <span>Tên nhân vật</span>
          <input id="profile-name" type="text" minlength="2" maxlength="24" autocomplete="nickname" value="${escapeHTML(name)}" required>
        </label>
        <label class="profile-form-field">
          <span>Giới tính</span>
          <select id="profile-gender" required>
            <option value="">Chọn giới tính</option>${genderOptions}
          </select>
        </label>
        <label class="profile-form-field">
          <span>Ngày tháng năm sinh</span>
          <input id="profile-birthdate" type="date" value="${escapeHTML(birthDate)}" max="${localDateInputValue()}" required>
        </label>
      </div>
      <button class="button profile-save-button" type="button" data-action="save-profile">LƯU HỒ SƠ</button>
    </div>
  </section>
  <section class="profile-titles-panel" aria-labelledby="profile-titles-heading">
    <header class="profile-titles-header">
      <div><p class="section-label">THÀNH TỰU CỦA BẠN</p><h3 id="profile-titles-heading">Danh hiệu</h3></div>
      <strong>${unlockedTitleCount}<span> / ${achievements.length}</span></strong>
    </header>
    <p class="profile-titles-intro">Danh hiệu đã nhận được xếp trước. Đạt 3 sao thành tích để mở khóa và trang bị.</p>
    <div class="profile-title-list">${titleCards}</div>
    ${save.equippedTitle ? '<button class="button profile-title-clear" type="button" data-action="clear-achievement-title">BỎ DANH HIỆU ĐANG TRANG BỊ</button>' : ""}
  </section>`;
}

function renderGuide() {
  const movementLabel = ["forward", "left", "back", "right"]
    .map((id) => formatKeyCode(keyBindings[id][0]))
    .join(" / ");
  return `<section class="settings-keybindings">
    <div class="keybind-intro"><strong>ĐIỀU KHIỂN</strong>
      <p>Điều khiển nhân vật bằng bàn phím, chuột hoặc cụm phím cảm ứng trên điện thoại.</p></div>
    <div class="shift-controls-list" style="margin-top:12px">
      <div><kbd>${movementLabel}</kbd><span>Di chuyển</span></div>
      <div><kbd>CHUỘT</kbd><span>Quan sát; nhấp vào cảnh để khóa chuột</span></div>
      <div><kbd>ESC</kbd><span>Thoát khóa chuột để lấy lại con trỏ</span></div>
      <div><kbd>V</kbd><span>Đổi góc nhìn thứ nhất / thứ ba</span></div>
      <div><kbd>${getKeyBindingLabel("sprint")}</kbd><span>Chạy nhanh</span></div>
      <div><kbd>${getKeyBindingLabel("jump")}</kbd><span>Nhảy</span></div>
      <div><kbd>${getKeyBindingLabel("interact")}</kbd><span>Soát thẻ, xếp xe, bắt sinh viên và tương tác</span></div>
      <div><kbd>${getKeyBindingLabel("missions")}</kbd><span>Mở nhiệm vụ</span></div>
      <div><kbd>${getKeyBindingLabel("map")}</kbd><span>Mở bản đồ khuôn viên</span></div>
      <div><kbd>${getKeyBindingLabel("shop")} / ${getKeyBindingLabel("inventory")}</kbd><span>Mở cửa hàng / tủ đồ</span></div>
    </div>
  </section>
  <section class="settings-keybindings">
    <div class="keybind-intro"><strong>QUY TRÌNH CA TRỰC</strong>
      <p>Hoàn thành nhiệm vụ để nhận XP và tiền, lên cấp và mở thêm phần thưởng.</p></div>
    <ol class="shift-objectives" style="margin-top:14px">
      <li><b>01</b><span><strong>Soát thẻ vào cổng</strong><small>Đi đến gần sinh viên ở làn vào, nhấn ${getKeyBindingLabel("interact")} để xác minh thẻ.</small></span></li>
      <li><b>02</b><span><strong>Xếp xe trong nhà xe</strong><small>Sinh viên tự dắt xe vào chỗ. Đến gần xe và nhấn ${getKeyBindingLabel("interact")} để căn xe ngay ngắn. Hàng chính có 10 chỗ; xe tiếp theo chờ bên trong và tự chuyển vào chỗ trống.</small></span></li>
      <li><b>03</b><span><strong>Điều phối tan học</strong><small>Mở Nhiệm vụ và chọn “Bắt đầu tan học”. Sinh viên tự lấy xe; kiểm tra thẻ tại làn ra phía sau trường.</small></span></li>
      <li><b>04</b><span><strong>Truy bắt sinh viên trốn học</strong><small>Theo cảnh báo và chấm đỏ trên bản đồ, chạy nhanh áp sát rồi nhấn ${getKeyBindingLabel("interact")} để bắt.</small></span></li>
      <li><b>05</b><span><strong>Nâng cấp nhân vật</strong><small>Dùng tiền trong Cửa hàng để mua trang phục hoặc tuyển nhân viên; mở Tủ đồ để trang bị món đã sở hữu.</small></span></li>
    </ol>
  </section>
  <article class="settings-card settings-card-danger">
    <div class="settings-copy"><strong>Muốn chơi lại từ đầu?</strong>
      <p>Đặt lại sẽ xóa hồ sơ, cấp độ, XP, tiền, nhiệm vụ, vật phẩm và nhân viên đã lưu trên thiết bị. Trò chơi sẽ yêu cầu xác nhận trước khi xóa.</p></div>
    <button class="button button-danger" type="button" data-action="open-reset-confirmation">ĐẶT LẠI TIẾN TRÌNH</button>
  </article>`;
}

function renderSettings(confirmingReset = false) {
  const content = $("#panel-content");
  if (confirmingReset) {
    content.innerHTML = `<article class="settings-card settings-card-danger">
      <div class="settings-icon">!</div>
      <div class="settings-copy"><strong>Xác nhận chơi lại từ đầu?</strong>
        <p>Hồ sơ nhân vật, cấp độ, XP, tiền, nhiệm vụ, trang phục đã mua và nhân viên bảo vệ sẽ được đặt lại. Thao tác này không thể hoàn tác.</p></div>
    </article>
    <div class="settings-actions">
      <button class="button button-danger" data-action="confirm-reset-progress">XÁC NHẬN ĐẶT LẠI</button>
      <button class="button button-quiet" data-action="cancel-reset-progress">HỦY</button>
    </div>`;
    return;
  }
  const pendingAction = KEY_BINDING_ACTIONS.find(({ id }) => id === pendingKeyBinding);
  content.innerHTML = `<article class="settings-card">
    <div class="settings-icon">?</div>
    <div class="settings-copy"><strong>Hướng dẫn thao tác</strong>
      <p>Xem lại phím điều khiển, cách soát thẻ, xếp xe, tan học và xử lý sinh viên trốn học.</p>
      <button class="keybind-reset" type="button" data-action="open-guide">MỞ SỔ TAY THAO TÁC</button>
    </div>
  </article>
  <article class="settings-card audio-setting">
    <div class="settings-icon">♫</div>
    <div class="settings-copy"><strong>Nhạc nền</strong>
      <p>Bật hoặc tắt nhạc trong khi chơi. Lựa chọn được lưu tự động.</p></div>
    <button type="button" class="audio-toggle" role="switch" aria-label="Nhạc nền" aria-checked="${musicEnabled}" data-action="toggle-music">${musicEnabled ? "ĐANG BẬT" : "ĐANG TẮT"}</button>
  </article>
  <div class="audio-volume-setting">
    <div class="audio-volume-heading"><label for="music-volume">Âm lượng nhạc</label><output id="music-volume-value">${musicVolume}%</output></div>
    <input id="music-volume" data-music-volume type="range" min="0" max="100" step="1" value="${musicVolume}" aria-label="Âm lượng nhạc nền" aria-valuetext="${musicVolume}%">
  </div>
  <article class="settings-card audio-setting">
    <div class="settings-icon">♫</div>
    <div class="settings-copy"><strong>Âm thanh trong game</strong>
      <p>Hiệu ứng soát thẻ, điều khiển riêng với nhạc nền.</p></div>
    <button type="button" class="audio-toggle" role="switch" aria-label="Âm thanh trong game" aria-checked="${gameSoundEnabled}" data-action="toggle-game-sound">${gameSoundEnabled ? "ĐANG BẬT" : "ĐANG TẮT"}</button>
  </article>
  <div class="audio-volume-setting">
    <div class="audio-volume-heading"><label for="game-sound-volume">Âm lượng hiệu ứng</label><output id="game-sound-volume-value">${gameSoundVolume}%</output></div>
    <input id="game-sound-volume" data-game-sound-volume type="range" min="0" max="100" step="1" value="${gameSoundVolume}" aria-label="Âm lượng hiệu ứng trong game" aria-valuetext="${gameSoundVolume}%">
  </div>
  <section class="settings-keybindings">
    <div class="keybind-intro">
      <strong>Phím di chuyển</strong>
      <p>Chọn một phím để đổi, sau đó nhấn phím mới. Mỗi phím chỉ gán cho một chức năng; phím V dành cho đổi góc nhìn.</p>
    </div>
    ${KEY_BINDING_SECTIONS.map(renderKeyBindingSection).join("")}
    ${pendingAction ? `<p class="keybind-capture-hint" role="status">Đang chờ phím cho “${pendingAction.label}”. Nhấn Esc để hủy.</p>` : ""}
    <button type="button" class="keybind-reset" data-action="reset-keybindings">KHÔI PHỤC PHÍM MẶC ĐỊNH</button>
  </section>
  <article class="settings-card settings-card-danger">
    <div class="settings-copy"><strong>Chơi lại từ đầu</strong>
      <p>Đặt lại hồ sơ nhân vật, cấp độ, kinh nghiệm, tiền, nhiệm vụ, nhân viên và vật phẩm về trạng thái ban đầu.</p></div>
    <button class="button button-danger" data-action="reset-progress">ĐẶT LẠI TIẾN TRÌNH</button>
  </article>
  `;
}

function captureKeyBinding(event) {
  if (event.code === "Escape") {
    pendingKeyBinding = "";
    renderSettings();
    showToast("Đã hủy đổi phím.");
    return;
  }
  if (!isRebindableKeyCode(event.code)) {
    showToast("Phím này dành riêng cho trình duyệt. Hãy chọn phím khác.", "warn");
    return;
  }
  if (event.code === "KeyV") {
    showToast("Phím V được dành riêng để chuyển góc nhìn.", "warn");
    return;
  }
  if ((event.code === "ShiftLeft" || event.code === "ShiftRight") && pendingKeyBinding !== "sprint") {
    showToast("Phím Shift chỉ có thể gán cho chức năng chạy nhanh.", "warn");
    return;
  }
  const conflict = KEY_BINDING_ACTIONS.find(({ id }) => id !== pendingKeyBinding && keyBindings[id].includes(event.code));
  if (conflict) {
    showToast(`${formatKeyCode(event.code)} đang được dùng cho chức năng “${conflict.label}”.`, "warn");
    return;
  }

  const actionId = pendingKeyBinding;
  keyBindings[actionId] = [event.code];
  pendingKeyBinding = "";
  const saved = saveKeyBindings();
  updateKeyHintLabels();
  renderSettings();
  showToast(saved
    ? `Đã đổi phím ${KEY_BINDING_ACTIONS.find(({ id }) => id === actionId).label} thành ${formatKeyCode(event.code)}.`
    : "Đã đổi phím trong phiên này nhưng không lưu được cài đặt.", saved ? undefined : "warn");
}

function resetKeyBindings() {
  pendingKeyBinding = "";
  keyBindings = defaultKeyBindings();
  const saved = saveKeyBindings();
  updateKeyHintLabels();
  renderSettings();
  showToast(saved ? "Đã khôi phục phím điều khiển mặc định." : "Đã khôi phục phím cho phiên này nhưng không lưu được cài đặt.", saved ? undefined : "warn");
}

function resetProgress() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (error) {
    console.error("Không thể đặt lại tiến trình đã lưu.", error);
    showToast("Không thể đặt lại tiến trình trong bộ nhớ trình duyệt.", "warn");
    return;
  }
  window.location.reload();
}

function openPanel(kind) {
  if (mapExpanded) setMapExpanded(false);
  if (kind === "profile") profileEditExpanded = false;
  currentPanel = kind;
  document.exitPointerLock?.();
  $("#panel").classList.add("is-visible");
  $("#panel-backdrop").classList.add("is-visible");
  renderPanel(kind);
}

function closePanel() {
  currentPanel = "";
  $("#panel").classList.remove("is-visible");
  $("#panel-backdrop").classList.remove("is-visible");
}

function setMapExpanded(expanded) {
  if (expanded && currentPanel) closePanel();
  if (mapExpanded === expanded) return;
  mapExpanded = expanded;
  document.exitPointerLock?.();
  const mapToggle = $("#map-toggle");
  mapToggle.classList.toggle("is-expanded", expanded);
  mapToggle.setAttribute("aria-expanded", String(expanded));
  mapToggle.setAttribute("aria-label", `${expanded ? "Đóng" : "Mở"} bản đồ toàn khuôn viên (${getKeyBindingLabel("map")}${expanded ? " hoặc Esc" : ""})`);
  const mapBackdrop = $("#map-backdrop");
  mapBackdrop.classList.toggle("is-visible", expanded);
  mapBackdrop.setAttribute("aria-hidden", String(!expanded));
  if (expanded) drawMinimap();
}

function showGameHud() {
  $("#hud").classList.add("is-visible");
  $(".mini-map-wrap").classList.add("is-visible");
  $("#mission-peek").classList.add("is-visible");
  $(".crosshair").classList.add("is-visible");
}

function makeMaterial(color, roughness = 0.83, metalness = 0.02) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function makeBox(parent, width, height, depth, material, position, castShadow = true, blocksPlayer = false) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  if (blocksPlayer) blockingObjects.push(mesh);
  return mesh;
}

function disposeObjectResources(root) {
  const geometries = new Set();
  const materials = new Set();
  root.traverse((object) => {
    if (object.geometry && !geometries.has(object.geometry)) {
      geometries.add(object.geometry);
      object.geometry.dispose();
    }
    const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of objectMaterials) {
      if (material && !materials.has(material)) {
        materials.add(material);
        material.dispose();
      }
    }
  });
}

function addPlayerCircleCollider(x, z, radius, maxY) {
  playerColliders.push({
    kind: "circle",
    x,
    z,
    radius,
    minY: 0,
    maxY,
    jumpable: maxY <= MAX_JUMPABLE_OBSTACLE_HEIGHT && radius * 2 <= MAX_JUMPABLE_OBSTACLE_WIDTH,
  });
}

function addPlayerBoxCollider(bounds, jumpable = false) {
  if (bounds.isEmpty()) return;
  playerColliders.push({
    kind: "box",
    minX: bounds.min.x,
    maxX: bounds.max.x,
    minY: bounds.min.y,
    maxY: bounds.max.y,
    minZ: bounds.min.z,
    maxZ: bounds.max.z,
    jumpable,
  });
}

function buildPlayerColliders() {
  scene.updateMatrixWorld(true);
  for (const object of blockingObjects) {
    const bounds = new THREE.Box3().setFromObject(object);
    if (bounds.isEmpty()) continue;
    const width = bounds.max.x - bounds.min.x;
    const depth = bounds.max.z - bounds.min.z;
    const jumpable = bounds.min.y <= 0.15
      && bounds.max.y <= MAX_JUMPABLE_OBSTACLE_HEIGHT
      && Math.min(width, depth) <= MAX_JUMPABLE_OBSTACLE_WIDTH
      && Math.max(width, depth) <= MAX_JUMPABLE_OBSTACLE_SPAN;
    addPlayerBoxCollider(bounds, jumpable);
  }
}

function overlapsPlayerCollider(x, z, collider) {
  if (collider.kind === "circle") {
    return overlapsPlayerCircle(x, z, collider.x, collider.z, collider.radius);
  }
  const closestX = THREE.MathUtils.clamp(x, collider.minX, collider.maxX);
  const closestZ = THREE.MathUtils.clamp(z, collider.minZ, collider.maxZ);
  const dx = x - closestX;
  const dz = z - closestZ;
  return dx * dx + dz * dz < playerRadius * playerRadius;
}

function overlapsActorCollider(x, z, collider, radius) {
  if (collider.kind === "circle") {
    const combinedRadius = radius + collider.radius;
    const dx = x - collider.x;
    const dz = z - collider.z;
    return dx * dx + dz * dz < combinedRadius * combinedRadius;
  }
  const closestX = THREE.MathUtils.clamp(x, collider.minX, collider.maxX);
  const closestZ = THREE.MathUtils.clamp(z, collider.minZ, collider.maxZ);
  const dx = x - closestX;
  const dz = z - closestZ;
  return dx * dx + dz * dz < radius * radius;
}

function getActorCollisionRadius(actor) {
  return actor.bike.parent === actor.root ? 0.52 : 0.32;
}

function isExitLaneOccupied(actor, x, z) {
  if (Math.abs(x - WORLD.exitLaneX) > 0.8 || z > -5.5) return false;
  const minimumSpacing = Math.max(
    EXIT_QUEUE_SPACING * 0.52,
    getActorCollisionRadius(actor) * 2 + 0.15,
  );
  return students.some((other) => {
    if (other === actor
      || !["toExit", "waitingExit", "leaving"].includes(other.state)
      || !other.root.visible
      || Math.abs(other.root.position.x - WORLD.exitLaneX) > 0.8
      || other.root.position.z > -5.5) return false;
    return Math.hypot(x - other.root.position.x, z - other.root.position.z) < minimumSpacing;
  });
}

function isActorMovementBlocked(actor, fromX, fromZ, toX, toZ, rootY = actor.root.position.y) {
  const radius = getActorCollisionRadius(actor);
  const actorHeight = rootY + 1.7;
  for (const collider of playerColliders) {
    if (!overlapsActorCollider(toX, toZ, collider, radius)) continue;
    if (collider.minY !== undefined && actorHeight <= collider.minY) continue;
    return true;
  }
  return isSchoolMovementBlocked(
    fromX,
    fromZ,
    toX,
    toZ,
    rootY + 0.08,
    actorHeight,
    radius,
    null,
    true,
  );
}

function overlapsPlayerCircle(x, z, centerX, centerZ, radius) {
  const combinedRadius = playerRadius + radius;
  const dx = x - centerX;
  const dz = z - centerZ;
  return dx * dx + dz * dz < combinedRadius * combinedRadius;
}

function isSchoolGeometryObstructed(x, z, minY, maxY, radius) {
  const minX = x - radius;
  const maxX = x + radius;
  const minZ = z - radius;
  const maxZ = z + radius;
  for (const collider of schoolMeshColliders) {
    const { bounds, mesh } = collider;
    if (bounds.maxX < minX || bounds.minX > maxX
      || bounds.maxZ < minZ || bounds.minZ > maxZ
      || bounds.maxY < minY || bounds.minY > maxY) continue;

    const sampleMinY = Math.max(minY, bounds.minY);
    const sampleMaxY = Math.min(maxY, bounds.maxY);
    const sampleCount = Math.max(2, Math.ceil((sampleMaxY - sampleMinY) / 0.28));
    for (let heightIndex = 0; heightIndex <= sampleCount; heightIndex += 1) {
      const y = sampleMinY + ((sampleMaxY - sampleMinY) * heightIndex) / sampleCount;
      schoolCollisionRaycaster.far = radius / Math.cos(Math.PI / 12);
      for (const direction of schoolCollisionDirections) {
        schoolCollisionOrigin.set(x, y, z);
        schoolCollisionRaycaster.set(schoolCollisionOrigin, direction);
        schoolCollisionIntersections.length = 0;
        schoolCollisionRaycaster.intersectObject(mesh, false, schoolCollisionIntersections);
        if (schoolCollisionIntersections.length) return true;
      }
    }
  }
  return false;
}

function isLowSchoolThreshold(bounds) {
  const width = bounds.maxX - bounds.minX;
  const depth = bounds.maxZ - bounds.minZ;
  return bounds.minY <= 0.15
    && bounds.maxY <= 0.55
    && (width >= 8 || depth >= 8);
}

function isSchoolMovementBlocked(
  fromX,
  fromZ,
  toX,
  toZ,
  minY,
  maxY,
  radius,
  blockers = null,
  ignoreThresholds = false,
) {
  const deltaX = toX - fromX;
  const deltaZ = toZ - fromZ;
  const distance = Math.hypot(deltaX, deltaZ);
  if (distance < 0.0001) return isSchoolGeometryObstructed(toX, toZ, minY, maxY, radius);
  schoolMovementDirection.set(deltaX / distance, 0, deltaZ / distance);
  schoolMovementSide.set(-schoolMovementDirection.z, 0, schoolMovementDirection.x);

  const minX = Math.min(fromX, toX) - radius;
  const maxX = Math.max(fromX, toX) + radius;
  const minZ = Math.min(fromZ, toZ) - radius;
  const maxZ = Math.max(fromZ, toZ) + radius;

  for (const collider of schoolMeshColliders) {
    const { bounds, mesh } = collider;
    if (ignoreThresholds && isLowSchoolThreshold(bounds)) continue;
    if (bounds.maxX < minX || bounds.minX > maxX
      || bounds.maxZ < minZ || bounds.minZ > maxZ
      || bounds.maxY < minY || bounds.minY > maxY) continue;

    const sampleMinY = Math.max(minY, bounds.minY);
    const sampleMaxY = Math.min(maxY, bounds.maxY);
    const sampleCount = Math.max(2, Math.ceil((sampleMaxY - sampleMinY) / 0.4));
    schoolCollisionRaycaster.far = distance + radius;
    for (let heightIndex = 0; heightIndex <= sampleCount; heightIndex += 1) {
      const y = sampleMinY + ((sampleMaxY - sampleMinY) * heightIndex) / sampleCount;
      for (const offsetFactor of schoolMovementOffsetFactors) {
        const offset = offsetFactor * radius;
        schoolCollisionOrigin.set(
          fromX + schoolMovementSide.x * offset,
          y,
          fromZ + schoolMovementSide.z * offset,
        );
        schoolCollisionRaycaster.set(schoolCollisionOrigin, schoolMovementDirection);
        schoolCollisionIntersections.length = 0;
        schoolCollisionRaycaster.intersectObject(mesh, false, schoolCollisionIntersections);
        if (schoolCollisionIntersections.length) {
          if (blockers) blockers.push(mesh.name);
          return true;
        }
      }
    }
  }
  return false;
}

function isStudentNavigationSegmentBlocked(from, to, radius = 0.32) {
  const distance = Math.hypot(to.x - from.x, to.z - from.z);
  const sampleCount = Math.max(1, Math.ceil(distance / 0.2));
  for (let index = 1; index <= sampleCount; index += 1) {
    const progress = index / sampleCount;
    const x = from.x + (to.x - from.x) * progress;
    const z = from.z + (to.z - from.z) * progress;
    for (const collider of playerColliders) {
      if (collider.minY !== undefined && 1.7 <= collider.minY) continue;
      if (overlapsActorCollider(x, z, collider, radius)) return true;
    }
  }
  return isSchoolMovementBlocked(
    from.x,
    from.z,
    to.x,
    to.z,
    0.08,
    1.7,
    radius,
    null,
    true,
  );
}

function overlapsDynamicActor(x, z, actor) {
  if (!actor.root.visible) return false;
  const { x: actorX, z: actorZ } = actor.root.position;
  const bikeX = actor.bike.parent === actor.root ? actorX - 0.54 : actor.bike.position.x;
  const bikeZ = actor.bike.parent === actor.root ? actorZ : actor.bike.position.z;
  return (actor.bike.visible && overlapsPlayerCircle(x, z, bikeX, bikeZ, 0.62))
    || (actor.visual.root.visible && overlapsPlayerCircle(x, z, actorX + 0.63, actorZ - 0.02, 0.34));
}

function containsPlayerCenter(x, z, collider) {
  if (collider.kind === "circle") {
    const dx = x - collider.x;
    const dz = z - collider.z;
    return dx * dx + dz * dz <= collider.radius * collider.radius;
  }
  return x >= collider.minX && x <= collider.maxX && z >= collider.minZ && z <= collider.maxZ;
}

function canPlayerOccupy(x, z, playerY = 0, previousX = x, previousZ = z) {
  for (const collider of playerColliders) {
    if (collider === officeDoorCollider && officeDoorAngle < -0.5) continue;
    if (!overlapsPlayerCollider(x, z, collider)) continue;
    // Allow walking beneath overhead structures (e.g., gate header beams).
    if (collider.minY !== undefined && playerY + PLAYER_HEIGHT <= collider.minY) continue;
    if (collider.jumpable && playerY >= collider.maxY - 0.02) continue;
    return false;
  }
  if (isSchoolMovementBlocked(
    previousX,
    previousZ,
    x,
    z,
    playerY + 0.08,
    playerY + PLAYER_HEIGHT - 0.08,
    playerRadius + 0.04,
  )) {
    return false;
  }
  for (const actor of students) if (overlapsDynamicActor(x, z, actor)) return false;
  for (const actor of employees) if (overlapsDynamicActor(x, z, actor)) return false;
  return true;
}

function resolvePlayerAxis(start, distance, otherCoordinate, moveAlongX, playerY, allowStepUp) {
  const steps = Math.max(1, Math.ceil(Math.abs(distance) / 0.12));
  let resolved = start;
  let resolvedY = playerY;
  for (let index = 1; index <= steps; index += 1) {
    const candidate = start + (distance * index) / steps;
    const x = moveAlongX ? candidate : otherCoordinate;
    const z = moveAlongX ? otherCoordinate : candidate;
    const candidateY = allowStepUp
      ? Math.max(resolvedY, getPlayerSupportHeight(x, z, resolvedY + MAX_STEP_UP_HEIGHT))
      : resolvedY;
    const previousX = moveAlongX ? resolved : otherCoordinate;
    const previousZ = moveAlongX ? otherCoordinate : resolved;
    if (candidateY - resolvedY > MAX_STEP_UP_HEIGHT
      || !canPlayerOccupy(x, z, candidateY, previousX, previousZ)) break;
    resolved = candidate;
    resolvedY = candidateY;
  }
  return { position: resolved, y: resolvedY };
}

function isCameraObstructed(position) {
  const cameraRadius = 0.16;
  for (const collider of playerColliders) {
    if (collider === officeDoorCollider && officeDoorAngle < -0.5) continue;
    if (position.y + cameraRadius <= collider.minY || position.y - cameraRadius >= collider.maxY) continue;
    if (collider.kind === "circle") {
      const dx = position.x - collider.x;
      const dz = position.z - collider.z;
      const radius = collider.radius + cameraRadius;
      if (dx * dx + dz * dz < radius * radius) return true;
      continue;
    }
    const closestX = THREE.MathUtils.clamp(position.x, collider.minX, collider.maxX);
    const closestZ = THREE.MathUtils.clamp(position.z, collider.minZ, collider.maxZ);
    const dx = position.x - closestX;
    const dz = position.z - closestZ;
    if (dx * dx + dz * dz < cameraRadius * cameraRadius) return true;
  }
  return isSchoolGeometryObstructed(
    position.x,
    position.z,
    position.y - cameraRadius,
    position.y + cameraRadius,
    cameraRadius,
  );
}

function getPlayerSupportHeight(
  x,
  z,
  maxHeight = (player ? player.position.y : 0) + MAX_STEP_UP_HEIGHT,
) {
  let supportHeight = 0;
  for (const collider of playerColliders) {
    if (collider.jumpable && collider.maxY <= maxHeight && containsPlayerCenter(x, z, collider)) {
      supportHeight = Math.max(supportHeight, collider.maxY);
    }
  }

  schoolSupportOrigin.set(x, maxHeight + 0.02, z);
  schoolSupportRaycaster.set(schoolSupportOrigin, schoolSupportDirection);
  schoolSupportRaycaster.far = 120;
  for (const surface of schoolWalkableSurfaces) {
    if (surface.bounds.minX > x || surface.bounds.maxX < x
      || surface.bounds.minZ > z || surface.bounds.maxZ < z
      || surface.bounds.minY > maxHeight
      || surface.bounds.maxY <= supportHeight) continue;
    schoolSupportIntersections.length = 0;
    schoolSupportRaycaster.intersectObject(surface.mesh, false, schoolSupportIntersections);
    for (const intersection of schoolSupportIntersections) {
      const height = intersection.point.y;
      if (!intersection.face) continue;
      schoolSupportNormalMatrix.getNormalMatrix(surface.mesh.matrixWorld);
      schoolSupportNormal.copy(intersection.face.normal)
        .applyMatrix3(schoolSupportNormalMatrix)
        .normalize();
      if (schoolSupportNormal.y >= 0.35 && height <= maxHeight && height > supportHeight) {
        supportHeight = height;
        break;
      }
    }
  }
  return supportHeight;
}

function makeCylinder(parent, top, bottom, height, material, position, segments = 16) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makePlaneTexture(baseColor, fleckColor, seed = 41) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const context = canvas.getContext("2d");
  context.fillStyle = baseColor;
  context.fillRect(0, 0, 512, 512);
  let value = seed;
  const random = () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
  for (let i = 0; i < 3400; i += 1) {
    const size = 1 + random() * 3.2;
    context.globalAlpha = 0.08 + random() * 0.16;
    context.fillStyle = fleckColor;
    context.fillRect(random() * 512, random() * 512, size, size);
  }
  context.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeSignTexture(lines, background = "#18353a", foreground = "#eaf1dd") {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "rgba(231,239,219,.28)";
  context.lineWidth = 6;
  context.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = foreground;
  context.font = "700 50px 'Be Vietnam Pro', Arial, sans-serif";
  context.fillText(lines[0], canvas.width / 2, 102);
  context.fillStyle = "#c8ef75";
  context.font = "500 24px 'DM Mono', monospace";
  context.fillText(lines[1] || "", canvas.width / 2, 175);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeCampusNameTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 240;
  const context = canvas.getContext("2d");
  const blocks = ["#d8ceb6", "#d2c7ae", "#e0d6bf", "#cbc0a7", "#d9cfb8"];
  context.fillStyle = "#d8ceb6";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let row = 0; row < 6; row += 1) {
    const y = row * 40;
    let x = row % 2 ? -86 : 0;
    while (x < canvas.width) {
      const width = 145 + ((Math.floor((x + 86) / 145) + row) % 3) * 24;
      context.fillStyle = blocks[(row + Math.floor(x / 145)) % blocks.length];
      context.globalAlpha = 0.68;
      context.fillRect(x + 1, y + 1, width - 2, 38);
      context.strokeStyle = "rgba(91,78,59,.18)";
      context.lineWidth = 1;
      context.strokeRect(x + 1, y + 1, width - 2, 38);
      x += width;
    }
  }
  context.globalAlpha = 1;
  context.textAlign = "center";
  context.textBaseline = "middle";
  const raisedText = (text, font, y) => {
    context.font = font;
    context.fillStyle = "#6b5b43";
    context.fillText(text, 763, y + 4);
    context.fillStyle = "#34312b";
    context.fillText(text, 760, y);
  };
  raisedText("BỘ GIÁO DỤC & ĐÀO TẠO", "700 32px 'Be Vietnam Pro', Arial, sans-serif", 42);
  raisedText("ĐẠI HỌC DUY TÂN", "900 78px 'Be Vietnam Pro', Arial, sans-serif", 122);
  raisedText("DUY TAN UNIVERSITY", "800 40px 'Be Vietnam Pro', Arial, sans-serif", 198);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const logo = new Image();
  logo.onload = () => {
    context.drawImage(logo, 66, 23, 220, 194);
    texture.needsUpdate = true;
  };
  logo.onerror = () => console.error("Không tải được logo Đại học Duy Tân.", logo.src);
  logo.src = new URL("../assets/dtu-logo.png", import.meta.url).href;
  return texture;
}

function makeCampusGateLed() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 280;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Không thể tạo bảng LED cổng trường.");

  const message = "CHÀO MỪNG SINH VIÊN ĐẾN VỚI ĐẠI HỌC DUY TÂN CƠ SỞ 03 QUANG TRUNG";
  context.font = "700 88px 'Be Vietnam Pro', Arial, sans-serif";
  const messageWidth = context.measureText(message).width;
  const gap = 130;
  const loopWidth = messageWidth + gap;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  let offset = 0;
  let refreshTimer = 0;
  const draw = () => {
    context.fillStyle = "#03090b";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "rgba(31, 255, 202, 0.13)";
    for (let x = 8; x < canvas.width; x += 12) {
      for (let y = 8; y < canvas.height; y += 12) context.fillRect(x, y, 3, 3);
    }

    context.font = "700 88px 'Be Vietnam Pro', Arial, sans-serif";
    context.textAlign = "left";
    context.textBaseline = "middle";
    context.fillStyle = "#8fffe5";
    context.shadowColor = "#27ffd0";
    context.shadowBlur = 20;
    const textX = canvas.width - offset;
    context.fillText(message, textX, canvas.height / 2);
    context.fillText(message, textX + loopWidth, canvas.height / 2);
    context.shadowBlur = 0;
  };

  draw();
  return {
    texture,
    update(delta) {
      offset = (offset + delta * 105) % loopWidth;
      refreshTimer += delta;
      if (refreshTimer < 1 / 30) return;
      refreshTimer %= 1 / 30;
      draw();
      texture.needsUpdate = true;
    },
  };
}

function buildStoneFenceRun(axis, fixed, start, end, materials, { skipStartPier = false, skipEndPier = false } = {}) {
  const horizontal = axis === "x";
  const length = end - start;
  const middle = (start + end) / 2;
  const point = (along, y) => horizontal ? [along, y, fixed] : [fixed, y, along];
  const alongBox = (alongLength, height, thickness) => horizontal
    ? [alongLength, height, thickness]
    : [thickness, height, alongLength];

  const lowerRailY = 0.78;
  const upperRailY = 1.56;
  makeBox(scene, ...alongBox(length, 0.58, 0.54), materials.wall, point(middle, 0.29), false, true);
  makeBox(scene, ...alongBox(length, 0.14, 0.66), materials.cap, point(middle, 0.65), false, true);
  makeBox(scene, ...alongBox(length, 0.09, 0.1), materials.iron, point(middle, lowerRailY), false, true);
  makeBox(scene, ...alongBox(length, 0.09, 0.1), materials.iron, point(middle, upperRailY), false, true);

  const pierPositions = [];
  for (let along = start; along <= end + 0.01; along += 4.6) {
    const position = Math.min(along, end);
    if (skipStartPier && Math.abs(position - start) < 0.01) continue;
    if (skipEndPier && Math.abs(position - end) < 0.01) continue;
    pierPositions.push(position);
    makeBox(scene, 0.72, 1.76, 0.72, materials.pier, point(position, 0.88), true, true);
    makeBox(scene, 0.9, 0.14, 0.9, materials.cap, point(position, 1.79), false);
  }
  const picketHeight = upperRailY - lowerRailY;
  const picketY = (upperRailY + lowerRailY) / 2;
  for (let along = start + 0.45; along < end - 0.3; along += 0.82) {
    if (pierPositions.some((pierPosition) => Math.abs(along - pierPosition) < 0.42)) continue;
    makeBox(scene, ...alongBox(0.075, picketHeight, 0.075), materials.iron, point(along, picketY), false, true);
  }
}

function buildStonePerimeter() {
  const materials = {
    wall: makeMaterial(0x9b947f, 0.94),
    pier: makeMaterial(0xb7ad95, 0.9),
    cap: makeMaterial(0xd0c3a4, 0.82),
    iron: makeMaterial(0x4a534e, 0.48, 0.44),
  };
  const sideStart = -21;
  const sideEnd = CAMPUS_BOUNDS.maxZ;
  buildStoneFenceRun("x", sideStart, CAMPUS_BOUNDS.minX, CAMPUS_NAME_WALL_X - CAMPUS_NAME_WALL_WIDTH / 2, materials);
  buildStoneFenceRun("x", sideStart, 15, CAMPUS_BOUNDS.maxX, materials, { skipStartPier: true });
  buildStoneFenceRun("z", CAMPUS_BOUNDS.minX, sideStart, sideEnd, materials);
  buildStoneFenceRun("z", CAMPUS_BOUNDS.maxX, sideStart, sideEnd, materials);
  buildStoneFenceRun("x", sideEnd, CAMPUS_BOUNDS.minX, CAMPUS_BOUNDS.maxX, materials);
  makeBox(scene, 0.72, 1.76, 0.72, materials.pier, [15, 0.88, sideStart], true, true);
  makeBox(scene, 0.9, 0.14, 0.9, materials.cap, [15, 1.79, sideStart], false);
}

function buildCampusNameWall() {
  const stone = makeMaterial(0xc8bc9e, 0.9);
  const boardWidth = 11.5;
  const boardHeight = 2.3;
  const boardTop = GATE_PIER_HEIGHT * 2 / 3;
  const wallHeight = boardTop + 0.2;
  const halfWallWidth = CAMPUS_NAME_WALL_WIDTH / 2;
  const cornerRadius = 0.55;
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-halfWallWidth, 0);
  wallShape.lineTo(halfWallWidth, 0);
  wallShape.lineTo(halfWallWidth, wallHeight - cornerRadius);
  wallShape.quadraticCurveTo(halfWallWidth, wallHeight, halfWallWidth - cornerRadius, wallHeight);
  wallShape.lineTo(-halfWallWidth + cornerRadius, wallHeight);
  wallShape.quadraticCurveTo(-halfWallWidth, wallHeight, -halfWallWidth, wallHeight - cornerRadius);
  wallShape.closePath();

  stone.side = THREE.DoubleSide;
  const wall = new THREE.Mesh(
    new THREE.ExtrudeGeometry(wallShape, { depth: 0.65, bevelEnabled: false, curveSegments: 8 }),
    stone,
  );
  wall.position.set(CAMPUS_NAME_WALL_X, 0, -21.325);
  wall.castShadow = true;
  wall.receiveShadow = true;
  scene.add(wall);
  blockingObjects.push(wall);

  const nameTexture = makeCampusNameTexture();
  const nameMaterial = new THREE.MeshStandardMaterial({ map: nameTexture, roughness: 0.82 });
  const name = new THREE.Mesh(new THREE.PlaneGeometry(boardWidth, boardHeight), nameMaterial);
  name.position.set(CAMPUS_NAME_WALL_X, wallHeight / 2, -21.355);
  name.rotation.y = Math.PI;
  scene.add(name);
}

function addCampusNamePlaque(parent, stoneMaterial) {
  makeBox(parent, 28, 4.75, 0.42, stoneMaterial, [0, 8.1, -8.73], true);
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(23.4, 4.68),
    new THREE.MeshStandardMaterial({ map: makeCampusNameTexture(), roughness: 0.82 }),
  );
  plaque.position.set(1.4, 8.1, -8.96);
  plaque.rotation.y = Math.PI;
  parent.add(plaque);
}

function addSign(parent, text, subtitle, width, position, background) {
  const geometry = new THREE.PlaneGeometry(width, width * 0.25);
  const material = new THREE.MeshStandardMaterial({ map: makeSignTexture([text, subtitle], background), roughness: 0.72, metalness: 0.08 });
  const sign = new THREE.Mesh(geometry, material);
  sign.position.set(position[0], position[1], position[2]);
  sign.rotation.y = Math.PI;
  parent.add(sign);
  return sign;
}

function addNightLight(parent, color, intensity, distance, position, bulbMaterial = null) {
  const light = new THREE.PointLight(color, 0, distance, 2);
  light.position.set(position[0], position[1], position[2]);
  light.userData.nightIntensity = intensity;
  light.userData.bulbMaterial = bulbMaterial;
  const glowMaterial = new THREE.SpriteMaterial({
    map: nightGlowTexture || createNightGlowTexture(),
    color,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const glow = new THREE.Sprite(glowMaterial);
  glow.position.copy(light.position);
  const glowSize = Math.max(1.3, Math.min(3, distance * 0.2));
  glow.scale.set(glowSize, glowSize, 1);
  glow.visible = false;
  light.userData.glow = glow;
  const groundGlowMaterial = new THREE.MeshBasicMaterial({
    map: nightGlowTexture,
    color,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const groundGlow = new THREE.Mesh(new THREE.CircleGeometry(1, 40), groundGlowMaterial);
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.set(position[0], 0.035, position[2]);
  const groundGlowSize = Math.max(1.9, Math.min(5.4, distance * 0.34));
  groundGlow.scale.set(groundGlowSize, groundGlowSize, 1);
  groundGlow.visible = false;
  light.userData.groundGlow = groundGlow;
  parent.add(light);
  parent.add(glow);
  parent.add(groundGlow);
  nightLights.push(light);
  return light;
}

function createNightGlowTexture() {
  if (nightGlowTexture) return nightGlowTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 2, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255, 249, 226, 1)");
  gradient.addColorStop(0.16, "rgba(255, 224, 157, 0.78)");
  gradient.addColorStop(0.48, "rgba(255, 190, 105, 0.24)");
  gradient.addColorStop(1, "rgba(255, 170, 80, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  nightGlowTexture = new THREE.CanvasTexture(canvas);
  nightGlowTexture.colorSpace = THREE.SRGBColorSpace;
  return nightGlowTexture;
}

function buildEscapeZone() {
  const grass = new THREE.MeshStandardMaterial({
    color: 0x77836d,
    roughness: 0.98,
  });
  const field = new THREE.Mesh(new THREE.PlaneGeometry(58, 88), grass);
  field.rotation.x = -Math.PI / 2;
  field.position.set(85.5, -0.035, 10);
  field.receiveShadow = true;
  scene.add(field);

  const pathMaterial = makeMaterial(0x827f72, 0.98);
  for (let index = 0; index < FUGITIVE_ESCAPE_ROUTE.length - 1; index += 1) {
    const from = FUGITIVE_ESCAPE_ROUTE[index];
    const to = FUGITIVE_ESCAPE_ROUTE[index + 1];
    const dx = to.x - from.x;
    const dz = to.z - from.z;
    const path = makeBox(
      scene,
      4.8,
      0.075,
      Math.hypot(dx, dz) + 1.4,
      pathMaterial,
      [(from.x + to.x) / 2, 0.012, (from.z + to.z) / 2],
      false,
    );
    path.rotation.y = Math.atan2(dx, dz);
  }

  const hillGeometry = new THREE.IcosahedronGeometry(1, 1);
  [
    { x: 67, z: 40, scale: [7, 2.2, 9], color: 0x64745b },
    { x: 87, z: 39, scale: [10, 2.6, 8], color: 0x758267 },
    { x: 107, z: 38, scale: [7, 1.8, 10], color: 0x596d55 },
    { x: 65, z: 8, scale: [5, 1.5, 6], color: 0x7e876c },
    { x: 108, z: -26, scale: [8, 2, 7], color: 0x65745c },
  ].forEach(({ x, z, scale, color }) => {
    const hill = new THREE.Mesh(hillGeometry, makeMaterial(color, 1));
    hill.position.set(x, scale[1] * 0.42, z);
    hill.scale.set(scale[0], scale[1], scale[2]);
    hill.castShadow = true;
    hill.receiveShadow = true;
    scene.add(hill);
    addPlayerCircleCollider(x, z, Math.min(scale[0], scale[2]) * 0.72, scale[1] * 1.8);
  });

  [
    [66, 27, 1.05],
    [78, 35, 1.15],
    [91, 30, 0.9],
    [106, 28, 1.12],
    [110, 17, 0.82],
    [64, 18, 0.82],
    [72, -20, 1.1],
    [88, -24, 1.2],
    [103, -19, 0.95],
  ].forEach(([x, z, scale]) => createTree(x, z, scale));

  const trailMarker = makeMaterial(0x6a705e, 0.92);
  makeBox(scene, 0.24, 2.4, 0.24, trailMarker, [58, 1.2, 15], true);
  makeBox(scene, 0.24, 2.4, 0.24, trailMarker, [63, 1.2, 15], true);
  const signTexture = makeSignTexture(["ĐƯỜNG TUẦN TRA", "KHU VỰC PHÍA ĐÔNG"], "#36473b", "#f0e7ce");
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 1.2),
    new THREE.MeshStandardMaterial({ map: signTexture, roughness: 0.9 }),
  );
  sign.position.set(60.5, 2.15, 15);
  sign.rotation.y = Math.PI / 2;
  scene.add(sign);
}

function buildCampus() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bbcc3);
  scene.fog = new THREE.Fog(0x9bbcc3, 74, 185);

  hemisphereLight = new THREE.HemisphereLight(0xdce9e5, 0x4b5148, 2.05);
  scene.add(hemisphereLight);
  sunLight = new THREE.DirectionalLight(0xffe6bf, 3.25);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -68;
  sunLight.shadow.camera.right = 68;
  sunLight.shadow.camera.top = 96;
  sunLight.shadow.camera.bottom = -58;
  sunLight.shadow.bias = -0.00015;
  sunLight.shadow.normalBias = 0.035;
  scene.add(sunLight, sunLight.target);
  sunLight.target.position.set(0, 0, 8);

  moonLight = new THREE.DirectionalLight(0xaabfe8, 0.34);
  moonLight.position.set(65, 50, 0);
  moonLight.target.position.set(0, 0, 8);
  scene.add(moonLight, moonLight.target);

  sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe7ac }),
  );
  scene.add(sunOrb);
  moonOrb = new THREE.Group();
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(3.1, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xd8e5f7 }),
  );
  const moonShade = new THREE.Mesh(
    new THREE.SphereGeometry(2.85, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0x29354a }),
  );
  moonShade.position.set(1.65, 0.55, 1.1);
  moonOrb.add(moonDisc, moonShade);
  scene.add(moonOrb);

  const starPositions = new Float32Array(180 * 3);
  for (let index = 0; index < starPositions.length; index += 3) {
    const azimuth = Math.random() * Math.PI * 2;
    const elevation = Math.acos(Math.random());
    const radius = 135 + Math.random() * 25;
    starPositions[index] = Math.sin(elevation) * Math.cos(azimuth) * radius;
    starPositions[index + 1] = Math.cos(elevation) * radius;
    starPositions[index + 2] = Math.sin(elevation) * Math.sin(azimuth) * radius;
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  starField = new THREE.Points(starGeometry, new THREE.PointsMaterial({
    color: 0xe9efff,
    size: 1.2,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    sizeAttenuation: false,
  }));
  starField.frustumCulled = false;
  scene.add(starField);

  const groundTexture = makePlaneTexture("#7f827d", "#a4a59f", 79);
  groundTexture.repeat.set(10, 10);
  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: groundTexture,
    roughness: 0.98,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 230), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.08, 27);
  ground.receiveShadow = true;
  scene.add(ground);

  const roadTexture = makePlaneTexture("#747773", "#a0a19a", 19);
  roadTexture.repeat.set(8, 10);
  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: roadTexture,
    roughness: 0.98,
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(25, 145), roadMaterial);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.035, 30);
  road.receiveShadow = true;
  scene.add(road);

  const concreteTexture = makePlaneTexture("#777a76", "#a4a59f", 31);
  concreteTexture.repeat.set(3, 1);
  const concreteMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: concreteTexture,
    roughness: 0.98,
  });
  const concreteApron = new THREE.Mesh(
    new THREE.PlaneGeometry(CONCRETE_APRON_WIDTH, CONCRETE_APRON_DEPTH),
    concreteMaterial,
  );
  concreteApron.rotation.x = -Math.PI / 2;
  concreteApron.position.set(0, CONCRETE_APRON_SURFACE_Y, CONCRETE_APRON_CENTER_Z);
  concreteApron.receiveShadow = true;
  scene.add(concreteApron);

  const expansionJoint = makeMaterial(0x5c605c, 0.98);
  const expansionJointY = CONCRETE_APRON_SURFACE_Y + 0.0015;
  const outerJointX = Math.floor((CONCRETE_APRON_WIDTH / 2) / 8) * 8;
  for (let x = -outerJointX; x <= outerJointX; x += 8) {
    makeBox(
      scene,
      0.035,
      0.003,
      CONCRETE_APRON_DEPTH - 0.2,
      expansionJoint,
      [x, expansionJointY, CONCRETE_APRON_CENTER_Z],
      false,
    );
  }
  for (let offset = -6; offset <= 6; offset += 4) {
    makeBox(
      scene,
      CONCRETE_APRON_WIDTH - 0.2,
      0.003,
      0.035,
      expansionJoint,
      [0, expansionJointY, CONCRETE_APRON_CENTER_Z + offset],
      false,
    );
  }

  buildRoadMarkings();
  buildStonePerimeter();
  buildCampusNameWall();
  buildFrontGate();
  buildGuardOffice();
  buildSchoolBuilding();
  buildParkingShelter();
  buildLandscaping();
  buildCampusDetails();
  buildEscapeZone();
  updateWorldLighting(save.gameMinutes);
}

function buildRoadMarkings() {
  const white = makeMaterial(0xe1dfd0, 0.72);
  for (const laneX of [WORLD.entryLaneX, WORLD.exitLaneX]) {
    for (let index = 0; index < 7; index += 1) {
      makeBox(scene, 0.09, 0.004, 3.4, white, [laneX + 2.02, -0.0325, -13 + index * 6.4], false);
    }
  }
  // The two lanes are labeled on the approach and inside the campus.
  const entryStripe = makeMaterial(0x6d9d65, 0.8);
  const exitStripe = makeMaterial(0xb77b5c, 0.8);
  const stripeY = CONCRETE_APRON_SURFACE_Y + 0.0045;
  makeBox(scene, 3.4, 0.004, 0.3, entryStripe, [WORLD.entryLaneX, stripeY, WORLD.entryGateZ], false);
  makeBox(scene, 3.4, 0.004, 0.3, exitStripe, [WORLD.exitLaneX, stripeY, WORLD.entryGateZ], false);
}

function buildFrontGate() {
  const charcoal = makeMaterial(0x293533, 0.58, 0.38);
  const stone = makeMaterial(0xc4b79e, 0.9);
  const gold = makeMaterial(0xc8a76a, 0.5, 0.55);
  const wall = makeMaterial(0x9b947f, 0.94);
  const cap = makeMaterial(0xd0c3a4, 0.82);
  const pierWidth = FRONT_GATE_PIER_WIDTH;
  const pierHeight = GATE_PIER_HEIGHT;
  const pierDepth = FRONT_GATE_PIER_DEPTH;
  const pierX = FRONT_GATE_PIER_X;
  const gateWidth = pierX * 2 + pierWidth;
  for (const x of [-pierX, pierX]) {
    makeBox(scene, pierWidth, pierHeight, pierDepth, stone, [x, pierHeight / 2, WORLD.entryGateZ], true, true);
    makeBox(
      scene,
      pierWidth + FRONT_GATE_PIER_BASE_WIDTH_EXTRA,
      0.32,
      pierDepth + FRONT_GATE_PIER_BASE_DEPTH_EXTRA,
      gold,
      [x, 0.16, WORLD.entryGateZ],
      false,
    );
    makeBox(
      scene,
      pierWidth + FRONT_GATE_PIER_BASE_WIDTH_EXTRA,
      0.2,
      pierDepth + FRONT_GATE_PIER_BASE_DEPTH_EXTRA,
      gold,
      [x, pierHeight - 0.1, WORLD.entryGateZ],
      false,
    );
    makeBox(scene, pierWidth + 0.32, 0.22, pierDepth + FRONT_GATE_PIER_BASE_DEPTH_EXTRA + 0.1, stone, [x, pierHeight + 0.08, WORLD.entryGateZ], false);
    makeBox(scene, 0.1, pierHeight - 0.8, 0.06, gold, [x, pierHeight / 2, WORLD.entryGateZ - 0.66], false);
  }

  const wallWingLength = 15 - pierX - pierWidth / 2;
  const wallWingX = pierX + pierWidth / 2 + wallWingLength / 2;
  makeBox(scene, wallWingLength, 0.78, 1.05, wall, [wallWingX, 0.39, WORLD.entryGateZ], false, true);
  makeBox(scene, wallWingLength + 0.18, 0.14, 1.22, cap, [wallWingX, 0.85, WORLD.entryGateZ], false);

  const iron = makeMaterial(0x4a534e, 0.48, 0.44);
  const lowerRailY = 0.97;
  const upperRailY = 1.56;
  const railStart = pierX + pierWidth / 2 - 0.04;
  const railEnd = 15 - 0.72 / 2 + 0.04;
  const railLength = railEnd - railStart;
  const railMiddle = (railStart + railEnd) / 2;
  makeBox(scene, railLength, 0.09, 0.1, iron, [railMiddle, lowerRailY, WORLD.entryGateZ], false, true);
  makeBox(scene, railLength, 0.09, 0.1, iron, [railMiddle, upperRailY, WORLD.entryGateZ], false, true);
  const picketHeight = upperRailY - lowerRailY;
  const picketY = (upperRailY + lowerRailY) / 2;
  for (let x = railStart + 0.45; x < railEnd - 0.3; x += 0.82) {
    makeBox(scene, 0.075, picketHeight, 0.075, iron, [x, picketY, WORLD.entryGateZ], false, true);
  }

  makeBox(scene, gateWidth, 2.6, 1.4, charcoal, [0, 6.6, WORLD.entryGateZ], true, false);
  makeBox(scene, gateWidth + 0.2, 0.12, 1.5, gold, [0, 5.3, WORLD.entryGateZ - 0.02], false);
  makeBox(scene, gateWidth + 0.2, 0.12, 1.5, gold, [0, 7.78, WORLD.entryGateZ - 0.02], false);

  campusGateLed = makeCampusGateLed();
  const gateLedWidth = 19;
  const gateLed = new THREE.Mesh(
    new THREE.PlaneGeometry(gateLedWidth, 2.6),
    new THREE.MeshBasicMaterial({ map: campusGateLed.texture, toneMapped: false, side: THREE.DoubleSide }),
  );
  gateLed.position.set(0, 6.6, WORLD.entryGateZ - 0.72);
  gateLed.rotation.y = Math.PI;
  scene.add(gateLed);

  for (const laneX of [WORLD.entryLaneX, WORLD.exitLaneX]) {
    makeBox(
      scene,
      FRONT_GATE_SENSOR_PAD_SIZE,
      0.025,
      FRONT_GATE_SENSOR_PAD_SIZE,
      makeMaterial(0x313d37),
      [laneX, 0.02, WORLD.entryGateZ - FRONT_GATE_SENSOR_PAD_OFFSET],
      false,
    );
  }
}

function buildGuardOffice() {
  if (officeTemplate) {
    const office = officeTemplate.clone(true);
    office.position.set(GUARD_OFFICE_POSITION.x, 0, GUARD_OFFICE_POSITION.z);
    scene.add(office);
    officeDoor = office.getObjectByName("Entrance_Door_Hinge");
    if (!officeDoor) throw new Error("Model phòng ban thiếu cửa Entrance_Door_Hinge.");
    scene.updateMatrixWorld(true);
    office.traverse((object) => {
      if (!object.isMesh || !object.visible) return;
      let ancestor = object;
      while (ancestor && ancestor !== office && ancestor !== officeDoor) ancestor = ancestor.parent;
      if (ancestor === officeDoor) return;
      const bounds = new THREE.Box3().setFromObject(object);
      if (bounds.isEmpty() || bounds.max.y <= 0.2 || bounds.min.y >= PLAYER_HEIGHT) return;
      addPlayerBoxCollider(bounds);
    });
    const doorBounds = new THREE.Box3().setFromObject(officeDoor);
    officeDoorCollider = {
      kind: "box",
      minX: doorBounds.min.x - 0.08,
      maxX: doorBounds.max.x + 0.08,
      minY: 0,
      maxY: doorBounds.max.y,
      minZ: doorBounds.min.z - 0.12,
      maxZ: doorBounds.max.z + 0.12,
      jumpable: false,
    };
    playerColliders.push(officeDoorCollider);
    benches.push({
      position: new THREE.Vector3(GUARD_OFFICE_POSITION.x + 1.1, 0, GUARD_OFFICE_POSITION.z - 0.05),
      rotation: Math.PI / 2,
      label: "Ghế bàn trực",
      type: "PHÒNG TRỰC BAN · BÀN LÀM VIỆC",
      requiresOfficeInterior: true,
    });
    sleepBeds.push({
      position: new THREE.Vector3(GUARD_OFFICE_POSITION.x - 1.09, 0, GUARD_OFFICE_POSITION.z - 0.45),
      label: "Giường nghỉ trực ban",
      requiresOfficeInterior: true,
    });
    addNightLight(office, 0xffc97d, 0.5, 6, [0, 2.3, 0]);
    addNightLight(office, 0xffd18c, 1.25, 8, [1.5, 1.55, 0]);
    return;
  }

  const office = new THREE.Group();
  office.position.set(GUARD_OFFICE_POSITION.x, 0, GUARD_OFFICE_POSITION.z);
  scene.add(office);

  const wall = makeMaterial(0xd0c8b3, 0.9);
  const stone = makeMaterial(0x887d68, 0.88);
  const floor = makeMaterial(0x625e54, 0.92);
  const wood = makeMaterial(0x604735, 0.82);
  const trim = makeMaterial(0x34433d, 0.66, 0.18);
  const glass = new THREE.MeshStandardMaterial({
    color: 0x8db8c0,
    roughness: 0.18,
    metalness: 0.18,
    transparent: true,
    opacity: 0.27,
    side: THREE.DoubleSide,
  });
  const officeWidth = GUARD_OFFICE_WIDTH;
  const officeDepth = GUARD_OFFICE_DEPTH;
  const halfWidth = officeWidth / 2;
  const halfDepth = officeDepth / 2;

  makeBox(office, officeWidth, 0.18, officeDepth, floor, [0, 0.02, 0], false);

  const frontZ = -halfDepth;
  makeBox(office, officeWidth, 0.84, 0.22, wall, [0, 0.42, frontZ], true, true);
  makeBox(office, officeWidth, 0.42, 0.22, wall, [0, 2.8, frontZ], true, true);
  for (const x of [-2.32, 2.32]) {
    makeBox(office, 0.96, 1.55, 0.22, stone, [x, 1.62, frontZ], true, true);
  }
  makeBox(office, 3.68, 1.55, 0.22, wall, [0, 1.62, frontZ], true, true);

  const leftSideX = -halfWidth + 0.11;
  const rightSideX = halfWidth - 0.11;
  makeBox(office, 0.22, 3.02, officeDepth, wall, [leftSideX, 1.51, 0], true, true);
  makeBox(office, 0.22, 0.84, officeDepth, wall, [rightSideX, 0.42, 0], true, true);
  makeBox(office, 0.22, 0.42, officeDepth, wall, [rightSideX, 2.8, 0], true, true);
  for (const z of [-2.01, 1.96]) {
    makeBox(office, 0.22, 1.55, 1.38, stone, [rightSideX, 1.62, z], true, true);
  }
  makeBox(office, 0.035, 1.48, 2.4, glass, [rightSideX + 0.07, 1.62, -0.05], false);
  makeBox(office, 0.12, 0.09, 2.6, trim, [rightSideX + 0.06, 2.42, -0.05], false);
  makeBox(office, 0.12, 0.09, 2.6, trim, [rightSideX + 0.06, 0.82, -0.05], false);
  for (const z of [-1.3, 1.2]) {
    makeBox(office, 0.12, 1.68, 0.09, trim, [rightSideX + 0.06, 1.62, z], false);
  }
  makeBox(office, 0.13, 1.5, 0.055, trim, [rightSideX + 0.08, 1.62, -0.05], false);

  const officeBackWall = new THREE.Group();
  office.add(officeBackWall);
  for (const x of [-1.67, 1.67]) {
    makeBox(officeBackWall, 2.26, 3.02, 0.22, wall, [x, 1.51, halfDepth], true, true);
  }
  makeBox(officeBackWall, officeWidth, 0.38, 0.22, wall, [0, 2.82, halfDepth], true, true);
  for (const x of [-0.76, 0.76]) {
    makeBox(office, 0.12, 2.35, 0.16, trim, [x, 1.18, halfDepth - 0.04], false);
  }
  makeBox(office, 1.62, 0.12, 0.16, trim, [0, 2.35, halfDepth - 0.04], false);

  const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x627261, roughness: 0.78, metalness: 0.04 });
  const roofEdge = makeMaterial(0xb09b74, 0.82);
  const roof = new THREE.Group();
  office.add(roof);
  makeBox(roof, officeWidth, 0.12, officeDepth, makeMaterial(0xd0c8b3, 0.92), [0, 3.02, 0], false);
  for (const side of [-1, 1]) {
    const slope = makeBox(roof, 3.08, 0.16, officeDepth + 0.5, roofMaterial, [side * 1.39, 3.48, 0], true);
    slope.rotation.z = side * 0.28;
    makeBox(roof, 0.14, 0.24, officeDepth + 0.56, roofEdge, [side * 2.82, 3.12, 0], true);
  }
  makeBox(roof, 0.28, 0.16, officeDepth + 0.58, roofEdge, [0, 3.92, 0], true);
  for (const z of [-halfDepth - 0.16, halfDepth + 0.16]) {
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-2.82, 3.08);
    gableShape.lineTo(2.82, 3.08);
    gableShape.lineTo(0, 3.88);
    gableShape.closePath();
    const gable = new THREE.Mesh(
      new THREE.ShapeGeometry(gableShape),
      new THREE.MeshStandardMaterial({ color: 0x627261, roughness: 0.78, side: THREE.DoubleSide }),
    );
    gable.position.z = z;
    gable.castShadow = true;
    roof.add(gable);
  }

  const doorFrame = makeMaterial(0x887d68, 0.84);
  makeBox(officeBackWall, 0.13, 2.48, 0.24, doorFrame, [-0.59, 1.24, halfDepth], true);
  makeBox(officeBackWall, 0.13, 2.48, 0.24, doorFrame, [0.59, 1.24, halfDepth], true);
  makeBox(officeBackWall, 1.3, 0.16, 0.24, doorFrame, [0, 2.52, halfDepth], true);
  makeBox(officeBackWall, 1.08, 0.12, 0.32, doorFrame, [0, 0.06, halfDepth], false);

  officeDoor = new THREE.Group();
  officeDoor.position.set(-0.49, 0, halfDepth + 0.04);
  office.add(officeDoor);
  makeBox(officeDoor, 1.02, 2.38, 0.12, makeMaterial(0x604735, 0.76), [0.51, 1.2, 0], true);
  makeBox(officeDoor, 0.78, 1.72, 0.035, makeMaterial(0x795b42, 0.79), [0.51, 1.25, 0.078], false);
  makeBox(officeDoor, 0.08, 0.13, 0.07, makeMaterial(0xc5a664, 0.44, 0.54), [0.87, 1.12, 0.1], false);
  officeDoorCollider = {
    kind: "box",
    minX: GUARD_OFFICE_POSITION.x - 0.54,
    maxX: GUARD_OFFICE_POSITION.x + 0.54,
    minY: 0,
    maxY: 2.42,
    minZ: GUARD_OFFICE_POSITION.z + halfDepth - 0.12,
    maxZ: GUARD_OFFICE_POSITION.z + halfDepth + 0.12,
    jumpable: false,
  };
  playerColliders.push(officeDoorCollider);

  const officeSign = addSign(
    office,
    "PHÒNG TRỰC BAN",
    "AN NINH · QUANG TRUNG",
    4.5,
    [leftSideX - 0.14, 2.45, 0],
    "#263c38",
  );
  officeSign.rotation.y = -Math.PI / 2;

  makeBox(office, 1.9, 0.12, 0.78, wood, [1.42, 0.83, -0.82], true, true);
  makeBox(office, 1.68, 0.63, 0.56, wood, [1.42, 0.43, -0.82], true, true);
  const monitor = makeMaterial(0x263943, 0.42, 0.24);
  makeBox(office, 0.84, 0.55, 0.07, monitor, [1.42, 1.22, -1.05], false);
  makeBox(office, 0.2, 0.08, 0.14, trim, [1.42, 0.94, -0.93], false);
  makeBox(office, 0.45, 0.035, 0.27, makeMaterial(0xd9d3be, 0.9), [2.17, 0.91, -0.78], false);
  const deskLamp = makeMaterial(0xd7b66e, 0.48, 0.25);
  makeBox(office, 0.12, 0.42, 0.12, trim, [0.73, 1.1, -0.9], false);
  makeBox(office, 0.42, 0.08, 0.32, deskLamp, [0.73, 1.36, -0.9], false);
  addNightLight(office, 0xffd18c, 1.25, 8, [0.73, 1.62, -0.9]);

  const chairMaterial = makeMaterial(0x34443f, 0.74);
  makeBox(office, 0.72, 0.12, 0.7, chairMaterial, [1.42, 0.52, 0.28], false);
  makeBox(office, 0.72, 0.68, 0.12, chairMaterial, [1.42, 0.87, 0.62], false);
  makeBox(office, 0.12, 0.46, 0.12, trim, [1.16, 0.27, 0.28], false);
  makeBox(office, 0.12, 0.46, 0.12, trim, [1.68, 0.27, 0.28], false);
  benches.push({
    position: new THREE.Vector3(GUARD_OFFICE_POSITION.x + 1.42, 0, GUARD_OFFICE_POSITION.z + 0.28),
    rotation: 0,
    label: "Ghế bàn trực",
    type: "PHÒNG TRỰC BAN · BÀN LÀM VIỆC",
    requiresOfficeInterior: true,
  });

  const bedFrame = makeMaterial(0x70543a, 0.82);
  const mattress = makeMaterial(0xd1c9b8, 0.96);
  makeBox(office, 1.42, 0.3, 2.08, bedFrame, [-1.42, 0.24, 0.48], true, true);
  makeBox(office, 1.38, 0.22, 2.02, mattress, [-1.42, 0.5, 0.48], false);
  makeBox(office, 0.72, 0.16, 0.52, makeMaterial(0xe5dfcf, 0.98), [-1.42, 0.69, -0.2], false);
  makeBox(office, 1.5, 0.88, 0.12, bedFrame, [-1.42, 0.52, -0.62], true, true);
  makeBox(office, 0.52, 0.62, 0.52, wood, [-2.28, 0.31, 1.25], true, true);
  makeBox(office, 0.56, 0.08, 0.56, deskLamp, [-2.28, 0.66, 1.25], false);
  sleepBeds.push({
    position: new THREE.Vector3(GUARD_OFFICE_POSITION.x - 0.25, 0, GUARD_OFFICE_POSITION.z + 0.75),
    label: "Giường nghỉ trực ban",
    requiresOfficeInterior: true,
  });

  addNightLight(office, 0xffc97d, 0.5, 6, [0, 2.7, 0]);
}

function configureClassroomRoutes(source, sourceToWorld) {
  const doors = [];
  const floors = [];
  source.traverse((object) => {
    if (object.name.startsWith("Classroom_Door_Pivot")) doors.push(object);
  });
  source.traverse((object) => {
    if (object.name.startsWith("Classroom_Tile_Floor")) {
      const bounds = new THREE.Box3().setFromObject(object).applyMatrix4(sourceToWorld);
      const center = bounds.getCenter(new THREE.Vector3());
      if (!bounds.isEmpty() && center.y <= 1) floors.push({ object, bounds, center });
    }
  });
  if (!doors.length) {
    source.traverse((object) => {
      if (object.name.startsWith("Classroom_Door_Leaf_Group")) doors.push(object);
    });
  }
  const doorways = [];
  for (const object of doors) {
    let leaf = null;
    object.traverse((child) => {
      if (!leaf && child.isMesh && child.name.startsWith("Classroom_Door_Leaf")) leaf = child;
    });
    const pivotPosition = object.getWorldPosition(new THREE.Vector3()).applyMatrix4(sourceToWorld);
    if (pivotPosition.y > 1.2) continue;

    let position = pivotPosition.clone();
    if (leaf) {
      const leafCenter = new THREE.Box3().setFromObject(leaf).getCenter(new THREE.Vector3()).applyMatrix4(sourceToWorld);
      const hingeToLeafCenter = leafCenter.sub(pivotPosition);
      hingeToLeafCenter.y = 0;
      position.addScaledVector(hingeToLeafCenter, hingeToLeafCenter.length() > 0.15 ? 2 : 0);
    }
    doorways.push({ object, position });
  }

  const roomsByFloor = new Map();
  for (const door of doorways) {
    const sameWingFloors = floors.filter((floor) => floor.object.parent === door.object.parent);
    const candidates = sameWingFloors.length ? sameWingFloors : floors;
    let nearestFloor = null;
    let nearestDistance = Infinity;
    for (const floor of candidates) {
      const distance = Math.hypot(floor.center.x - door.position.x, floor.center.z - door.position.z);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestFloor = floor;
      }
    }
    if (!nearestFloor || nearestDistance >= 16) continue;
    const existing = roomsByFloor.get(nearestFloor.object);
    if (!existing || nearestDistance < existing.distance) {
      roomsByFloor.set(nearestFloor.object, { door, floor: nearestFloor, distance: nearestDistance });
    }
  }
  const rooms = [...roomsByFloor.values()];

  if (!rooms.length) {
    throw new Error("Model trường không có cửa phòng học và sàn lớp ở tầng trệt.");
  }

  classroomRoutes = rooms.map((room) => {
    const inward = new THREE.Vector2(
      room.floor.center.x - room.door.position.x,
      room.floor.center.z - room.door.position.z,
    ).normalize();
    const lateral = new THREE.Vector2(-inward.y, inward.x);
    const approachDistance = 0.9;
    const approach = {
      x: room.door.position.x - inward.x * approachDistance,
      z: room.door.position.z - inward.y * approachDistance,
    };
    const interior = {
      x: room.door.position.x + inward.x * approachDistance,
      z: room.door.position.z + inward.y * approachDistance,
    };
    const doorToFloor = Math.hypot(
      room.floor.center.x - room.door.position.x,
      room.floor.center.z - room.door.position.z,
    );
    const rowSpacing = Math.min(0.65, Math.max(0.35, (doorToFloor - 0.65) / 4));
    const seats = [];
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        const distance = 0.35 + rowSpacing * (row + 0.5);
        const offset = (column - 1.5) * 0.58;
        seats.push({
          x: THREE.MathUtils.clamp(
            room.door.position.x + inward.x * distance + lateral.x * offset,
            room.floor.bounds.min.x + 0.5,
            room.floor.bounds.max.x - 0.5,
          ),
          z: THREE.MathUtils.clamp(
            room.door.position.z + inward.y * distance + lateral.y * offset,
            room.floor.bounds.min.z + 0.5,
            room.floor.bounds.max.z - 0.5,
          ),
        });
      }
    }
    return {
      approach,
      doorway: { x: room.door.position.x, z: room.door.position.z },
      interior,
      inward: { x: inward.x, z: inward.y },
      seats,
      nextSeatIndex: 0,
    };
  });
}

function configureStudentClassroomNavigation() {
  const entryClusters = [];
  for (const surface of schoolWalkableSurfaces) {
    if (!surface.mesh.name.startsWith("Entrance_Step")) continue;
    const centerX = (surface.bounds.minX + surface.bounds.maxX) / 2;
    const centerZ = (surface.bounds.minZ + surface.bounds.maxZ) / 2;
    if (centerX < 18 || centerX > 29) continue;
    let cluster = entryClusters.find((entry) => Math.abs(entry.z - centerZ) < 3);
    if (!cluster) {
      cluster = { z: centerZ, count: 0 };
      entryClusters.push(cluster);
    }
    cluster.z = (cluster.z * cluster.count + centerZ) / (cluster.count + 1);
    cluster.count += 1;
  }
  const entryZs = entryClusters.map((entry) => entry.z);
  const navigableRooms = [];
  const hallwayOffsets = [-1, -0.8, -1.2, -0.6, -1.4];

  for (const classroom of classroomRoutes) {
    if (classroom.inward.x < 0.8 || classroom.doorway.x < 20) continue;
    const lateral = { x: -classroom.inward.z, z: classroom.inward.x };
    const hallwayX = classroom.doorway.x + classroom.inward.x * 0.4;
    const sortedEntryZs = [...entryZs].sort(
      (a, b) => Math.abs(a - classroom.doorway.z) - Math.abs(b - classroom.doorway.z),
    );
    let navigationPoints = null;
    let reachableSeats = [];

    for (const entryZ of sortedEntryZs) {
      for (const offset of hallwayOffsets) {
        const hallwayDoorZ = classroom.doorway.z + lateral.z * offset;
        const interior = {
          x: classroom.doorway.x + classroom.inward.x * 0.9 + lateral.x * offset,
          z: classroom.doorway.z + classroom.inward.z * 0.9 + lateral.z * offset,
        };
        const points = [
          ...STUDENT_WALKWAY_POINTS,
          { x: 0, z: entryZ },
          { x: 20, z: entryZ },
          { x: hallwayX, z: entryZ },
          { x: hallwayX, z: hallwayDoorZ },
          interior,
        ];
        const routeIsClear = points.slice(1).every((point, index) => (
          !isStudentNavigationSegmentBlocked(points[index], point)
        ));
        if (!routeIsClear) continue;

        reachableSeats = classroom.seats.filter((seat) => (
          !isStudentNavigationSegmentBlocked(interior, seat)
        ));
        if (!reachableSeats.length) continue;
        navigationPoints = points;
        break;
      }
      if (navigationPoints) break;
    }
    if (!navigationPoints) continue;
    classroom.navigationPoints = navigationPoints;
    classroom.seats = reachableSeats;
    navigableRooms.push(classroom);
  }

  if (!navigableRooms.length) {
    throw new Error("Không tìm thấy lối đi thông thoáng từ sân trường đến phòng học.");
  }
  classroomRoutes = navigableRooms;
}

function buildSchoolBuilding() {
  if (schoolTemplate) {
    const source = schoolTemplate.getObjectByName("Main_6Story_Rounded_U_Building");
    const entrance = schoolTemplate.getObjectByName("Main_Entrance_Gate");
    if (!source || !entrance) {
      throw new Error("Model trường thiếu khối Main_6Story_Rounded_U_Building hoặc Main_Entrance_Gate.");
    }

    schoolTemplate.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(source);
    const entranceBounds = new THREE.Box3().setFromObject(entrance);
    const dimensions = bounds.getSize(new THREE.Vector3());
    const scale = Math.min(
      0.82,
      (CAMPUS_BOUNDS.maxX - CAMPUS_BOUNDS.minX - 12) / dimensions.x,
      90 / dimensions.z,
    );
    const entranceCenter = entranceBounds.getCenter(new THREE.Vector3());
    const buildingCenter = bounds.getCenter(new THREE.Vector3());
    const rotationY = entranceCenter.z > buildingCenter.z ? Math.PI : 0;
    const rotatedBuildingCenter = buildingCenter.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY);
    const rotatedEntrance = entranceCenter.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY);
    const building = new THREE.Group();
    building.name = "DuyTanRoundedUSchool";
    building.rotation.y = rotationY;
    building.scale.setScalar(scale);
    building.position.set(-rotatedBuildingCenter.x * scale, 0, WORLD.entryGateZ - rotatedEntrance.z * scale);
    scene.add(building);

    building.updateMatrixWorld(true);
    const sourceToWorld = building.matrixWorld.clone().multiply(source.matrixWorld.clone().invert());
    configureClassroomRoutes(source, sourceToWorld);
    source.traverse((object) => {
      if (!object.name.startsWith("Classroom_Door_Leaf_Group")) return;
      const position = object.getWorldPosition(new THREE.Vector3()).applyMatrix4(sourceToWorld);
      if (position.y <= 1.2) object.rotation.y += Math.PI / 2;
    });
    schoolTemplate.updateMatrixWorld(true);
    const isOpenGroundFloorDoorLeaf = (object) => {
      let ancestor = object;
      while (ancestor && ancestor !== source) {
        if (ancestor.name.startsWith("Classroom_Door_Leaf_Group")) {
          return ancestor.getWorldPosition(new THREE.Vector3()).applyMatrix4(sourceToWorld).y <= 1.2;
        }
        ancestor = ancestor.parent;
      }
      return false;
    };
    source.traverse((object) => {
      if (!object.isMesh
        || object.name.startsWith("Bridge_Support_Column")
        || object.name.startsWith("Bridge_Pier_Plinth")) return;
      if (isOpenGroundFloorDoorLeaf(object)) return;
      const wallBounds = new THREE.Box3().setFromObject(object).applyMatrix4(sourceToWorld);
      const wallSize = wallBounds.getSize(new THREE.Vector3());
      if (wallBounds.isEmpty()) return;
      const bounds = {
        minX: wallBounds.min.x,
        maxX: wallBounds.max.x,
        minY: wallBounds.min.y,
        maxY: wallBounds.max.y,
        minZ: wallBounds.min.z,
        maxZ: wallBounds.max.z,
      };
      const mesh = new THREE.Mesh(object.geometry, schoolCollisionMaterial);
      mesh.name = object.name;
      mesh.matrixAutoUpdate = false;
      mesh.matrix.copy(sourceToWorld).multiply(object.matrixWorld);
      mesh.matrixWorld.copy(mesh.matrix);
      if (object.name.startsWith("Classroom_Door_Leaf") && wallBounds.min.y < PLAYER_HEIGHT) return;
      if (WALKABLE_SCHOOL_SURFACE_PREFIXES.some((prefix) => object.name.startsWith(prefix))) {
        schoolWalkableSurfaces.push({ mesh, bounds });
        return;
      }
      if (wallBounds.min.y >= PLAYER_HEIGHT || wallBounds.max.y <= 0.1 || wallSize.y < 0.12) return;
      schoolMeshColliders.push({ mesh, bounds });
    });
    let parkingSignMountBounds = null;
    let parkingSignMountDistance = Infinity;
    const parkingSignTargetX = WORLD.parkingX + WORLD.parkingWidth / 2 + 0.2;
    source.traverse((object) => {
      const isParkingSupport = object.name.startsWith("Bridge_Support_Column") || object.name.startsWith("Bridge_Pier_Plinth");
      if (!isParkingSupport) return;
      const supportBounds = new THREE.Box3().setFromObject(object).applyMatrix4(sourceToWorld);
      if (supportBounds.isEmpty()) return;
      parkingColumnBounds.push({
        minX: supportBounds.min.x,
        maxX: supportBounds.max.x,
        minZ: supportBounds.min.z,
        maxZ: supportBounds.max.z,
      });
      if (object.name === "Bridge_Support_Column") {
        const center = supportBounds.getCenter(new THREE.Vector3());
        const distance = (center.x - parkingSignTargetX) ** 2 + (center.z - WORLD.parkingZ) ** 2;
        if (distance < parkingSignMountDistance
          || (distance === parkingSignMountDistance && center.z < parkingSignMountBounds.getCenter(new THREE.Vector3()).z)) {
          parkingSignMountBounds = supportBounds;
          parkingSignMountDistance = distance;
        }
      }
      addPlayerBoxCollider(supportBounds);
    });

    const batches = new Map();
    const sourceInverse = source.matrixWorld.clone().invert();
    source.traverse((object) => {
      if (!object.isMesh || !object.visible) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      const key = `${object.geometry.uuid}:${materials.map((material) => material.uuid).join(",")}:${object.renderOrder}`;
      let batch = batches.get(key);
      if (!batch) {
        batch = { geometry: object.geometry, material: object.material, renderOrder: object.renderOrder, transforms: [] };
        batches.set(key, batch);
      }
      batch.transforms.push(sourceInverse.clone().multiply(object.matrixWorld));
    });

    for (const [index, batch] of [...batches.values()].entries()) {
      const instances = new THREE.InstancedMesh(batch.geometry, batch.material, batch.transforms.length);
      instances.name = `DuyTanSchoolBatch${index}`;
      instances.renderOrder = batch.renderOrder;
      instances.castShadow = true;
      instances.receiveShadow = true;
      instances.instanceMatrix.setUsage(THREE.StaticDrawUsage);
      batch.transforms.forEach((transform, instanceIndex) => instances.setMatrixAt(instanceIndex, transform));
      instances.instanceMatrix.needsUpdate = true;
      building.add(instances);
    }
    if (!parkingSignMountBounds) throw new Error("Model trường thiếu trụ để gắn bảng tên nhà xe.");
    const parkingSignMountCenter = parkingSignMountBounds.getCenter(new THREE.Vector3());
    const parkingSignY = Math.min(
      parkingSignMountBounds.max.y - 0.45,
      Math.max(parkingSignMountBounds.min.y + 1.5, 2.4),
    );
    addSign(
      scene,
      "NHÀ XE",
      "DÀNH CHO SINH VIÊN",
      2.2,
      [parkingSignMountCenter.x, parkingSignY, parkingSignMountBounds.min.z - 0.035],
      "#2a403b",
    );
    schoolTemplate = null;
    return;
  }

  const facade = makeMaterial(0xc7c0ad, 0.93);
  const warmStone = makeMaterial(0xa89b81, 0.92);
  const glass = new THREE.MeshStandardMaterial({ color: 0x38585b, roughness: 0.25, metalness: 0.3 });
  const trim = makeMaterial(0xe1dac6, 0.82);
  const frame = makeMaterial(0x555c55, 0.6, 0.28);
  const building = new THREE.Group();
  scene.add(building);
  blockingObjects.push(building);

  makeBox(building, 70, 18, 13, facade, [0, 9, 0], true);
  makeBox(building, 72, 0.8, 14, warmStone, [0, 0.4, 0], true);
  makeBox(building, 73, 0.45, 14.5, trim, [0, 18.1, 0], true);
  makeBox(building, 24, 4.5, 2.4, warmStone, [0, 2.2, -7.3], true);
  makeBox(building, 27, 0.3, 3.2, trim, [0, 4.55, -7.6], true);
  makeBox(building, 18, 0.5, 5.5, frame, [0, 5.05, -8.6], true);

  for (let floor = 0; floor < 4; floor += 1) {
    const y = 7.3 + floor * 2.55;
    makeBox(building, 69, 0.13, 0.28, trim, [0, y - 0.62, -6.58], false);
    for (let index = 0; index < 17; index += 1) {
      const x = -31.3 + index * 3.92;
      makeBox(building, 2.75, 1.5, 0.1, glass, [x, y, -6.64], false);
      makeBox(building, 0.08, 1.6, 0.13, frame, [x - 1.43, y, -6.7], false);
      makeBox(building, 0.08, 1.6, 0.13, frame, [x + 1.43, y, -6.7], false);
      makeBox(building, 2.9, 0.08, 0.14, frame, [x, y + 0.82, -6.7], false);
      makeBox(building, 0.08, 1.48, 0.13, frame, [x, y, -6.72], false);
    }
  }

  const tower = new THREE.Group();
  building.add(tower);
  makeBox(tower, 23, 24, 15, facade, [0, 12, 0.9], true);
  makeBox(tower, 24, 0.5, 16, trim, [0, 23.9, 0.9], true);
  makeBox(tower, 25, 0.36, 16, warmStone, [0, 0.5, 0.9], true);
  for (let floor = 0; floor < 5; floor += 1) {
    for (let index = 0; index < 5; index += 1) {
      const x = -8.9 + index * 4.45;
      const y = 3.2 + floor * 3.7;
      makeBox(tower, 3.2, 1.75, 0.12, glass, [x, y, -6.78], false);
      makeBox(tower, 0.1, 1.9, 0.16, frame, [x, y, -6.86], false);
      makeBox(tower, 3.36, 0.09, 0.16, frame, [x, y + 0.94, -6.86], false);
    }
    makeBox(tower, 24, 0.11, 0.3, trim, [0, 1.2 + floor * 3.7, -7.2], false);
  }
  tower.position.set(0, 0, 0);

  addCampusNamePlaque(building, warmStone);
  for (let index = 0; index < 7; index += 1) {
    makeBox(building, 0.72, 5.4, 0.7, warmStone, [-11 + index * 3.67, 2.7, -8.8], true);
  }
  makeBox(building, 31, 0.28, 4.6, trim, [0, 5.45, -8.9], true);

  for (let step = 0; step < 5; step += 1) {
    makeBox(scene, 17 + step * 0.8, 0.22, 0.85, step % 2 ? trim : warmStone, [0, 0.11 + step * 0.22, 31.7 + step * 0.78], false);
  }
  building.position.set(0, 0, 48);
  classroomRoutes = [{
    approach: { x: 0, z: 39.8 },
    doorway: { x: 0, z: 40.7 },
    interior: { x: 0, z: 41.6 },
    seats: Array.from({ length: 12 }, (_, index) => ({
      x: -3 + (index % 4) * 2,
      z: 42 + Math.floor(index / 4) * 1.1,
    })),
    nextSeatIndex: 0,
  }];
}

function buildParkingShelter() {
  const concrete = makeMaterial(0x9fa397, 0.92);
  const line = makeMaterial(0xd9c374, 0.72);
  const queueLine = makeMaterial(0x9aa18e, 0.82);
  const parkingTexture = makePlaneTexture("#777a76", "#a1a29c", 27);
  parkingTexture.repeat.set(3, 3);
  const lot = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.parkingWidth, WORLD.parkingDepth), new THREE.MeshStandardMaterial({
    color: 0xffffff, map: parkingTexture, roughness: 0.98,
  }));
  lot.rotation.x = -Math.PI / 2;
  lot.position.set(WORLD.parkingX, 0.015, WORLD.parkingZ);
  lot.receiveShadow = true;
  scene.add(lot);
  const curbRun = WORLD.parkingWidth + 0.6;
  const curbDepth = WORLD.parkingDepth + 0.2;
  makeBox(scene, curbRun, 0.19, 0.35, concrete, [WORLD.parkingX, 0.1, WORLD.parkingZ - WORLD.parkingDepth / 2 - 0.17], false);
  makeBox(scene, curbRun, 0.19, 0.35, concrete, [WORLD.parkingX, 0.1, WORLD.parkingZ + WORLD.parkingDepth / 2 + 0.17], false);
  makeBox(scene, 0.35, 0.19, curbDepth, concrete, [WORLD.parkingX - WORLD.parkingWidth / 2 - 0.17, 0.1, WORLD.parkingZ], false);
  makeBox(scene, 0.35, 0.19, curbDepth, concrete, [WORLD.parkingX + WORLD.parkingWidth / 2 + 0.17, 0.1, WORLD.parkingZ], false);

  drawParkingSlotMarkings(getParkingSlotPositions(), line);
  drawParkingSlotMarkings(getParkingQueuePositions(), queueLine);
}

function drawParkingSlotMarkings(positions, material) {
  const sideOffset = PARKING_SLOT_SPACING / 2 - 0.04;
  const frontWidth = PARKING_SLOT_SPACING - 0.08;
  for (const { x, z } of positions) {
    makeBox(scene, frontWidth, 0.004, 0.08, material, [x, 0.018, z - 1.5], false);
    makeBox(scene, 0.08, 0.004, 3, material, [x - sideOffset, 0.018, z], false);
    makeBox(scene, 0.08, 0.004, 3, material, [x + sideOffset, 0.018, z], false);
  }
}

function createTree(x, z, scale = 1) {
  const tree = new THREE.Group();
  const trunkMaterial = makeMaterial(0x695441, 0.96);
  const leafMaterials = [makeMaterial(0x527258, 0.94), makeMaterial(0x607e60, 0.96), makeMaterial(0x708963, 0.98)];
  makeCylinder(tree, 0.16, 0.24, 3.2, trunkMaterial, [0, 1.6, 0], 10);
  for (let index = 0; index < 8; index += 1) {
    const angle = index * (Math.PI * 2 / 8);
    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05 + (index % 3) * 0.07, 1), leafMaterials[index % leafMaterials.length]);
    sphere.position.set(Math.cos(angle) * 0.58, 3.05 + (index % 3) * 0.17, Math.sin(angle) * 0.58);
    sphere.scale.set(1.07, 0.92 + (index % 2) * 0.12, 1.02);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    tree.add(sphere);
  }
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), leafMaterials[1]);
  crown.position.set(0, 3.7, 0);
  crown.castShadow = true;
  tree.add(crown);
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  scene.add(tree);
  addPlayerCircleCollider(x, z, 0.42 * scale, 4.8 * scale);
}

function buildLandscaping() {
  const planter = makeMaterial(0x858681, 0.94);
  const treePlanter = makeMaterial(0x747772, 0.92);
  const benchWood = makeMaterial(0x795b43, 0.88);
  const benchMetal = makeMaterial(0x46534d, 0.6, 0.34);
  const flowerSoil = makeMaterial(0x544d3d, 0.98);
  const flowerStem = makeMaterial(0x426347, 0.95);
  const flowerLeaf = makeMaterial(0x668451, 0.95);
  const flowerCenter = makeMaterial(0xe4be55, 0.72);
  const flowerPetals = [0xc75d68, 0xe7d28c, 0x9e78a3, 0xd98955].map((color) => makeMaterial(color, 0.72));
  const stemGeometry = new THREE.CylinderGeometry(0.025, 0.035, 0.46, 6);
  const petalGeometry = new THREE.IcosahedronGeometry(0.12, 0);
  const centerGeometry = new THREE.SphereGeometry(0.055, 8, 6);
  const leafGeometry = new THREE.SphereGeometry(0.12, 8, 6);
  const treeLocations = [
    [-48, -12, 0.95], [48, -12, 0.95],
    [-48, 13, 1], [48, 13, 1],
    [-48, 38, 1.05], [48, 38, 1.05],
    [-48, 63, 1.05], [48, 63, 1.05],
    [-48, 88, 0.95], [48, 88, 0.95],
  ];
  for (const [x, z, scale] of treeLocations) {
    const potSize = 2.4;
    const potHeight = 0.48;
    const wall = 0.16;
    const innerSize = potSize - wall * 2;
    makeBox(scene, potSize, potHeight, wall, treePlanter, [x, potHeight / 2, z - potSize / 2 + wall / 2], false, true);
    makeBox(scene, potSize, potHeight, wall, treePlanter, [x, potHeight / 2, z + potSize / 2 - wall / 2], false, true);
    makeBox(scene, wall, potHeight, innerSize, treePlanter, [x - potSize / 2 + wall / 2, potHeight / 2, z], false, true);
    makeBox(scene, wall, potHeight, innerSize, treePlanter, [x + potSize / 2 - wall / 2, potHeight / 2, z], false, true);
    const soil = new THREE.Mesh(new THREE.PlaneGeometry(innerSize, innerSize), flowerSoil);
    soil.rotation.x = -Math.PI / 2;
    soil.position.set(x, potHeight - 0.015, z);
    soil.receiveShadow = true;
    scene.add(soil);
    createTree(x, z, scale);
  }

  for (const { x, z, yaw } of [
    { x: -18, z: 20, yaw: Math.PI / 2 },
    { x: -18, z: 26, yaw: Math.PI / 2 },
    { x: 18, z: 20, yaw: -Math.PI / 2 },
    { x: 18, z: 26, yaw: -Math.PI / 2 },
  ]) {
    const bench = benchTemplate ? benchTemplate.clone(true) : new THREE.Group();
    if (!benchTemplate) {
      for (let index = 0; index < 4; index += 1) makeBox(bench, 0.15, 0.12, 1.8, benchWood, [-0.22 + index * 0.15, 0.57, 0], false);
      makeBox(bench, 0.12, 0.72, 0.12, benchMetal, [-0.63, 0.36, -0.65], false);
      makeBox(bench, 0.12, 0.72, 0.12, benchMetal, [-0.63, 0.36, 0.65], false);
      makeBox(bench, 0.12, 0.43, 1.8, benchWood, [-0.55, 0.91, 0], false);
    } else {
      bench.traverse((object) => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
    }
    bench.position.set(x, 0, z);
    bench.rotation.y = benchTemplate ? Math.PI - yaw : Math.PI / 2 - yaw;
    scene.add(bench);
    blockingObjects.push(bench);
    benches.push({
      position: new THREE.Vector3(x, 0, z),
      rotation: yaw,
      label: "Ghế sân trường",
      type: "GHẾ GỖ · KHU NGHỈ",
    });
  }

  for (const [x, z] of [
    [-32, -3], [32, -3],
    [-32, 14], [32, 14],
    [-32, 31], [32, 31],
    [-32, 48], [32, 48],
    [-32, 64], [32, 64],
  ]) {
    makeBox(scene, 2.8, 0.24, 1.1, planter, [x, 0.12, z], false, true);
    makeBox(scene, 2.56, 0.1, 0.88, flowerSoil, [x, 0.28, z], false);
    for (let index = 0; index < 3; index += 1) {
      const flowerX = x - 0.55 + index * 0.55;
      const flowerZ = z + (index % 2 ? 0.19 : -0.19);
      const stem = new THREE.Mesh(stemGeometry, flowerStem);
      stem.position.set(flowerX, 0.52, flowerZ);
      stem.castShadow = true;
      scene.add(stem);
      const petalMaterial = flowerPetals[index % flowerPetals.length];
      for (let petal = 0; petal < 4; petal += 1) {
        const angle = petal * Math.PI / 2;
        const head = new THREE.Mesh(petalGeometry, petalMaterial);
        head.position.set(flowerX + Math.cos(angle) * 0.11, 0.77, flowerZ + Math.sin(angle) * 0.11);
        head.scale.set(0.72, 1, 0.72);
        head.castShadow = true;
        scene.add(head);
      }
      const center = new THREE.Mesh(centerGeometry, flowerCenter);
      center.position.set(flowerX, 0.77, flowerZ);
      scene.add(center);
      for (const side of [-1, 1]) {
        const leaf = new THREE.Mesh(leafGeometry, flowerLeaf);
        leaf.position.set(flowerX + side * 0.11, 0.47, flowerZ);
        leaf.scale.set(1.25, 0.45, 0.58);
        leaf.rotation.z = side * 0.3;
        scene.add(leaf);
      }
    }
  }
}

function buildCampusDetails() {
  const white = makeMaterial(0xe1dfd0, 0.78);
  const pole = makeMaterial(0x56635d, 0.46, 0.45);
  const lampLocations = [
    [-8.5, -14], [8.5, -14],
    [-8.8, -1], [8.8, -1],
    [-23, 22], [23, 22],
    [-35, 10], [35, 10],
    [-35, 30], [35, 30],
    [-35, 50], [35, 50],
    [-35, 70], [35, 70],
    [-35, 90], [35, 90],
  ];
  for (const [x, z] of lampLocations) {
    makeCylinder(scene, 0.17, 0.2, 0.3, pole, [x, 0.15, z], 12);
    makeCylinder(scene, 0.055, 0.07, 6.2, pole, [x, 3.1, z], 10);
    addPlayerCircleCollider(x, z, 0.14, 6.3);
    const head = makeBox(scene, 0.6, 0.13, 0.26, white, [x, 6.15, z], false);
    head.rotation.z = -0.1;
    const bulbMaterial = new THREE.MeshStandardMaterial({
      color: 0xd7c99e,
      emissive: 0xffd28a,
      emissiveIntensity: 0,
      roughness: 0.34,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), bulbMaterial);
    bulb.position.set(x, 5.98, z);
    scene.add(bulb);
    addNightLight(scene, 0xffdfae, 2.4, 18, [x, 5.9, z], bulbMaterial);
  }
}

function createProceduralBike(color = bikeColors[Math.floor(Math.random() * bikeColors.length)]) {
  const bike = new THREE.Group();
  const rubber = makeMaterial(0x202323, 0.9);
  const hub = makeMaterial(0x868a82, 0.38, 0.72);
  const frame = makeMaterial(0x454a46, 0.48, 0.42);
  const body = makeMaterial(color, 0.36, 0.16);
  const seat = makeMaterial(0x292c2a, 0.7);
  const light = new THREE.MeshStandardMaterial({ color: 0xf2e5be, emissive: 0x806c44, emissiveIntensity: 0.22, roughness: 0.26 });
  for (const z of [-0.58, 0.58]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.07, 10, 24), rubber);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(0, 0.34, z);
    wheel.castShadow = true;
    bike.add(wheel);
    const axle = makeCylinder(bike, 0.055, 0.055, 0.16, hub, [0, 0.34, z], 10);
    axle.rotation.z = Math.PI / 2;
    for (let spoke = 0; spoke < 6; spoke += 1) {
      const angle = spoke * Math.PI / 3;
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.47, 5), hub);
      line.position.set(0, 0.34 + Math.sin(angle) * 0.19, z + Math.cos(angle) * 0.19);
      line.rotation.x = angle;
      bike.add(line);
    }
  }
  const lowerFrame = makeCylinder(bike, 0.035, 0.035, 0.72, frame, [0, 0.58, 0]);
  lowerFrame.rotation.x = Math.PI / 2;
  makeCylinder(bike, 0.045, 0.05, 0.43, body, [0, 0.66, -0.15], 12).rotation.x = Math.PI / 2;
  makeBox(bike, 0.39, 0.14, 0.57, body, [0, 0.81, -0.04], true);
  makeBox(bike, 0.4, 0.12, 0.48, seat, [0, 1.01, 0.2], true);
  makeBox(bike, 0.34, 0.3, 0.22, body, [0, 0.78, -0.47], true);
  makeBox(bike, 0.24, 0.18, 0.09, light, [0, 0.92, -0.595], false);
  const fork = makeCylinder(bike, 0.035, 0.04, 0.57, frame, [0, 0.67, -0.48], 10);
  fork.rotation.x = 0.18;
  const handle = makeBox(bike, 0.72, 0.045, 0.05, frame, [0, 1.1, -0.51], false);
  handle.rotation.z = -0.05;
  makeBox(bike, 0.55, 0.07, 0.12, seat, [0, 0.87, 0.59], false);
  makeBox(bike, 0.32, 0.11, 0.12, makeMaterial(0x7d3129, 0.42), [0, 0.66, 0.65], false);
  bike.scale.setScalar(1.14);
  return bike;
}

function createBike(color = bikeColors[Math.floor(Math.random() * bikeColors.length)]) {
  const modelKeys = Object.keys(bikeTemplates);
  if (!modelKeys.length) return createProceduralBike(color);

  const modelKey = modelKeys[Math.floor(Math.random() * modelKeys.length)];
  const bike = new THREE.Group();
  bike.name = modelKey;
  bike.userData.sharedTemplateKey = modelKey;
  const model = bikeTemplates[modelKey].clone(true);
  if (modelKey === "vario") model.rotation.y = Math.PI;
  bike.add(model);
  bike.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  return bike;
}

function createFallbackHuman(guard = false) {
  const group = new THREE.Group();
  const skin = makeMaterial(0xc28d6b, 0.86);
  const shirt = makeMaterial(guard ? 0x243b3c : 0x607984, 0.82);
  const pants = makeMaterial(guard ? 0x2d3936 : 0x354244, 0.87);
  const shoes = makeMaterial(0x242323, 0.76);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.52, 4, 8), shirt);
  torso.position.y = 1.05;
  torso.castShadow = true;
  group.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), skin);
  head.position.y = 1.72;
  head.castShadow = true;
  group.add(head);
  for (const side of [-1, 1]) {
    const leg = makeCylinder(group, 0.095, 0.12, 0.68, pants, [side * 0.12, 0.4, 0], 10);
    leg.rotation.z = side * 0.03;
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.12, 3, 8), shoes);
    shoe.scale.set(1, 1, 0.62);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(side * 0.12, 0.065, -0.055);
    group.add(shoe);
    const arm = makeCylinder(group, 0.065, 0.08, 0.57, shirt, [side * 0.34, 1.08, 0], 10);
    arm.rotation.z = side * 0.22;
    makeCylinder(group, 0.06, 0.07, 0.16, skin, [side * 0.4, 0.76, 0], 10).rotation.z = side * 0.2;
  }
  return group;
}

function createArticulatedGuard() {
  const group = new THREE.Group();
  const skin = makeMaterial(0xb98261, 0.9);
  const uniform = makeMaterial(0x2868a2, 0.78);
  const uniformDark = makeMaterial(0x1d4e79, 0.82);
  const trousers = makeMaterial(0x172b47, 0.88);
  const boots = makeMaterial(0x171d24, 0.76);
  const equipment = makeMaterial(0x18272e, 0.82);
  const trim = makeMaterial(0xd7b969, 0.56, 0.3);

  const torso = new THREE.Group();
  torso.position.y = 1.18;
  group.add(torso);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.24, 3, 10), uniform);
  body.castShadow = true;
  torso.add(body);
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), uniform);
  shoulders.scale.set(0.34, 0.22, 0.2);
  shoulders.position.y = 0.17;
  shoulders.castShadow = true;
  torso.add(shoulders);
  makeBox(torso, 0.36, 0.2, 0.035, uniformDark, [0, -0.1, 0.24], false);
  makeBox(torso, 0.07, 0.46, 0.035, equipment, [-0.13, 0, 0.27], false);
  makeBox(torso, 0.07, 0.46, 0.035, equipment, [0.13, 0, 0.27], false);
  makeBox(torso, 0.12, 0.12, 0.025, uniformDark, [0.14, 0.04, 0.29], false);
  makeBox(torso, 0.1, 0.08, 0.025, equipment, [-0.14, -0.1, 0.29], false);
  makeBox(torso, 0.37, 0.44, 0.19, equipment, [0, 0.02, -0.23], false);
  makeBox(torso, 0.04, 0.44, 0.025, uniformDark, [-0.22, 0.02, 0.25], false);
  makeBox(torso, 0.04, 0.44, 0.025, uniformDark, [0.22, 0.02, 0.25], false);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 8), skin);
  neck.position.y = 0.34;
  neck.castShadow = true;
  torso.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), skin);
  head.position.set(0, 0.55, -0.01);
  head.castShadow = true;
  torso.add(head);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), skin);
  nose.position.set(0, 0.54, 0.16);
  torso.add(nose);
  makeBox(torso, 0.22, 0.08, 0.2, equipment, [0, 0.43, 0.015], false);

  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.31, 0.19, 0);
    torso.add(shoulder);
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.2, 2, 8), uniform);
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    shoulder.add(upperArm);
    const elbow = new THREE.Group();
    elbow.position.y = -0.29;
    shoulder.add(elbow);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.21, 2, 8), uniformDark);
    forearm.position.y = -0.14;
    forearm.castShadow = true;
    elbow.add(forearm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 7), skin);
    hand.position.y = -0.3;
    hand.castShadow = true;
    elbow.add(hand);
    arms.push({ shoulder, elbow, side });
  }

  const legs = [];
  for (const side of [-1, 1]) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.13, 0.8, 0);
    group.add(hip);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.25, 2, 8), trousers);
    thigh.position.y = -0.17;
    thigh.castShadow = true;
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.36;
    hip.add(knee);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.23, 2, 8), trousers);
    shin.position.y = -0.15;
    shin.castShadow = true;
    knee.add(shin);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.34), boots);
    boot.position.set(0, -0.36, 0.075);
    boot.castShadow = true;
    knee.add(boot);
    legs.push({ hip, knee, side });
  }

  makeBox(group, 0.43, 0.07, 0.28, equipment, [0, 0.86, 0], false);
  makeBox(group, 0.1, 0.09, 0.025, trim, [0.13, 1.35, 0.17], false);

  return { group, torso, arms, legs };
}

function createGear(group, equipped, isGuard = true, hatYOffset = 0, bodyYOffset = 0, showUniformOverlay = true, showHat = true) {
  const gear = new THREE.Group();
  gear.userData.attachedParts = [];
  if (isGuard) {
    if (showHat) {
      const hatItem = shopItems.find((item) => item.id === equipped.hat);
      const hatColor = new THREE.Color(hatItem?.color || "#243a38");
      const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.55, metalness: 0.12 });
      makeBox(gear, 0.34, 0.055, 0.27, hatMat, [0, 1.9 + hatYOffset, 0], false);
      makeBox(gear, 0.36, 0.035, 0.14, hatMat, [0, 1.86 + hatYOffset, -0.15], false);
      makeBox(gear, 0.07, 0.045, 0.018, makeMaterial(0xe0bb70, 0.45, 0.42), [0, 1.9 + hatYOffset, -0.145], false);
    }

    if (showUniformOverlay) {
      const jacketItem = shopItems.find((item) => item.id === equipped.jacket);
      const jacketColor = new THREE.Color(jacketItem?.color || "#2868a2");
      const jacketMaterial = new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.78, metalness: 0.03, transparent: true, opacity: 0.9 });
      const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.56, 8, 1), jacketMaterial);
      vest.scale.z = 0.62;
      vest.position.set(0, 1.14 + bodyYOffset, -0.25);
      gear.add(vest);
      const stripeMaterial = makeMaterial(0xd5c083, 0.65, 0.12);
      makeBox(gear, 0.38, 0.025, 0.012, stripeMaterial, [0, 1.15 + bodyYOffset, -0.39], false);
      makeBox(gear, 0.1, 0.08, 0.02, makeMaterial(0xc7a767, 0.5, 0.4), [0.12, 1.3 + bodyYOffset, -0.39], false);
      makeBox(gear, 0.48, 0.055, 0.29, makeMaterial(0x252b28, 0.72, 0.18), [0, 0.88 + bodyYOffset, 0], false);
    }
  }
  const pantsItem = shopItems.find((item) => item.id === equipped.pants);
  const pantsColor = pantsItem?.color || "#343c37";
  const belt = makeBox(gear, 0.42, 0.045, 0.26, makeMaterial(pantsColor, 0.82), [0, 0.89 + bodyYOffset, -0.025], false);
  belt.visible = isGuard;

  const shoeItem = shopItems.find((item) => item.id === equipped.shoes);
  const shoeColor = shoeItem?.color || "#24211e";
  if (isGuard) {
    for (const side of ["Left", "Right"]) {
      const foot = [
        `${side}Foot`,
        `${side.toLowerCase()}Foot`,
        `${side}Shoe`,
        `${side.toLowerCase()}Shoe`,
      ].map((name) => group.getObjectByName(name)).find(Boolean);
      if (!foot) continue;
      const shoe = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.058, 0.11, 3, 8),
        makeMaterial(shoeColor, 0.73),
      );
      shoe.scale.z = 0.62;
      shoe.rotation.x = Math.PI / 2;
      shoe.position.set(0, -0.025, 0.055);
      shoe.castShadow = true;
      shoe.receiveShadow = true;
      foot.add(shoe);
      gear.userData.attachedParts.push(shoe);
    }
  }
  if (equipped.accessory === "glasses") {
    const lens = new THREE.MeshStandardMaterial({ color: 0x172221, roughness: 0.2, metalness: 0.1 });
    makeBox(gear, 0.19, 0.055, 0.035, lens, [-0.105, 1.72 + hatYOffset, -0.2], false);
    makeBox(gear, 0.19, 0.055, 0.035, lens, [0.105, 1.72 + hatYOffset, -0.2], false);
    makeBox(gear, 0.055, 0.04, 0.035, lens, [0, 1.72 + hatYOffset, -0.2], false);
  }
  group.add(gear);
  return gear;
}

function disposeCharacterGear(gear) {
  if (!gear) return;
  for (const part of gear.userData.attachedParts || []) {
    part.parent?.remove(part);
    disposeObjectResources(part);
  }
  gear.parent?.remove(gear);
  disposeObjectResources(gear);
}

function createCharacterVisual(modelKey, isGuard = false, gearOffsets = {}) {
  const root = new THREE.Group();
  const template = characterTemplates[modelKey];
  const articulatedGuard = isGuard && !template ? createArticulatedGuard() : null;
  const model = template ? SkeletonUtils.clone(template.scene) : articulatedGuard?.group || createFallbackHuman(isGuard);
  model.traverse((object) => {
    if (isGuard && template && object.isMesh
      && ["SecurityCap", "AviatorSunglasses", "DutyBelt", "BeltBuckle"].includes(object.name)) {
      object.visible = false;
    }
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
      if (Array.isArray(object.material)) object.material.forEach((material) => { material.roughness = Math.max(material.roughness ?? 0.7, 0.45); });
      else if (object.material) object.material.roughness = Math.max(object.material.roughness ?? 0.7, 0.45);
    }
  });
  if (template || !isGuard) {
    const bounds = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bounds.getSize(size);
    bounds.getCenter(center);
    const targetHeight = isGuard ? 1.78 : modelKey === "casualFemale" ? 1.62 : 1.72;
    const scale = targetHeight / Math.max(size.y, 0.01);
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
  }
  root.add(model);
  const mixer = template?.animations?.length ? new THREE.AnimationMixer(model) : null;
  const clips = template?.animations || [];
  const actions = {};
  if (mixer) {
    for (const label of ["idle", "walk", "run", "sit"]) {
      const clip = clips.find((entry) => entry.name.toLowerCase().includes(label)) ||
        (label === "idle" ? clips.find((entry) => /stand|breath/i.test(entry.name)) : null);
      if (clip) actions[label] = mixer.clipAction(clip);
    }
    const initial = actions.idle;
    initial?.play();
  }
  const gearHatYOffset = gearOffsets.hatYOffset ?? (isGuard && template ? -0.15 : 0);
  const gearBodyYOffset = gearOffsets.bodyYOffset ?? 0;
  const gearShowUniformOverlay = gearOffsets.showUniformOverlay ?? true;
  const gearShowHat = gearOffsets.showHat ?? !(isGuard && template?.scene.getObjectByName("SecurityGuardCap"));
  const gear = createGear(root, isGuard ? save.equipped : {}, isGuard, gearHatYOffset, gearBodyYOffset, gearShowUniformOverlay, gearShowHat);
  if (isGuard) gear.rotation.y = Math.PI;
  if (articulatedGuard) root.scale.set(1.12, 1.05, 1.12);
  let motion = "idle";
  let motionTime = 0;
  const modelRestY = model.position.y;
  return {
    root,
    model,
    mixer,
    actions,
    gear,
    gearHatYOffset,
    gearBodyYOffset,
    gearShowUniformOverlay,
    gearShowHat,
    activeAction: actions.idle || null,
    setMotion(nextMotion) {
      if (mixer) {
        const action = actions[nextMotion]
          || (nextMotion === "run" ? actions.walk : null)
          || (nextMotion === "sit" ? actions.idle : null)
          || (nextMotion === "idle" || nextMotion === "sit" ? null : actions.idle || actions.walk);
        if (action && action !== this.activeAction) {
          action.reset().fadeIn(0.18).play();
          this.activeAction?.fadeOut(0.18);
          this.activeAction = action;
        } else if (!action && this.activeAction) {
          this.activeAction.fadeOut(0.18);
          this.activeAction = null;
        }
      }
      motion = nextMotion;
    },
    update(delta) {
      mixer?.update(delta);
      if (mixer) return;
      motionTime += delta;
      const running = motion === "run";
      const moving = running || motion === "walk";
      const phase = motionTime * (running ? 10 : 6);
      const bounce = moving ? Math.abs(Math.sin(phase * 2)) * (running ? 0.055 : 0.025) : 0;
      model.position.y = modelRestY + bounce;
      model.rotation.x = articulatedGuard && moving ? (running ? 0.055 : 0.018) : 0;
      model.rotation.z = articulatedGuard && moving ? Math.sin(phase / 2) * (running ? 0.035 : 0.018) : 0;
      if (articulatedGuard) {
        const stride = moving ? (running ? 0.72 : 0.48) : 0.025;
        articulatedGuard.legs.forEach(({ hip, knee }, index) => {
          const legPhase = phase + (index ? Math.PI : 0);
          hip.rotation.x = Math.sin(legPhase) * stride;
          knee.rotation.x = moving ? Math.max(0, Math.sin(legPhase + 0.7)) * (running ? 0.72 : 0.36) : 0;
        });
        articulatedGuard.arms.forEach(({ shoulder, elbow }, index) => {
          const armPhase = phase + (index ? 0 : Math.PI);
          shoulder.rotation.x = Math.sin(armPhase) * stride * 0.72;
          shoulder.rotation.z = (index ? -1 : 1) * (moving ? 0.035 : 0.015);
          elbow.rotation.x = moving ? 0.14 + Math.max(0, Math.sin(armPhase)) * (running ? 0.5 : 0.28) : 0.08;
        });
        gear.position.y = bounce;
        gear.rotation.x = model.rotation.x;
        gear.rotation.z = model.rotation.z;
      } else {
        model.rotation.x = moving ? (running ? 0.075 : 0.025) : 0;
        model.rotation.z = moving ? Math.sin(phase / 2) * (running ? 0.04 : 0.022) : 0;
      }
    },
  };
}

function applyPlayerGear() {
  if (!playerGear) return;
  disposeCharacterGear(playerGear);
  playerGear = createGear(playerVisual.root, save.equipped, true, playerVisual.gearHatYOffset, playerVisual.gearBodyYOffset);
  if (seatedVisual) {
    disposeCharacterGear(seatedGear);
    const options = seatedVisual.userData.gearOptions || {
      hatYOffset: 0,
      bodyYOffset: 0,
      positionY: -0.14,
      rotationY: 0,
    };
    seatedGear = createGear(seatedVisual, save.equipped, true, options.hatYOffset, options.bodyYOffset, options.showUniformOverlay, options.showHat);
    seatedGear.position.y = options.positionY;
    seatedGear.rotation.y = options.rotationY;
    seatedVisual.userData.seatedGear = seatedGear;
  }
}

function createActor({
  name,
  modelKey,
  isGuard = false,
  position,
  bikeColor,
  status = "",
}) {
  const root = new THREE.Group();
  const bike = createBike(bikeColor);
  bike.position.set(-0.54, 0, 0);
  root.add(bike);
  const visual = createCharacterVisual(modelKey, isGuard);
  visual.root.position.set(0.63, 0, -0.02);
  root.add(visual.root);
  root.position.set(position.x, 0, position.z);
  scene.add(root);
  const actor = {
    id: nextStudentId++,
    name,
    modelKey,
    root,
    bike,
    visual,
    status,
    createdAt: shiftElapsed,
    state: status,
    route: [],
    routeIndex: 0,
    slot: null,
    parkingQueueIndex: null,
    parkingQueueOrder: null,
    parkingReserved: false,
    waitTime: 0,
    bikeNeedsAlignment: false,
    removed: false,
    isGuard,
  };
  return actor;
}

function setRoute(actor, points, nextState) {
  actor.route = points.map((point) => new THREE.Vector3(point.x, 0, point.z));
  actor.routeArrivalRadii = points.map((point) => point.arrivalRadius ?? 0.16);
  actor.routeIndex = 0;
  actor.state = nextState;
  actor.visual.setMotion("walk");
}

function routeActor(actor, delta) {
  if (!actor.route.length || actor.routeIndex >= actor.route.length) return true;
  const target = actor.route[actor.routeIndex];
  const dx = target.x - actor.root.position.x;
  const dz = target.z - actor.root.position.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= actor.routeArrivalRadii[actor.routeIndex]) {
    actor.routeIndex += 1;
    return actor.routeIndex >= actor.route.length;
  }
  const speed = actor.state === "fleeing" ? 3.35 : actor.state === "arriving" || actor.state === "leaving" ? 2.45 : 2.8;
  const step = Math.min(distance, speed * delta);
  const stepX = (dx / distance) * step;
  const stepZ = (dz / distance) * step;
  const fromX = actor.root.position.x;
  const fromZ = actor.root.position.z;
  const fromY = actor.root.position.y;
  const nextX = fromX + stepX;
  const nextZ = fromZ + stepZ;
  const nextY = getPlayerSupportHeight(nextX, nextZ, fromY + MAX_STEP_UP_HEIGHT);
  if (nextY - fromY <= MAX_STEP_UP_HEIGHT
    && !isActorMovementBlocked(actor, fromX, fromZ, nextX, nextZ, nextY)
    && !isExitLaneOccupied(actor, nextX, nextZ)) {
    actor.root.position.x += stepX;
    actor.root.position.z += stepZ;
    actor.root.position.y = nextY;
  } else if (isSchoolMovementBlocked(
    fromX,
    fromZ,
    fromX + stepX,
    fromZ + stepZ,
    Math.min(fromY, nextY) + 0.08,
    Math.max(fromY, nextY) + 1.7,
    getActorCollisionRadius(actor),
    null,
    true,
  )) {
    return false;
  } else {
    const tryXFirst = Math.abs(stepX) >= Math.abs(stepZ);
    const axisOrder = tryXFirst ? ["x", "z"] : ["z", "x"];
    for (const axis of axisOrder) {
      const nextX = fromX + (axis === "x" ? stepX : 0);
      const nextZ = fromZ + (axis === "z" ? stepZ : 0);
      const axisY = getPlayerSupportHeight(nextX, nextZ, fromY + MAX_STEP_UP_HEIGHT);
      if (axisY - fromY > MAX_STEP_UP_HEIGHT
        || isActorMovementBlocked(actor, fromX, fromZ, nextX, nextZ, axisY)
        || isExitLaneOccupied(actor, nextX, nextZ)) continue;
      actor.root.position.x = nextX;
      actor.root.position.z = nextZ;
      actor.root.position.y = axisY;
      break;
    }
  }
  const movedX = actor.root.position.x - fromX;
  const movedZ = actor.root.position.z - fromZ;
  if (movedX || movedZ) actor.root.rotation.y = Math.atan2(movedX, movedZ);
  return false;
}

function isStudentEntryWindow(minutes) {
  return (minutes >= MORNING_CLASS_START_MINUTE && minutes < MORNING_CLASS_END_MINUTE)
    || (minutes >= AFTERNOON_CLASS_START_MINUTE && minutes < AFTERNOON_CLASS_END_MINUTE);
}

function isClassDismissalTime(minutes) {
  return minutes === MORNING_CLASS_END_MINUTE || minutes === AFTERNOON_CLASS_END_MINUTE;
}

function getEntryScheduleMessage(minutes) {
  if (minutes < MORNING_CLASS_START_MINUTE) return "Lượt vào học tiếp theo bắt đầu lúc 07:30.";
  if (minutes < MORNING_CLASS_END_MINUTE) return "Đang trong giờ vào học ca sáng.";
  if (minutes < AFTERNOON_CLASS_END_MINUTE) return "Ca chiều đang diễn ra. Sinh viên chỉ tan học lúc 17:30.";
  if (minutes < AUTO_STUDENT_DEPARTURE_MINUTE) return "Đã hết giờ vào học hôm nay. Sau 21:00, sinh viên tự ra về không cần soát vé.";
  return "Sinh viên tự ra về sau 21:00. Lượt vào học tiếp theo bắt đầu lúc 07:30.";
}

function spawnStudent() {
  if (!isStudentEntryWindow(save.gameMinutes)) return;
  const parkingSlots = getParkingSlotPositions();
  const waitingCount = students.filter((student) => student.state === "waitingEntry" || student.state === "arriving").length;
  if (!parkingSlots.length
    || waitingCount >= MAX_WAITING_STUDENTS
    || students.length >= Math.max(MAX_ACTIVE_STUDENTS, parkingSlots.length) + MAX_WAITING_STUDENTS) return;
  const name = studentNames[Math.floor(Math.random() * studentNames.length)];
  const modelKey = studentModels[Math.floor(Math.random() * studentModels.length)];
  const student = createActor({
    name,
    modelKey,
    position: { x: WORLD.entryLaneX, z: WORLD.entryGateZ - 11 - Math.random() * 2 },
    bikeColor: bikeColors[Math.floor(Math.random() * bikeColors.length)],
    status: "arriving",
  });
  student.card = `DTU-24${String(1000 + Math.floor(Math.random() * 8999))}`;
  const queueOffset = waitingCount * ENTRY_QUEUE_SPACING;
  setRoute(student, [{ x: WORLD.entryLaneX, z: WORLD.entryStopZ - queueOffset }], "arriving");
  students.push(student);
}

function nextStudentSpawnDelay() {
  return STUDENT_SPAWN_INTERVAL;
}

function getParkingSlotPositions() {
  const firstColumnX = WORLD.parkingX - ((PARKING_COLUMNS - 1) * PARKING_SLOT_SPACING) / 2;
  return getParkingPositionsAtRows([PARKING_MAIN_ROW_Z], firstColumnX);
}

function getParkingQueuePositions() {
  const firstColumnX = WORLD.parkingX - ((PARKING_COLUMNS - 1) * PARKING_SLOT_SPACING) / 2;
  const queueRows = Array.from(
    { length: PARKING_QUEUE_ROWS },
    (_, row) => PARKING_MAIN_ROW_Z + (row + 1) * PARKING_ROW_SPACING,
  );
  return getParkingPositionsAtRows(queueRows, firstColumnX);
}

function getParkingPositionsAtRows(rowPositions, firstColumnX) {
  const positions = [];
  for (const z of rowPositions) {
    for (let column = 0; column < PARKING_COLUMNS; column += 1) {
      const x = firstColumnX + column * PARKING_SLOT_SPACING;
      const halfSlotWidth = Math.min(1, PARKING_SLOT_SPACING / 2 - 0.05);
      const minX = x - halfSlotWidth;
      const maxX = x + halfSlotWidth;
      const minZ = z - 1.25;
      const maxZ = z + 1.25;
      const overlapsColumn = parkingColumnBounds.some((bounds) => (
        minX < bounds.maxX + PARKING_COLUMN_CLEARANCE
        && maxX > bounds.minX - PARKING_COLUMN_CLEARANCE
        && minZ < bounds.maxZ + PARKING_COLUMN_CLEARANCE
        && maxZ > bounds.minZ - PARKING_COLUMN_CLEARANCE
      ));
      if (!overlapsColumn) positions.push({ x, z });
    }
  }
  return positions;
}

function getParkingSlotPosition(slot) {
  const slots = getParkingSlotPositions();
  if (!Number.isInteger(slot) || !slots[slot]) throw new Error("Ô đỗ xe chính không còn hợp lệ.");
  return slots[slot];
}

function getParkingQueuePosition(queueIndex) {
  const positions = getParkingQueuePositions();
  if (!Number.isInteger(queueIndex) || !positions[queueIndex]) {
    throw new Error("Vị trí chờ xe không còn hợp lệ trong nhà xe.");
  }
  return positions[queueIndex];
}

function getReservedParkingPosition(student) {
  if (Number.isInteger(student.slot)) return getParkingSlotPosition(student.slot);
  if (Number.isInteger(student.parkingQueueIndex)) return getParkingQueuePosition(student.parkingQueueIndex);
  throw new Error("Sinh viên chưa có vị trí gửi xe được giữ chỗ.");
}

function findAvailableParkingSlot(student) {
  const slots = getParkingSlotPositions();
  const queuePositions = getParkingQueuePositions();
  const reservedStudents = students.filter((other) => other !== student && other.parkingReserved);
  const reservedSlots = new Set(reservedStudents
    .map((other) => other.slot)
    .filter(Number.isInteger));
  const reservedQueue = new Set(reservedStudents
    .map((other) => other.parkingQueueIndex)
    .filter(Number.isInteger));
  students
    .map((other) => other.parkingTransfer?.sourceQueueIndex)
    .filter(Number.isInteger)
    .forEach((index) => reservedQueue.add(index));
  if (student.parkingReserved && Number.isInteger(student.slot)) {
    return { slotIndex: student.slot, queueIndex: null, position: slots[student.slot] };
  }
  if (student.parkingReserved && Number.isInteger(student.parkingQueueIndex)) {
    return {
      slotIndex: null,
      queueIndex: student.parkingQueueIndex,
      position: queuePositions[student.parkingQueueIndex],
    };
  }
  for (let index = 0; index < slots.length; index += 1) {
    if (!reservedSlots.has(index)) return { slotIndex: index, queueIndex: null, position: slots[index] };
  }
  for (let index = 0; index < queuePositions.length; index += 1) {
    if (!reservedQueue.has(index)) return { slotIndex: null, queueIndex: index, position: queuePositions[index] };
  }
  return null;
}

function reserveParkingSlot(student) {
  const available = findAvailableParkingSlot(student);
  if (!available) return false;
  student.slot = available.slotIndex;
  student.parkingQueueIndex = available.queueIndex;
  student.parkingReserved = true;
  showParkingCapacityNotice();
  return true;
}

function hasAvailableParkingSlot(student) {
  return findAvailableParkingSlot(student) !== null;
}

function nextParkingPosition(student) {
  if (!student.parkingReserved && !reserveParkingSlot(student)) {
    throw new Error("Sinh viên không có ô gửi xe đã được giữ chỗ.");
  }
  return getReservedParkingPosition(student);
}

function sendToParking(student) {
  const parking = nextParkingPosition(student);
  setRoute(student, [
    { x: WORLD.entryLaneX, z: -9 },
    { x: WORLD.parkingX, z: PARKING_AISLE_Z },
    { x: parking.x, z: PARKING_AISLE_Z },
    parking,
  ], "toParking");
}

function startStudentDeparture(automatic = false, skipExitCardCheck = false) {
  if (!automatic && !isClassDismissalTime(save.gameMinutes)) {
    showToast("Chưa đến giờ tan học. Ca chiều chỉ được ra cổng lúc 17:30.", "warn");
    return;
  }
  const departing = students.filter((student) => ["inClass", "toClass", "toParking"].includes(student.state));
  const releasingUnparkedReservations = departing.some((student) => student.state === "toParking");
  const alreadyDeparting = students.filter((student) => ["toBike", "toExit", "waitingExit", "leaving"].includes(student.state));
  if (skipExitCardCheck) {
    alreadyDeparting.forEach((student) => {
      student.skipExitCheck = true;
    });
  }
  if (!departing.length) {
    if (skipExitCardCheck && alreadyDeparting.length) {
      advanceExitQueue();
      showToast("Đã 21:00 · sinh viên tự ra về, không cần soát vé.");
    } else if (!automatic) {
      showToast("Chưa có xe trong nhà xe. Hãy xác minh thẻ sinh viên trước.", "warn");
    }
    return;
  }
  departing.forEach((student) => {
    student.visual.root.visible = true;
    student.bike.rotation.y = 0;
    student.skipExitCheck = skipExitCardCheck;
    if (student.state === "inClass" || student.state === "toClass") {
      student.root.visible = true;
      const parking = student.bikeParkingPosition;
      const classroom = student.classroomRoute || classroomRoutes[0];
      setRoute(student, [
        ...(classroom.navigationPoints
          ? [...classroom.navigationPoints].reverse()
          : [classroom.interior, { ...classroom.doorway, arrivalRadius: 0.55 }, classroom.approach, ...STUDENT_WALKWAY_POINTS]),
        { x: WORLD.parkingX, z: PARKING_AISLE_Z },
        { x: parking.x, z: PARKING_AISLE_Z },
        { x: parking.x, z: parking.z },
      ], "toBike");
    } else {
      const releasedSlot = student.slot;
      student.parkingReserved = false;
      student.slot = null;
      student.parkingQueueIndex = null;
      student.parkingQueueOrder = null;
      registerExitQueueOrder(student);
      setRoute(student, [
        { x: WORLD.parkingX, z: PARKING_AISLE_Z },
        { x: WORLD.exitLaneX, z: -5 },
        { x: WORLD.exitLaneX, z: WORLD.exitStopZ },
      ], "toExit");
      if (Number.isInteger(releasedSlot)) promoteWaitingParkingBike(releasedSlot);
    }
  });
  if (releasingUnparkedReservations) showParkingCapacityNotice();
  if (departing.some((student) => !student.parkingReserved)) parkingFullNoticeCount = 0;
  advanceExitQueue();
  showToast(skipExitCardCheck
    ? `Đã 21:00 · ${departing.length + alreadyDeparting.length} sinh viên tự ra về, không cần soát vé.`
    : automatic
      ? `Đến giờ tan học · ${departing.length} sinh viên đang ra lấy xe.`
      : `${departing.length} sinh viên đang ra lấy xe.`);
  if (!automatic) closePanel();
}

function redirectPendingEntriesAfterClass() {
  for (const student of students) {
    if (student.state !== "arriving" && student.state !== "waitingEntry") continue;
    setRoute(student, [{ x: WORLD.entryLaneX, z: WORLD.entryGateZ - 13 }], "rejected");
  }
}

function finishActor(actor) {
  const hadParkingReservation = actor.parkingReserved;
  const releasedSlot = actor.slot;
  actor.parkingReserved = false;
  actor.slot = null;
  actor.parkingQueueIndex = null;
  actor.parkingQueueOrder = null;
  actor.parkingTransfer = null;
  if (actor.fugitiveMarker) {
    actor.fugitiveMarker.removeFromParent();
    disposeObjectResources(actor.fugitiveMarker);
  }
  scene.remove(actor.root);
  actor.bike.removeFromParent();
  if (!actor.bike.userData.sharedTemplateKey) disposeObjectResources(actor.bike);
  disposeObjectResources(actor.visual.gear);
  if (!characterTemplates[actor.modelKey]) disposeObjectResources(actor.visual.model);
  const index = students.indexOf(actor);
  if (index >= 0) students.splice(index, 1);
  if (Number.isInteger(releasedSlot)) promoteWaitingParkingBike(releasedSlot);
  if (hadParkingReservation) showParkingCapacityNotice();
}

function showFugitiveCaptureReport(actor) {
  const report = $("#capture-report");
  const initials = actor.name.trim().split(/\s+/).slice(-2).map((part) => part[0]).join("").toUpperCase();
  $("#capture-student-initials").textContent = initials || "SV";
  $("#capture-student-name").textContent = actor.name;
  $("#capture-student-card").textContent = actor.card ? `Mã thẻ: ${actor.card}` : "Sinh viên Đại học Duy Tân";
  captureReportOpen = true;
  currentPanel = "capture-report";
  pressedKeys.clear();
  touchKeys.clear();
  document.exitPointerLock?.();
  report.hidden = false;
  requestAnimationFrame(() => {
    report.classList.add("is-visible");
    $("#capture-report-continue").focus({ preventScroll: true });
  });
}

function closeFugitiveCaptureReport() {
  if (!captureReportOpen) return;
  captureReportOpen = false;
  currentPanel = "";
  const report = $("#capture-report");
  report.classList.remove("is-visible");
  window.setTimeout(() => {
    if (!captureReportOpen) report.hidden = true;
  }, 220);
}

function updateActors(delta) {
  for (const actor of [...students]) {
    if (actor.state === "arriving") {
      if (routeActor(actor, delta)) {
        const queuePosition = getEntryQueuePosition(actor);
        actor.root.position.x = queuePosition.x;
        actor.root.position.z = queuePosition.z;
        actor.root.rotation.y = 0;
        actor.state = "waitingEntry";
        actor.waitTime = 0;
        actor.visual.setMotion("idle");
      }
    } else if (actor.state === "toParking") {
      if (routeActor(actor, delta)) {
        parkBikeForClass(actor);
        showToast(`${actor.name} đã tới ô gửi và đang đi vào lớp. Đến gần xe để xếp vào vạch.`);
      }
    } else if (actor.state === "toClass") {
      if (routeActor(actor, delta)) {
        actor.state = "inClass";
        actor.waitTime = 0;
        actor.visual.setMotion("sit");
        actor.root.rotation.y = 0;
        showToast(`${actor.name} đã vào phòng học.`);
      }
    } else if (actor.state === "toBike") {
      if (routeActor(actor, delta)) {
        collectStudentBike(actor);
        setRoute(actor, [
          { x: WORLD.parkingX, z: WORLD.parkingZ - 8 },
          { x: WORLD.exitLaneX, z: -5 },
          { x: WORLD.exitLaneX, z: WORLD.exitStopZ },
        ], "toExit");
        advanceExitQueue();
      }
    } else if (actor.state === "toExit") {
      if (routeActor(actor, delta)) {
        const queuePosition = getExitQueuePosition(actor);
        actor.root.position.x = queuePosition.x;
        actor.root.position.z = queuePosition.z;
        actor.root.rotation.y = Math.PI;
        actor.state = "waitingExit";
        actor.visual.setMotion("idle");
      }
    } else if (actor.state === "fleeing") {
      if (routeActor(actor, delta)) {
        finishActor(actor);
        save.fugitivePending = false;
        saveProgress();
        fugitiveSpawnTimer = 15 + Math.random() * 12;
        showToast("Sinh viên đã chạy khỏi khu vực tuần tra. Hãy chuẩn bị truy đuổi mục tiêu tiếp theo.", "warn");
      }
    } else if (actor.state === "leaving" || actor.state === "rejected") {
      if (routeActor(actor, delta)) {
        const exitedThroughGate = actor.state === "leaving";
        finishActor(actor);
        if (exitedThroughGate) advanceExitQueue();
      }
    } else if (actor.state === "waitingExit") {
      actor.waitTime += delta;
      if (actor === getExitQueueFront()
        && (actor.skipExitCheck || save.gameMinutes >= AUTO_STUDENT_DEPARTURE_MINUTE)) {
        checkExit(actor);
      }
    } else if (actor.state === "waitingEntry") {
      if (!hasAvailableParkingSlot(actor)) {
        rejectStudentForFullParking(actor);
      } else {
        actor.waitTime += delta;
      }
    } else if (actor.state === "inClass") {
      actor.waitTime += delta;
    }
    if (actor.fugitiveMarker) {
      actor.fugitiveMarker.children[0].scale.setScalar(1 + Math.sin(shiftElapsed * 7) * 0.1);
    }
    actor.visual.update(delta);
  }
}

function startFugitiveEscape(actor) {
  if (actor.state !== "inClass") return;
  const classroom = actor.classroomRoute || classroomRoutes[0];
  const classroomExit = classroom.navigationPoints
    ? [...classroom.navigationPoints].reverse()
    : [classroom.interior, { ...classroom.doorway, arrivalRadius: 0.55 }, classroom.approach, ...STUDENT_WALKWAY_POINTS];
  const route = [
    ...classroomExit,
    { x: 0, z: -16 },
    ...FUGITIVE_ESCAPE_ROUTE,
  ];
  actor.root.visible = true;
  actor.visual.root.visible = true;
  actor.visual.setMotion("run");
  setRoute(actor, route, "fleeing");
  actor.visual.setMotion("run");
  actor.fugitiveMarker = new THREE.Group();
  actor.fugitiveMarker.position.set(0.63, 2.85, 0);
  const markerMaterial = new THREE.MeshBasicMaterial({ color: 0xe8564f, toneMapped: false });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.045, 8, 24), markerMaterial);
  halo.rotation.x = Math.PI / 2;
  const exclamation = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.29, 0.07), markerMaterial);
  exclamation.position.y = 0.37;
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), markerMaterial);
  dot.position.y = 0.18;
  actor.fugitiveMarker.add(halo, exclamation, dot);
  actor.root.add(actor.fugitiveMarker);
  actor.waitTime = 0;
  if (!save.fugitivePending) save.fugitivesSpawnedToday += 1;
  save.fugitivePending = true;
  saveProgress();
  showToast(`CẢNH BÁO · ${actor.name} bỏ trốn khỏi lớp! Đuổi theo và nhấn E khi áp sát.`, "warn");
}

function updateFugitiveSystem(delta) {
  const alert = $("#fugitive-alert");
  const fugitive = students.find((actor) => actor.state === "fleeing");
  if (fugitive) {
    const distance = Math.hypot(
      fugitive.root.position.x - player.position.x,
      fugitive.root.position.z - player.position.z,
    );
    if (alert.hidden) {
      alert.hidden = false;
    }
    $("#fugitive-alert-distance").textContent = `${Math.round(distance)} m`;
    return;
  }

  alert.hidden = true;
  if (!running
    || sleeping
    || (!save.fugitivePending && save.fugitivesSpawnedToday >= save.fugitiveDailyTarget)
    || !isStudentEntryWindow(save.gameMinutes)) return;
  const candidates = students.filter((actor) => actor.state === "inClass");
  if (!candidates.length) return;
  if (save.fugitivePending) {
    startFugitiveEscape(candidates[Math.floor(Math.random() * candidates.length)]);
    return;
  }
  fugitiveSpawnTimer -= delta;
  if (fugitiveSpawnTimer > 0) return;
  const target = candidates[Math.floor(Math.random() * candidates.length)];
  startFugitiveEscape(target);
}

function updateEmployees(delta) {
  if (save.employees <= 0) return;
  for (const employee of employees) {
    employee.visual.update(delta);
    /* Di chuyển tới vị trí soát vé trước cổng */
    if (employee.state === "toGate") {
      if (routeActor(employee, delta)) {
        employee.state = "staff";
        employee.visual.setMotion("idle");
        /* Quay mặt về phía làn vào */
        employee.root.rotation.y = Math.PI;
      }
    }
  }
  staffTimer += delta;
  const waiting = students.find((student) => student.state === "waitingEntry" && student.waitTime > 2.1);
  if (!waiting || staffTimer < 3.8) return;
  staffTimer = 0;
  inspectStudent(waiting, true);
}

function inspectStudent(student, assisted = false) {
  if (student.state !== "waitingEntry") return;
  if (!isStudentEntryWindow(save.gameMinutes)) {
    setRoute(student, [{ x: WORLD.entryLaneX, z: WORLD.entryGateZ - 13 }], "rejected");
    showToast("Đã hết giờ vào học. Sinh viên không được vào sau 17:30.", "warn");
    advanceEntryQueue();
    return;
  }
  const parkingSlot = findAvailableParkingSlot(student);
  if (!parkingSlot) {
    rejectStudentForFullParking(student);
    return;
  }
  playCardScanSound();
  const xp = assisted ? 8 : 30;
  const reward = assisted ? 18 : 55;
  recordMission("check");
  student.slot = parkingSlot.slotIndex;
  student.parkingQueueIndex = parkingSlot.queueIndex;
  student.parkingQueueOrder = Number.isInteger(parkingSlot.queueIndex) ? nextParkingQueueOrder++ : null;
  student.parkingReserved = true;
  award(xp, reward, assisted ? "Đồng đội đã xác minh thẻ hợp lệ." : "Thẻ hợp lệ. Sinh viên được vào trường.");
  sendToParking(student);
  showParkingCapacityNotice();
  if (Number.isInteger(student.parkingQueueIndex)) {
    showToast(`Hàng chính đã đủ ${PARKING_ROW_CAPACITY} xe · ${student.name} chờ ở trong nhà xe.`);
  }
  advanceEntryQueue();
}

function rejectStudentForFullParking(student) {
  if (student.state !== "waitingEntry") return;
  const releasedSlot = student.slot;
  student.slot = null;
  student.parkingQueueIndex = null;
  student.parkingQueueOrder = null;
  student.parkingReserved = false;
  setRoute(student, [{ x: WORLD.entryLaneX, z: WORLD.entryGateZ - 13 }], "rejected");
  if (Number.isInteger(releasedSlot)) promoteWaitingParkingBike(releasedSlot);
  if (Number.isInteger(releasedSlot)) showParkingCapacityNotice();
  advanceEntryQueue();
  if (parkingFullNoticeCount < MAX_PARKING_FULL_NOTICES) {
    parkingFullNoticeCount += 1;
    showToast(`Nhà xe đã kín chỗ · sinh viên được hướng dẫn tự rời trường. (${parkingFullNoticeCount}/${MAX_PARKING_FULL_NOTICES})`, "warn");
  }
}

/* Khi sinh viên phía trước được xử lý, các sinh viên phía sau tự động tiến lên */
function getEntryQueuePosition(student) {
  const queued = students
    .filter((entry) => entry.state === "waitingEntry" || entry.state === "arriving")
    .sort((a, b) => b.root.position.z - a.root.position.z);
  const index = queued.indexOf(student);
  if (index < 0) throw new Error("Sinh viên không còn trong hàng chờ vào cổng.");
  return {
    x: WORLD.entryLaneX,
    z: WORLD.entryStopZ - index * ENTRY_QUEUE_SPACING,
  };
}

function advanceEntryQueue() {
  const queued = students
    .filter((s) => s.state === "waitingEntry" || s.state === "arriving")
    .sort((a, b) => b.root.position.z - a.root.position.z); // gần cổng trước
  queued.forEach((student, index) => {
    const targetZ = WORLD.entryStopZ - index * ENTRY_QUEUE_SPACING;
    const currentZ = student.root.position.z;
    // Chỉ di chuyển nếu sinh viên cần tiến lên (targetZ lớn hơn = gần cổng hơn)
    if (targetZ > currentZ + 0.3) {
      setRoute(student, [{ x: WORLD.entryLaneX, z: targetZ }], "arriving");
    }
  });
}

function parkBikeForClass(student) {
  const parking = getReservedParkingPosition(student);
  const needsAlignment = Number.isInteger(student.slot);
  const scale = new THREE.Vector3();
  student.bike.getWorldScale(scale);
  student.bike.removeFromParent();
  student.root.position.x = parking.x;
  student.root.position.z = parking.z;
  student.root.rotation.set(0, 0, 0);
  student.root.updateMatrixWorld(true);
  scene.add(student.bike);
  student.bike.position.set(parking.x + (needsAlignment ? 0.38 : 0), student.root.position.y, parking.z);
  student.bike.rotation.set(0, Math.PI, 0);
  student.bike.scale.copy(scale);
  student.bikeParkingPosition = student.root.position.clone();
  student.bikeNeedsAlignment = needsAlignment;

  const classroom = classroomRoutes[Math.floor(Math.random() * classroomRoutes.length)];
  student.classroomRoute = classroom;
  student.classSeatIndex = classroom.nextSeatIndex % classroom.seats.length;
  classroom.nextSeatIndex += 1;
  student.visual.root.visible = true;
  setRoute(student, [
    { x: student.bikeParkingPosition.x, z: PARKING_AISLE_Z },
    { x: WORLD.parkingX, z: PARKING_AISLE_Z },
    ...(classroom.navigationPoints || [
      ...STUDENT_WALKWAY_POINTS,
      classroom.approach,
      { ...classroom.doorway, arrivalRadius: 0.55 },
      classroom.interior,
    ]),
    classroom.seats[student.classSeatIndex],
  ], "toClass");
  if (Number.isInteger(student.parkingQueueIndex)) promoteWaitingParkingBike();
}

function collectStudentBike(student) {
  const hadParkingReservation = student.parkingReserved;
  const releasedSlot = student.slot;
  student.bikeNeedsAlignment = false;
  student.parkingTransfer = null;
  student.parkingReserved = false;
  student.slot = null;
  student.parkingQueueIndex = null;
  student.parkingQueueOrder = null;
  parkingFullNoticeCount = 0;
  student.root.position.copy(student.bikeParkingPosition);
  student.root.rotation.set(0, 0, 0);
  student.bike.removeFromParent();
  student.root.add(student.bike);
  student.bike.position.set(-0.54, 0, 0);
  student.bike.rotation.set(0, 0, 0);
  student.bike.scale.set(1, 1, 1);
  registerExitQueueOrder(student);
  if (Number.isInteger(releasedSlot)) promoteWaitingParkingBike(releasedSlot);
  if (hadParkingReservation) showParkingCapacityNotice();
}

function getQueuedParkingStudents() {
  return students
    .filter((student) => student.parkingReserved
      && !Number.isInteger(student.slot)
      && Number.isInteger(student.parkingQueueIndex))
    .sort((a, b) => a.parkingQueueOrder - b.parkingQueueOrder);
}

function moveParkedBikeToPosition(student, position, needsAlignment, sourceQueueIndex) {
  if (student.bike.parent !== scene) return;
  const parkingY = student.bikeParkingPosition?.y ?? student.bike.position.y;
  const targetPosition = new THREE.Vector3(
    position.x + (needsAlignment ? 0.38 : 0),
    parkingY,
    position.z,
  );
  const targetQuaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0));
  student.bikeParkingPosition = new THREE.Vector3(position.x, parkingY, position.z);
  student.parkingTransfer = {
    startPosition: student.bike.position.clone(),
    targetPosition,
    startQuaternion: student.bike.quaternion.clone(),
    targetQuaternion,
    elapsed: 0,
    duration: 1.15,
    needsAlignment,
    sourceQueueIndex,
  };
  student.bikeNeedsAlignment = false;
}

function updateParkingBikeTransfers(delta) {
  for (const student of students) {
    const transfer = student.parkingTransfer;
    if (!transfer || student.bike.parent !== scene) continue;
    transfer.elapsed = Math.min(transfer.elapsed + delta, transfer.duration);
    const progress = transfer.elapsed / transfer.duration;
    const eased = progress * progress * (3 - 2 * progress);
    student.bike.position.lerpVectors(transfer.startPosition, transfer.targetPosition, eased);
    student.bike.quaternion.slerpQuaternions(transfer.startQuaternion, transfer.targetQuaternion, eased);
    if (progress === 1) {
      student.bike.position.copy(transfer.targetPosition);
      student.bike.quaternion.copy(transfer.targetQuaternion);
      student.bikeNeedsAlignment = transfer.needsAlignment;
      student.parkingTransfer = null;
    }
  }
}

function promoteWaitingParkingBike(preferredSlot = null) {
  const slots = getParkingSlotPositions();
  const reservedSlots = new Set(students
    .filter((student) => student.parkingReserved && Number.isInteger(student.slot))
    .map((student) => student.slot));
  const slotIndex = Number.isInteger(preferredSlot) && !reservedSlots.has(preferredSlot)
    ? preferredSlot
    : slots.findIndex((_, index) => !reservedSlots.has(index));
  if (slotIndex < 0 || !slots[slotIndex]) return;

  const next = getQueuedParkingStudents()[0];
  if (!next || next.bike.parent !== scene || !["inClass", "toClass"].includes(next.state)) return;
  if (!getParkingQueuePositions()[next.parkingQueueIndex]) return;

  const sourceQueueIndex = next.parkingQueueIndex;
  next.slot = slotIndex;
  next.parkingQueueIndex = null;
  next.parkingQueueOrder = null;
  moveParkedBikeToPosition(next, slots[slotIndex], true, sourceQueueIndex);
  showToast(`${next.name} dắt xe từ hàng chờ vào ô trống trong hàng chính.`);
}

function alignParkedBike(student) {
  if (!student.bikeNeedsAlignment || student.bike.parent !== scene) return;
  const spot = student.bikeParkingPosition;
  student.bike.rotation.set(0, Math.PI, 0);
  student.bike.updateMatrixWorld(true);
  const bikeCenter = new THREE.Box3().setFromObject(student.bike).getCenter(new THREE.Vector3());
  student.bike.position.x += spot.x - bikeCenter.x;
  student.bike.position.z += spot.z - bikeCenter.z;
  student.bikeNeedsAlignment = false;
  recordMission("park");
  award(18, 45, "Xe đã được căn giữa ô gửi.");
}

function getExitQueueFront() {
  return students
    .filter((student) => student.state === "toExit" || student.state === "waitingExit")
    .sort((a, b) => a.exitQueueOrder - b.exitQueueOrder)[0] || null;
}

function registerExitQueueOrder(student) {
  if (Number.isInteger(student.exitQueueOrder)) return;
  student.exitQueueOrder = nextExitQueueOrder++;
}

function getExitQueuePosition(student) {
  const queued = students
    .filter((entry) => entry.state === "toExit" || entry.state === "waitingExit")
    .sort((a, b) => a.exitQueueOrder - b.exitQueueOrder);
  const index = queued.indexOf(student);
  if (index < 0) throw new Error("Sinh viên không còn trong hàng chờ ra cổng.");
  return {
    x: WORLD.exitLaneX,
    z: WORLD.exitStopZ + index * EXIT_QUEUE_SPACING,
  };
}

function advanceExitQueue() {
  const queued = students
    .filter((student) => student.state === "toExit" || student.state === "waitingExit")
    .sort((a, b) => a.exitQueueOrder - b.exitQueueOrder);

  queued.forEach((student, index) => {
    const targetZ = WORLD.exitStopZ + index * EXIT_QUEUE_SPACING;
    if (student.state === "toExit" && student.route.length) {
      student.route[student.route.length - 1].set(WORLD.exitLaneX, 0, targetZ);
      return;
    }

    if (targetZ < student.root.position.z - 0.3) {
      setRoute(student, [{ x: WORLD.exitLaneX, z: targetZ }], "toExit");
    }
  });
}

function checkExit(student) {
  if (student.state !== "waitingExit" || student !== getExitQueueFront()) return;
  if (student.skipExitCheck || save.gameMinutes >= AUTO_STUDENT_DEPARTURE_MINUTE) {
    student.skipExitCheck = false;
    setRoute(student, [{ x: WORLD.exitLaneX, z: WORLD.entryGateZ - 12 }], "leaving");
    advanceExitQueue();
    return;
  }
  playCardScanSound();
  recordMission("exit");
  award(28, 70, "Đã kiểm tra thẻ ra cổng.");
  setRoute(student, [{ x: WORLD.exitLaneX, z: WORLD.entryGateZ - 12 }], "leaving");
  advanceExitQueue();
}

function getNearbyTarget() {
  let nearest = null;
  let nearestDistance = Infinity;
  let nearestKind = "";
  const fugitive = students.find((actor) => actor.state === "fleeing");
  if (fugitive) {
    const distance = Math.hypot(
      fugitive.root.position.x - player.position.x,
      fugitive.root.position.z - player.position.z,
    );
    if (distance < 3.9) return { actor: fugitive, distance, kind: "fugitive" };
  }
  const exitQueueFront = getExitQueueFront();
  for (const student of students) {
    const isParkingBike = student.bikeNeedsAlignment && student.bike.parent === scene;
    const canCheckEntry = student.state === "waitingEntry";
    const canCheckExit = student.state === "waitingExit" && student === exitQueueFront;
    if (!isParkingBike && !canCheckEntry && !canCheckExit) continue;
    const targetPosition = isParkingBike ? student.bike.position : student.root.position;
    const distance = Math.hypot(targetPosition.x - player.position.x, targetPosition.z - player.position.z);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = student;
      nearestKind = isParkingBike ? "bike" : student.state === "waitingEntry" ? "entry" : "exit";
    }
  }
  return nearest && nearestDistance < 3.9 ? { actor: nearest, distance: nearestDistance, kind: nearestKind } : null;
}

function isPlayerInsideGuardOffice() {
  if (!player) return false;
  const localX = player.position.x - GUARD_OFFICE_POSITION.x;
  const localZ = player.position.z - GUARD_OFFICE_POSITION.z;
  return Math.abs(localX) < GUARD_OFFICE_WIDTH / 2 - playerRadius
    && Math.abs(localZ) < GUARD_OFFICE_DEPTH / 2 - playerRadius;
}

function getNearbyRestSpot() {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const spot of benches) {
    if (spot.requiresOfficeInterior && !isPlayerInsideGuardOffice()) continue;
    const distance = Math.hypot(spot.position.x - player.position.x, spot.position.z - player.position.z);
    if (distance < nearestDistance && distance < 2.4) {
      nearestDistance = distance;
      nearest = { kind: "bench", spot };
    }
  }
  for (const spot of sleepBeds) {
    if (spot.requiresOfficeInterior && !isPlayerInsideGuardOffice()) continue;
    const distance = Math.hypot(spot.position.x - player.position.x, spot.position.z - player.position.z);
    if (distance < nearestDistance && distance < 2.7) {
      nearestDistance = distance;
      nearest = { kind: "bed", spot };
    }
  }
  return nearest ? { ...nearest, distance: nearestDistance } : null;
}

function sitOnBench(bench) {
  sitting = true;
  activeBench = bench;
  jumpVelocity = 0;
  seatedVisual.userData.startSeatedAnimation?.();
  player.position.copy(bench.position);
  yaw = bench.rotation;
  pitch = 0;
  playerVisual.setMotion("idle");
  seatedVisual.position.copy(player.position);
  seatedVisual.rotation.y = seatedVisual.userData.facesPositiveZ ? Math.PI - bench.rotation : bench.rotation;
  cameraUpdate();
  showToast(`Bạn đang ngồi nghỉ. Nhấn ${getKeyBindingLabel("interact")} để đứng dậy.`);
}

function findBenchExitPosition(bench) {
  const rotation = bench.rotation || 0;
  const forwardX = Math.sin(rotation);
  const forwardZ = -Math.cos(rotation);
  const rightX = Math.cos(rotation);
  const rightZ = Math.sin(rotation);
  const directions = [
    [-forwardX, -forwardZ],
    [rightX, rightZ],
    [-rightX, -rightZ],
    [forwardX, forwardZ],
  ];

  for (const distance of [0.9, 1.25, 1.65, 2.1]) {
    for (const [directionX, directionZ] of directions) {
      const x = bench.position.x + directionX * distance;
      const z = bench.position.z + directionZ * distance;
      const y = getPlayerSupportHeight(x, z);
      if (canPlayerOccupy(x, z, y)) return new THREE.Vector3(x, y, z);
    }
  }

  for (const distance of [0.9, 1.4, 1.9, 2.4, 3]) {
    for (let index = 0; index < 16; index += 1) {
      const angle = index / 16 * Math.PI * 2;
      const x = bench.position.x + Math.cos(angle) * distance;
      const z = bench.position.z + Math.sin(angle) * distance;
      const y = getPlayerSupportHeight(x, z);
      if (canPlayerOccupy(x, z, y)) return new THREE.Vector3(x, y, z);
    }
  }

  return playerStart.clone();
}

function standFromBench() {
  if (activeBench) player.position.copy(findBenchExitPosition(activeBench));
  jumpVelocity = 0;
  sitting = false;
  activeBench = null;
  seatedVisual.visible = false;
  cameraUpdate();
}

function updateInteractionUI() {
  const prompt = $("#interaction-prompt");
  const card = $("#target-card");
  const actionButton = $("#target-action");
  const touchActionLabel = $("#touch-interact-label");
  actionButton.hidden = true;
  touchActionLabel.textContent = "TƯƠNG TÁC";
  if (!running || currentPanel) {
    prompt.classList.remove("is-visible");
    card.classList.remove("is-visible");
    return;
  }
  if (sitting) {
    prompt.innerHTML = `<kbd>${getKeyBindingLabel("interact")}</kbd> đứng dậy`;
    prompt.classList.add("is-visible");
    card.classList.remove("is-visible");
    return;
  }
  if (sleeping) {
    prompt.classList.remove("is-visible");
    card.classList.remove("is-visible");
    return;
  }
  const target = getNearbyTarget();
  if (!target) {
    const nearbyRestSpot = getNearbyRestSpot();
    if (nearbyRestSpot) {
      const isBed = nearbyRestSpot.kind === "bed";
      const bedAllowed = save.gameMinutes >= SLEEP_START_MINUTE || save.gameMinutes < MORNING_MINUTE;
      const action = isBed
        ? bedAllowed ? "ngủ đến 06:00" : "nghỉ tại giường (mở lúc 18:30)"
        : "ngồi nghỉ";
      prompt.innerHTML = `<kbd>${getKeyBindingLabel("interact")}</kbd> ${action}`;
      prompt.classList.add("is-visible");
      $("#target-avatar").textContent = isBed ? "GN" : "GH";
      $("#target-type").textContent = isBed ? "PHÒNG TRỰC BAN · GIƯỜNG NGHỈ" : nearbyRestSpot.spot.type;
      $("#target-name").textContent = isBed ? nearbyRestSpot.spot.label : nearbyRestSpot.spot.label;
      $("#target-id").textContent = isBed
        ? bedAllowed ? "Ngủ một đêm · thức dậy lúc 06:00" : "Chỉ có thể ngủ từ 18:30 đến trước 06:00"
        : `Nhấn ${getKeyBindingLabel("interact")} để ngồi nghỉ`;
      $("#target-distance").textContent = `${nearbyRestSpot.distance.toFixed(1)}m`;
      card.classList.add("is-visible");
      return;
    }
    prompt.classList.remove("is-visible");
    card.classList.remove("is-visible");
    return;
  }
  const { actor, distance, kind } = target;
  const action = kind === "bike"
    ? "xếp xe vào đúng ô"
    : kind === "fugitive" ? "bắt sinh viên đang bỏ trốn"
      : kind === "entry" ? "kiểm tra thẻ sinh viên" : "xác nhận thẻ ra cổng";
  const type = kind === "bike"
    ? "NHÀ XE · XE CHỜ XẾP"
    : kind === "fugitive" ? "CẢNH BÁO · SINH VIÊN BỎ TRỐN"
      : kind === "entry" ? "SINH VIÊN · LÀN VÀO" : "SINH VIÊN · LÀN RA";
  const actionLabel = kind === "bike" ? "XẾP XE"
    : kind === "fugitive" ? "BẮT NGAY"
      : kind === "entry" ? "SOÁT VÀO" : "SOÁT RA";
  $("#target-avatar").textContent = kind === "bike" ? "XE" : kind === "fugitive" ? "!" : "SV";
  prompt.innerHTML = `<kbd>${getKeyBindingLabel("interact")}</kbd> ${action}`;
  prompt.classList.add("is-visible");
  $("#target-type").textContent = type;
  $("#target-name").textContent = kind === "bike" ? `Xe của ${actor.name}` : actor.name;
  $("#target-id").textContent = kind === "bike"
    ? "Căn xe vào giữa ô, thẳng theo vạch"
    : kind === "fugitive" ? "Nhấn tương tác để ngăn sinh viên chạy thoát"
      : actor.card ? `Mã thẻ: ${actor.card}` : "Sinh viên đang chờ";
  $("#target-distance").textContent = `${distance.toFixed(1)}m`;
  actionButton.textContent = actionLabel;
  actionButton.hidden = false;
  touchActionLabel.textContent = actionLabel;
  card.classList.add("is-visible");
}

function interact() {
  if (!running) return;
  if (sleeping) return;
  if (mapExpanded) return;
  if (sitting) {
    standFromBench();
    return;
  }
  if (currentPanel) return;
  const target = getNearbyTarget();
  if (!target) {
    const nearbyRestSpot = getNearbyRestSpot();
    if (nearbyRestSpot) {
      if (nearbyRestSpot.kind === "bed") startSleep();
      else sitOnBench(nearbyRestSpot.spot);
      return;
    }
    showToast(`Đi gần sinh viên hoặc xe cần xử lý rồi nhấn ${getKeyBindingLabel("interact")}.`, "warn");
    return;
  }
  const { actor, kind } = target;
  if (kind === "bike") alignParkedBike(actor);
  else if (kind === "fugitive") {
    recordMission("fugitive");
    finishActor(actor);
    save.fugitivePending = false;
    saveProgress();
    fugitiveSpawnTimer = 15 + Math.random() * 12;
    award(65, 150, `Đã bắt ${actor.name}.`);
    showFugitiveCaptureReport(actor);
  }
  else if (kind === "entry") inspectStudent(actor, false);
  else if (kind === "exit") checkExit(actor);
}

function startSleep() {
  if (!running || sleeping) return;
  if (save.gameMinutes < SLEEP_START_MINUTE && save.gameMinutes >= MORNING_MINUTE) {
    showToast("Chỉ có thể ngủ sau 18:30. Nghỉ đêm sẽ kết thúc lúc 06:00.", "warn");
    return;
  }
  sleeping = true;
  sleepTimer = 0;
  pressedKeys.clear();
  touchKeys.clear();
  document.exitPointerLock?.();
  $("#sleep-transition-title").textContent = "Đang nghỉ ngơi…";
  $("#sleep-transition-detail").textContent = "Sinh viên tự ra về sau 21:00 · thức dậy lúc 06:00.";
  $("#sleep-transition").hidden = false;
  requestAnimationFrame(() => $("#sleep-transition").classList.add("is-visible"));
}

function buyItem(id) {
  const item = shopItems.find((entry) => entry.id === id);
  if (!item) return;
  if (save.owned.includes(item.id)) {
    equipItem(item.id);
    return;
  }
  if (save.money < item.price) {
    showToast("Chưa đủ tiền. Hoàn thành nhiệm vụ để nhận thêm thưởng.", "warn");
    return;
  }
  save.money -= item.price;
  save.owned.push(item.id);
  save.equipped[item.slot] = item.id;
  applyPlayerGear();
  saveProgress();
  updateHud();
  showToast(`Đã mua ${item.name}.`);
}

function equipItem(id) {
  const item = shopItems.find((entry) => entry.id === id);
  if (!item || !save.owned.includes(id)) return;
  save.equipped[item.slot] = id;
  applyPlayerGear();
  saveProgress();
  updateHud();
  showToast(`Đã trang bị ${item.name}.`);
}

function hireEmployee() {
  if (save.employees >= MAX_EMPLOYEES) {
    showToast("Đội bảo vệ đã đủ nhân sự.", "warn");
    return;
  }
  const price = 720 + save.employees * 280;
  if (save.money < price) {
    showToast("Chưa đủ kinh phí tuyển nhân viên bảo vệ.", "warn");
    return;
  }
  save.money -= price;
  save.employees += 1;
  recordMission("staff");
  placeEmployees();
  saveProgress();
  updateHud();
  showToast("Đã tuyển bảo vệ. Nhân viên sẽ hỗ trợ kiểm tra thẻ ở làn vào.");
}

function saveProfileSettings() {
  const name = $("#profile-name").value.trim();
  const gender = $("#profile-gender").value;
  const birthDate = $("#profile-birthdate").value;
  if (name.length < 2 || !PROFILE_GENDERS.includes(gender) || !isValidBirthDate(birthDate)) {
    showToast("Hãy nhập tên, giới tính và ngày sinh hợp lệ.", "warn");
    return;
  }
  save.profile = normalizeProfile({ ...save.profile, name, gender, birthDate });
  updateProfileIdentity();
  if (saveProgress()) showToast("Đã lưu hồ sơ nhân vật.");
}

function equipAchievementTitle(titleId) {
  if (titleId && !unlockedAchievementTitles().some((achievement) => achievement.id === titleId)) {
    showToast("Danh hiệu này chưa được mở khóa.", "warn");
    renderPanel("profile");
    return;
  }
  save.equippedTitle = titleId;
  updateProfileIdentity();
  saveProgress();
  if (currentPanel === "profile") renderPanel("profile");
  showToast(titleId ? `Đã trang bị danh hiệu “${achievements.find((achievement) => achievement.id === titleId).title}”.` : "Đã tháo danh hiệu.");
}

async function updateProfileAvatar(file) {
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    showToast("Ảnh đại diện cần là JPG, PNG hoặc WebP.", "warn");
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    showToast("Ảnh đại diện phải nhỏ hơn 5 MB.", "warn");
    return;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 256 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Không tạo được vùng xử lý ảnh.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const avatar = canvas.toDataURL("image/jpeg", 0.82);
    const profile = normalizeProfile({ ...save.profile, avatar });
    if (!profile.avatar) throw new Error("Ảnh sau khi nén không hợp lệ.");
    save.profile = profile;
    updateProfileIdentity();
    if (saveProgress()) showToast("Đã cập nhật ảnh đại diện.");
  } catch (error) {
    console.error("Không thể cập nhật ảnh đại diện.", error);
    showToast("Không xử lý được ảnh này. Hãy thử chọn ảnh JPG, PNG hoặc WebP khác.", "warn");
  } finally {
    bitmap?.close();
  }
}

function handlePanelAction(event) {
  const button = event.target.closest("[data-item-action], [data-action]");
  if (!button) return;
  const itemAction = button.dataset.itemAction;
  if (itemAction === "buy") buyItem(button.dataset.itemId);
  else if (itemAction === "equip") equipItem(button.dataset.itemId);
  else if (itemAction === "hire") hireEmployee();
  else if (button.dataset.action === "equip-achievement-title") equipAchievementTitle(button.dataset.titleId);
  else if (button.dataset.action === "clear-achievement-title") equipAchievementTitle("");
  else if (button.dataset.action === "toggle-profile-edit") {
    profileEditExpanded = !profileEditExpanded;
    renderPanel("profile");
    $("#panel-content [data-action='toggle-profile-edit']").focus();
  } else if (button.dataset.action === "call-students") startStudentDeparture();
  else if (button.dataset.action === "toggle-music") toggleBackgroundMusic();
  else if (button.dataset.action === "toggle-game-sound") toggleGameSound();
  else if (button.dataset.action === "rebind-key" && KEY_BINDING_ACTIONS.some(({ id }) => id === button.dataset.keyAction)) {
    pendingKeyBinding = button.dataset.keyAction;
    renderSettings();
  } else if (button.dataset.action === "reset-keybindings") resetKeyBindings();
  else if (button.dataset.action === "reset-progress") renderSettings(true);
  else if (button.dataset.action === "confirm-reset-progress") resetProgress();
  else if (button.dataset.action === "cancel-reset-progress") renderSettings();
  else if (button.dataset.action === "open-guide") openPanel("guide");
  else if (button.dataset.action === "open-reset-confirmation") {
    openPanel("settings");
    renderSettings(true);
  }
  else if (button.dataset.action === "save-profile") saveProfileSettings();
}

/* Vị trí soát vé trước cổng cho nhân viên bảo vệ */
const employeeGatePositions = [
  { x: WORLD.entryLaneX + 2.0, z: WORLD.entryStopZ + 1.5 },
  { x: WORLD.entryLaneX - 2.0, z: WORLD.entryStopZ + 1.5 },
  { x: WORLD.entryLaneX + 3.5, z: WORLD.entryStopZ + 3.0 },
  { x: WORLD.entryLaneX - 3.5, z: WORLD.entryStopZ + 3.0 },
  { x: WORLD.entryLaneX + 1.5, z: WORLD.entryStopZ + 4.5 },
  { x: WORLD.entryLaneX - 1.5, z: WORLD.entryStopZ + 4.5 },
  { x: WORLD.entryLaneX + 3.0, z: WORLD.entryStopZ + 6.0 },
  { x: WORLD.entryLaneX - 3.0, z: WORLD.entryStopZ + 6.0 },
];

function placeEmployees() {
  while (employees.length < save.employees) {
    const index = employees.length;
    /* Xuất phát từ bốt bảo vệ */
    const spawnPos = { x: GUARD_OFFICE_POSITION.x - 0.7, z: GUARD_OFFICE_POSITION.z };
    const employee = createActor({
      name: index === 0 ? "Bảo vệ hỗ trợ" : `Nhân viên ${index + 1}`,
      modelKey: "guard",
      isGuard: true,
      position: spawnPos,
      status: "staff",
    });
    employee.bike.visible = false;
    employees.push(employee);
    /* Di chuyển tới trước cổng để soát vé */
    const gatePos = employeeGatePositions[index % employeeGatePositions.length];
    setRoute(employee, [gatePos], "toGate");
  }
}

function createPlayer() {
  player = new THREE.Group();
  player.position.copy(playerStart);
  scene.add(player);
  playerVisual = createCharacterVisual("guard", true);
  player.add(playerVisual.root);
  playerGear = playerVisual.gear;
  playerVisual.root.rotation.y = Math.PI;
  seatedVisual = createSeatedGuardVisual();
  configureSeatedGear();
  seatedVisual.visible = false;
  scene.add(seatedVisual);
}

function createSeatedGuardVisual() {
  if (characterTemplates.guard) {
    const modelHasCap = Boolean(characterTemplates.guard.scene.getObjectByName("SecurityGuardCap"));
    const visual = createCharacterVisual("guard", true, {
      hatYOffset: -0.43,
      bodyYOffset: -0.08,
      showUniformOverlay: false,
      showHat: !modelHasCap,
    });
    const sitAction = visual.actions.sit;
    if (sitAction) {
      visual.activeAction?.stop();
      sitAction.setLoop(THREE.LoopOnce, 1);
      sitAction.clampWhenFinished = true;
      sitAction.reset();
      sitAction.play();
      sitAction.paused = true;
      visual.activeAction = sitAction;
      visual.root.userData.animationVisual = visual;
      visual.root.userData.startSeatedAnimation = () => {
        sitAction.reset();
        sitAction.setLoop(THREE.LoopOnce, 1);
        sitAction.clampWhenFinished = true;
        sitAction.play();
      };
      visual.root.userData.seatedGear = visual.gear;
      visual.root.userData.gearOptions = {
        hatYOffset: visual.gearHatYOffset,
        bodyYOffset: visual.gearBodyYOffset,
        showUniformOverlay: visual.gearShowUniformOverlay,
        showHat: visual.gearShowHat,
        positionY: 0,
        rotationY: Math.PI,
      };
      visual.root.userData.facesPositiveZ = true;
      visual.root.userData.usesSharedModel = true;
      return visual.root;
    }

    const model = visual.model;
    const hips = model.getObjectByName("Hips");
    const spine = model.getObjectByName("Spine");
    const leftUpLeg = model.getObjectByName("LeftUpLeg");
    const rightUpLeg = model.getObjectByName("RightUpLeg");
    const leftLeg = model.getObjectByName("LeftLeg");
    const rightLeg = model.getObjectByName("RightLeg");
    const leftUpperArm = model.getObjectByName("LeftUpperArm");
    const rightUpperArm = model.getObjectByName("RightUpperArm");
    const leftForeArm = model.getObjectByName("LeftForeArm");
    const rightForeArm = model.getObjectByName("RightForeArm");
    if ([hips, spine, leftUpLeg, rightUpLeg, leftLeg, rightLeg, leftUpperArm, rightUpperArm, leftForeArm, rightForeArm].every(Boolean)) {
      hips.position.y -= 0.28 / Math.max(model.scale.y, 0.01);
      spine.rotation.x = 0.06;
      leftUpLeg.rotation.x = -Math.PI / 2;
      rightUpLeg.rotation.x = -Math.PI / 2;
      leftLeg.rotation.x = Math.PI / 2;
      rightLeg.rotation.x = Math.PI / 2;
      leftUpperArm.rotation.set(-0.42, 0, -0.24);
      rightUpperArm.rotation.set(-0.42, 0, 0.24);
      leftForeArm.rotation.x = 0.72;
      rightForeArm.rotation.x = 0.72;
      visual.root.userData.seatedGear = visual.gear;
      visual.root.userData.gearOptions = {
        hatYOffset: visual.gearHatYOffset,
        bodyYOffset: visual.gearBodyYOffset,
        showUniformOverlay: visual.gearShowUniformOverlay,
        showHat: visual.gearShowHat,
        positionY: 0,
        rotationY: Math.PI,
      };
      visual.root.userData.facesPositiveZ = true;
      visual.root.userData.usesSharedModel = true;
      return visual.root;
    }
    console.warn("Model bảo vệ thiếu các khớp cần thiết cho tư thế ngồi; dùng model ngồi dự phòng.");
  }
  return createFallbackSeatedGuardVisual();
}

function configureSeatedGear() {
  const options = seatedVisual.userData.gearOptions || {
    hatYOffset: 0,
    bodyYOffset: 0,
    positionY: -0.14,
    rotationY: 0,
  };
  seatedGear = seatedVisual.userData.seatedGear
    || createGear(seatedVisual, save.equipped, true, options.hatYOffset, options.bodyYOffset, options.showUniformOverlay, options.showHat);
  seatedGear.position.y = options.positionY;
  seatedGear.rotation.y = options.rotationY;
  seatedVisual.userData.seatedGear = seatedGear;
}

function rebuildSeatedGuardVisual() {
  if (seatedVisual) {
    scene.remove(seatedVisual);
    if (seatedGear) {
      disposeCharacterGear(seatedGear);
    }
    if (!seatedVisual.userData.usesSharedModel) disposeObjectResources(seatedVisual);
  }
  seatedVisual = createSeatedGuardVisual();
  configureSeatedGear();
  seatedVisual.visible = false;
  scene.add(seatedVisual);
}

function createFallbackSeatedGuardVisual() {
  const group = new THREE.Group();
  group.userData.gearOptions = { hatYOffset: 0, bodyYOffset: 0, positionY: -0.14, rotationY: 0 };
  const uniform = makeMaterial(0x263b3b, 0.8);
  const pants = makeMaterial(0x343c37, 0.86);
  const skin = makeMaterial(0xc28d6b, 0.86);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.46, 4, 8), uniform);
  torso.position.set(0, 1.03, 0.02);
  torso.castShadow = true;
  group.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), skin);
  head.position.set(0, 1.55, -0.02);
  head.castShadow = true;
  group.add(head);
  for (const side of [-1, 1]) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.28, 4, 8), pants);
    thigh.position.set(side * 0.12, 0.53, -0.25);
    thigh.rotation.x = -Math.PI / 2;
    thigh.castShadow = true;
    group.add(thigh);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.28, 4, 8), pants);
    shin.position.set(side * 0.12, 0.28, -0.48);
    shin.castShadow = true;
    group.add(shin);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.24, 4, 8), uniform);
    arm.position.set(side * 0.28, 0.93, -0.13);
    arm.rotation.x = -0.28;
    arm.rotation.z = side * 0.16;
    arm.castShadow = true;
    group.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), skin);
    hand.position.set(side * 0.28, 0.77, -0.25);
    group.add(hand);
  }
  return group;
}

function setupRenderer() {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.id = "game-canvas";
  renderer.domElement.tabIndex = 0;
  sceneRoot.appendChild(renderer.domElement);

  camera = new THREE.PerspectiveCamera(69, window.innerWidth / window.innerHeight, 0.1, 220);
  camera.rotation.order = "YXZ";
  camera.position.set(playerStart.x, 1.65, playerStart.z);
}

function cameraUpdate() {
  if (!player) return;
  if (playerVisual) playerVisual.root.rotation.y = Math.PI - yaw;
  if (thirdPersonView) {
    const distance = sitting ? 3.2 : 3.8;
    cameraTargetPosition.set(
      player.position.x,
      player.position.y + (sitting ? 1.15 : 1.4),
      player.position.z,
    );
    cameraBoom.set(-Math.sin(yaw) * distance, sitting ? 1 : 1.05, Math.cos(yaw) * distance);
    const sampleCount = Math.ceil(cameraBoom.length() / 0.25);
    let safeFraction = 1;
    for (let index = 1; index <= sampleCount; index += 1) {
      const fraction = index / sampleCount;
      cameraSamplePosition.copy(cameraTargetPosition).addScaledVector(cameraBoom, fraction);
      if (isCameraObstructed(cameraSamplePosition)) {
        safeFraction = Math.max(0, (index - 1) / sampleCount);
        break;
      }
    }
    camera.position.copy(cameraTargetPosition).addScaledVector(cameraBoom, safeFraction);
    camera.rotation.set(pitch - 0.16, -yaw, 0);
    playerVisual.root.visible = !sitting;
    seatedVisual.visible = sitting;
  } else {
    camera.position.set(player.position.x, player.position.y + (sitting ? 1.13 : 1.63), player.position.z);
    camera.rotation.set(pitch, -yaw, 0);
    playerVisual.root.visible = false;
    seatedVisual.visible = false;
  }
}

function toggleCameraView() {
  thirdPersonView = !thirdPersonView;
  cameraUpdate();
  showToast(`Đã chuyển sang góc nhìn thứ ${thirdPersonView ? "ba" : "nhất"}.`);
}

function updateOfficeDoor(delta) {
  if (!officeDoor || !player || !running) return;
  const localX = player.position.x - GUARD_OFFICE_POSITION.x;
  const localZ = player.position.z - GUARD_OFFICE_POSITION.z;
  const nearDoor = Math.abs(localX) < 1.65
    && Math.abs(localZ - GUARD_OFFICE_DEPTH / 2) < 1.8;
  const targetAngle = nearDoor ? -Math.PI / 2 : 0;
  officeDoorAngle += THREE.MathUtils.clamp(targetAngle - officeDoorAngle, -3.8 * delta, 3.8 * delta);
  officeDoor.rotation.y = officeDoorAngle;
}

function resize() {
  if (!renderer || !camera) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.3 : 1.75));
}

function updatePlayer(delta) {
  if (!running || currentPanel || mapExpanded || sitting || !player) return;
  const supportHeight = getPlayerSupportHeight(
    player.position.x,
    player.position.z,
    player.position.y + MAX_STEP_UP_HEIGHT,
  );
  const grounded = jumpVelocity === 0 && player.position.y <= supportHeight + 0.03;
  if (jumpVelocity !== 0 || player.position.y > supportHeight + 0.02) {
    player.position.y = Math.max(supportHeight, player.position.y + jumpVelocity * delta);
    jumpVelocity -= 18 * delta;
    if (player.position.y <= supportHeight) {
      player.position.y = supportHeight;
      jumpVelocity = 0;
    }
  } else if (supportHeight > player.position.y) {
    player.position.y = supportHeight;
  }
  const forward = keyBindings.forward.some((code) => pressedKeys.has(code)) || touchKeys.has("forward");
  const back = keyBindings.back.some((code) => pressedKeys.has(code)) || touchKeys.has("back");
  const left = keyBindings.left.some((code) => pressedKeys.has(code)) || touchKeys.has("left");
  const right = keyBindings.right.some((code) => pressedKeys.has(code)) || touchKeys.has("right");
  const forwardAxis = Number(forward) - Number(back);
  const sideAxis = Number(right) - Number(left);
  desiredDirection.set(
    Math.sin(yaw) * forwardAxis + Math.cos(yaw) * sideAxis,
    0,
    -Math.cos(yaw) * forwardAxis + Math.sin(yaw) * sideAxis,
  );
  if (desiredDirection.lengthSq() > 0) {
    desiredDirection.normalize();
    const runningFast = keyBindings.sprint.some((code) => pressedKeys.has(code));
    const distance = (runningFast ? 7.1 : 4.25) * delta;
    const stepX = desiredDirection.x * distance;
    const stepZ = desiredDirection.z * distance;
    const nextX = THREE.MathUtils.clamp(player.position.x + stepX, MAP_BOUNDS.minX + 2, MAP_BOUNDS.maxX - 2);
    const nextZ = THREE.MathUtils.clamp(player.position.z + stepZ, MAP_BOUNDS.minZ, MAP_BOUNDS.maxZ - 2);
    const resolvedX = resolvePlayerAxis(
      player.position.x,
      nextX - player.position.x,
      player.position.z,
      true,
      player.position.y,
      grounded,
    );
    const resolvedZ = resolvePlayerAxis(
      player.position.z,
      nextZ - player.position.z,
      resolvedX.position,
      false,
      resolvedX.y,
      grounded,
    );
    player.position.set(resolvedX.position, resolvedZ.y, resolvedZ.position);
    playerVisual.setMotion(runningFast ? "run" : "walk");
    playerVisual.root.rotation.y = Math.PI - yaw;
  } else {
    playerVisual.setMotion("idle");
  }
}

function drawMinimap() {
  const context = mapContext;
  const width = canvasMap.width;
  const height = canvasMap.height;
  const padding = 12;
  const worldWidth = MAP_BOUNDS.maxX - MAP_BOUNDS.minX;
  const worldDepth = MAP_BOUNDS.maxZ - MAP_BOUNDS.minZ;
  const scale = Math.min((width - padding * 2) / worldWidth, (height - padding * 2) / worldDepth);
  const mapWidth = worldWidth * scale;
  const mapHeight = worldDepth * scale;
  const offsetX = (width - mapWidth) / 2;
  const offsetY = (height - mapHeight) / 2;
  context.clearRect(0, 0, width, height);
  context.fillStyle = "rgba(15,29,28,.94)";
  context.fillRect(0, 0, width, height);
  const toMap = (x, z) => ({
    x: offsetX + (x - MAP_BOUNDS.minX) * scale,
    y: offsetY + mapHeight - (z - MAP_BOUNDS.minZ) * scale,
  });
  const drawWorldRect = (x, z, rectWidth, rectDepth, color) => {
    const topLeft = toMap(x - rectWidth / 2, z + rectDepth / 2);
    context.fillStyle = color;
    context.fillRect(topLeft.x, topLeft.y, rectWidth * scale, rectDepth * scale);
  };

  drawWorldRect(0, (MAP_BOUNDS.minZ + MAP_BOUNDS.maxZ) / 2, MAP_BOUNDS.maxX - MAP_BOUNDS.minX, MAP_BOUNDS.maxZ - MAP_BOUNDS.minZ, "#455646");
  drawWorldRect(0, (CAMPUS_BOUNDS.minZ + CAMPUS_BOUNDS.maxZ) / 2, CAMPUS_BOUNDS.maxX - CAMPUS_BOUNDS.minX, CAMPUS_BOUNDS.maxZ - CAMPUS_BOUNDS.minZ, "#3e4745");
  drawWorldRect(83.5, 10, 58, 88, "#74856a");
  drawWorldRect(0, (CAMPUS_BOUNDS.minZ + CAMPUS_BOUNDS.maxZ) / 2, 25, CAMPUS_BOUNDS.maxZ - CAMPUS_BOUNDS.minZ, "#59615d");
  drawWorldRect(-31.2, 38, 14, 58, "#77796f");
  drawWorldRect(31.2, 38, 14, 58, "#77796f");
  drawWorldRect(0, 78.5, 50.8, 24, "#77796f");
  drawWorldRect(WORLD.parkingX, WORLD.parkingZ, WORLD.parkingWidth, WORLD.parkingDepth, "#827c65");
  const campusTop = toMap(CAMPUS_BOUNDS.minX, CAMPUS_BOUNDS.maxZ);
  context.strokeStyle = "rgba(216,207,172,.72)";
  context.lineWidth = 2;
  context.strokeRect(
    campusTop.x,
    campusTop.y,
    (CAMPUS_BOUNDS.maxX - CAMPUS_BOUNDS.minX) * scale,
    (CAMPUS_BOUNDS.maxZ - CAMPUS_BOUNDS.minZ) * scale,
  );
  context.strokeStyle = "rgba(210,198,160,.8)";
  context.lineWidth = Math.max(2, 4.8 * scale);
  context.lineCap = "round";
  context.beginPath();
  FUGITIVE_ESCAPE_ROUTE.forEach((point, index) => {
    const mapped = toMap(point.x, point.z);
    if (index === 0) context.moveTo(mapped.x, mapped.y);
    else context.lineTo(mapped.x, mapped.y);
  });
  context.stroke();
  context.fillStyle = "#d4dfc3";
  context.font = "600 8px 'DM Mono', monospace";
  const trailLabel = toMap(84, 19);
  context.fillText("ĐƯỜNG TUẦN TRA", trailLabel.x - 31, trailLabel.y);
  context.strokeStyle = "#d6c477";
  context.lineWidth = 1;
  for (const { x, z } of getParkingSlotPositions()) {
    const topLeft = toMap(x - 1.2, z + 1.5);
    context.strokeRect(topLeft.x, topLeft.y, 2.4 * scale, 3 * scale);
  }
  drawWorldRect(WORLD.entryLaneX, WORLD.entryGateZ, 3.6, 1.5, "#9aca74");
  drawWorldRect(WORLD.exitLaneX, WORLD.entryGateZ, 3.6, 1.5, "#d5a36d");
  context.fillStyle = "#c8d2c8";
  context.font = "600 10px 'DM Mono', monospace";
  const schoolLabel = toMap(0, 78.5);
  context.fillText("TÒA NHÀ", schoolLabel.x - 20, schoolLabel.y + 4);
  const parkingLabel = toMap(WORLD.parkingX, WORLD.parkingZ);
  context.fillText("NHÀ XE", parkingLabel.x - 18, parkingLabel.y + 4);
  context.fillStyle = "#c7ef75";
  context.font = "9px 'DM Mono', monospace";
  const entryLabel = toMap(WORLD.entryLaneX, WORLD.entryGateZ);
  context.fillText("VÀO", entryLabel.x - 11, entryLabel.y - 6);
  context.fillStyle = "#dda678";
  const exitLabel = toMap(WORLD.exitLaneX, WORLD.entryGateZ);
  context.fillText("RA", exitLabel.x - 5, exitLabel.y - 6);
  for (const student of students) {
    const point = toMap(student.root.position.x, student.root.position.z);
    context.fillStyle = student.state === "fleeing" ? "#fa5149" : student.state === "waitingExit" ? "#e5a56e" : "#f2cb72";
    context.beginPath();
    context.arc(point.x, point.y, 3, 0, Math.PI * 2);
    context.fill();
  }
  const playerPoint = toMap(player.position.x, player.position.z);
  context.fillStyle = "#c8ef75";
  context.beginPath();
  context.arc(playerPoint.x, playerPoint.y, 4.3, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(200,239,117,.75)";
  context.lineWidth = 1.5;
  const heading = toMap(player.position.x + Math.sin(yaw) * 2.5, player.position.z - Math.cos(yaw) * 2.5);
  context.beginPath();
  context.moveTo(playerPoint.x, playerPoint.y);
  context.lineTo(heading.x, heading.y);
  context.stroke();
}

function getWorldTimeFrame(minutes) {
  const minute = ((minutes % GAME_MINUTES_PER_DAY) + GAME_MINUTES_PER_DAY) % GAME_MINUTES_PER_DAY;
  let lowerIndex = 0;
  let upperIndex = WORLD_TIME_KEYFRAMES.length - 1;
  for (let index = 1; index < WORLD_TIME_KEYFRAMES.length; index += 1) {
    if (minute <= WORLD_TIME_KEYFRAMES[index].minute) {
      lowerIndex = index - 1;
      upperIndex = index;
      break;
    }
  }
  const lower = WORLD_TIME_KEYFRAMES[lowerIndex];
  const upper = WORLD_TIME_KEYFRAMES[upperIndex];
  const blend = (minute - lower.minute) / (upper.minute - lower.minute);
  const lerp = (a, b) => a + (b - a) * blend;
  const lowerColors = WORLD_TIME_COLOR_FRAMES[lowerIndex];
  const upperColors = WORLD_TIME_COLOR_FRAMES[upperIndex];
  worldLightingFrame.sky.lerpColors(lowerColors.sky, upperColors.sky, blend);
  worldLightingFrame.fog.lerpColors(lowerColors.fog, upperColors.fog, blend);
  worldLightingFrame.skyLight.lerpColors(lowerColors.skyLight, upperColors.skyLight, blend);
  worldLightingFrame.groundLight.lerpColors(lowerColors.groundLight, upperColors.groundLight, blend);
  worldLightingFrame.sunColor.lerpColors(lowerColors.sunColor, upperColors.sunColor, blend);
  worldLightingFrame.ambient = lerp(lower.ambient, upper.ambient);
  worldLightingFrame.sun = lerp(lower.sun, upper.sun);
  worldLightingFrame.moon = lerp(lower.moon, upper.moon);
  return worldLightingFrame;
}

function updateWorldLighting(minutes) {
  if (!scene || !hemisphereLight || !sunLight || !moonLight) return;
  const minute = ((minutes % GAME_MINUTES_PER_DAY) + GAME_MINUTES_PER_DAY) % GAME_MINUTES_PER_DAY;
  const lighting = getWorldTimeFrame(minute);
  scene.background.copy(lighting.sky);
  scene.fog.color.copy(lighting.fog);
  hemisphereLight.color.copy(lighting.skyLight);
  hemisphereLight.groundColor.copy(lighting.groundLight);
  hemisphereLight.intensity = lighting.ambient;
  sunLight.color.copy(lighting.sunColor);
  sunLight.intensity = lighting.sun;
  moonLight.intensity = lighting.moon;

  const angle = minute / GAME_MINUTES_PER_DAY * Math.PI * 2;
  const sunX = Math.cos(angle) * 112;
  const sunY = Math.sin(angle - Math.PI / 2) * 75 + 22;
  const sunZ = Math.sin(angle) * 36;
  sunOrb.position.set(sunX, sunY, sunZ);
  sunOrb.visible = lighting.sun > 0.08;
  sunLight.position.set(sunX, sunY, sunZ);
  moonOrb.position.set(-sunX, -sunY, -sunZ);
  moonOrb.visible = lighting.moon > 0.08;
  moonLight.position.copy(moonOrb.position);

  const nightStrength = Math.max(0, Math.min(1, 1 - lighting.sun / 2.4));
  starField.material.opacity = nightStrength * 0.8;
  starField.visible = nightStrength > 0.05;
  for (const light of nightLights) {
    light.intensity = light.userData.nightIntensity * nightStrength;
    light.visible = nightStrength > 0.08;
    light.userData.glow.visible = light.visible;
    light.userData.glow.material.opacity = nightStrength * 0.82;
    light.userData.groundGlow.visible = light.visible;
    light.userData.groundGlow.material.opacity = nightStrength * 0.34;
    if (light.userData.bulbMaterial) light.userData.bulbMaterial.emissiveIntensity = nightStrength * 2.4;
  }

}

function advanceGameTime(realDelta) {
  gameMinuteAccumulator += realDelta * GAME_MINUTES_PER_REAL_SECOND;
  const minuteSteps = Math.floor(gameMinuteAccumulator);
  if (minuteSteps < 1) return;
  gameMinuteAccumulator -= minuteSteps;

  const previousMinute = save.gameMinutes;
  let crossedDay = false;
  for (let step = 0; step < minuteSteps; step += 1) {
    save.gameMinutes = (save.gameMinutes + 1) % GAME_MINUTES_PER_DAY;
    if (save.gameMinutes === 0) {
      save.gameDay += 1;
      resetDailyMissions();
      crossedDay = true;
      const daysLived = $("#profile-days-lived");
      if (daysLived) daysLived.textContent = String(save.gameDay);
      if (currentPanel) renderPanel(currentPanel);
      showToast(`NGÀY ${save.gameDay} BẮT ĐẦU · NHIỆM VỤ ĐÃ ĐƯỢC LÀM MỚI.`);
    }
    if (isClassDismissalTime(save.gameMinutes)) {
      startStudentDeparture(true);
      if (save.gameMinutes === AFTERNOON_CLASS_END_MINUTE) redirectPendingEntriesAfterClass();
      spawnTimer = nextStudentSpawnDelay();
    }
    if (save.gameMinutes === AUTO_STUDENT_DEPARTURE_MINUTE) {
      startStudentDeparture(true, true);
    }
  }
  if (crossedDay || Math.floor(previousMinute / 5) !== Math.floor(save.gameMinutes / 5)) saveProgress();
}

function finishSleep() {
  for (const student of [...students]) finishActor(student);
  sleeping = false;
  sleepTimer = 0;
  gameMinuteAccumulator = 0;
  save.gameMinutes = MORNING_MINUTE;
  saveProgress();
  updateWorldLighting(save.gameMinutes);
  updateShiftClock();
  $("#sleep-transition-title").textContent = `06:00 · NGÀY ${save.gameDay}`;
  $("#sleep-transition-detail").textContent = "Ca trực mới bắt đầu. Chúc bạn một ngày bình an!";
  const overlay = $("#sleep-transition");
  overlay.classList.remove("is-visible");
  window.setTimeout(() => {
    overlay.hidden = true;
  }, 700);
  spawnTimer = nextStudentSpawnDelay();
  showToast(`Chào buổi sáng · Ngày ${save.gameDay}. Bạn đã hồi phục sau một đêm nghỉ ngơi.`);
}

function updateShiftClock() {
  const total = save.gameMinutes;
  const hour = String(Math.floor(total / 60)).padStart(2, "0");
  const minute = String(total % 60).padStart(2, "0");
  $("#shift-clock").textContent = `${hour}:${minute}`;
  const period = total < 5 * 60 ? "BAN ĐÊM"
    : total < MORNING_MINUTE ? "BÌNH MINH"
      : total < 11 * 60 ? "BUỔI SÁNG"
        : total < 15 * 60 ? "BUỔI TRƯA"
          : total < 18 * 60 ? "BUỔI CHIỀU"
            : total < 20 * 60 ? "HOÀNG HÔN" : "BAN ĐÊM";
  $("#briefing-time").textContent = `${period} · ${hour}:${minute}`;
  updateMissionResetCountdown();
}

function animate() {
  requestAnimationFrame(animate);
  const frameDelta = clock.getDelta();
  const delta = Math.min(frameDelta, 0.05);
  campusGateLed?.update(delta);
  if (running) {
    if (sleeping) {
      sleepTimer += delta;
      const duration = 2.8;
      const nightLength = (MORNING_MINUTE - save.gameMinutes + GAME_MINUTES_PER_DAY) % GAME_MINUTES_PER_DAY;
      const previewMinutes = (save.gameMinutes + nightLength * Math.min(sleepTimer / duration, 1)) % GAME_MINUTES_PER_DAY;
      updateWorldLighting(previewMinutes);
      if (sleepTimer >= duration) finishSleep();
    } else {
      shiftElapsed += delta;
      advanceGameTime(Math.min(frameDelta, 0.1));
      updateWorldLighting(save.gameMinutes + gameMinuteAccumulator);
      updatePlayer(delta);
      updateOfficeDoor(delta);
      updateActors(delta);
      updateParkingBikeTransfers(delta);
      updateFugitiveSystem(delta);
      updateEmployees(delta);
      if (isStudentEntryWindow(save.gameMinutes)) {
        spawnTimer -= delta;
        if (spawnTimer <= 0) {
          spawnStudent();
          spawnTimer = nextStudentSpawnDelay();
        }
      }
      updateShiftClock();
      updateInteractionUI();
    }
  }
  playerVisual?.update(delta);
  if (sitting) seatedVisual?.userData.animationVisual?.update(delta);
  cameraUpdate();
  mapTimer += delta;
  if (mapTimer > 0.18 && running) {
    drawMinimap();
    mapTimer = 0;
  }
  renderer.render(scene, camera);
}

function configureControls() {
  renderer.domElement.addEventListener("click", () => {
    if (running && !currentPanel && renderer.domElement.requestPointerLock && !pointerLocked) renderer.domElement.requestPointerLock();
  });
  document.addEventListener("pointerlockchange", () => {
    pointerLocked = document.pointerLockElement === renderer.domElement;
    $("#crosshair").classList.toggle("is-visible", running && !currentPanel);
  });
  document.addEventListener("mousemove", (event) => {
    if (!pointerLocked || currentPanel) return;
    yaw += event.movementX * 0.00225;
    pitch = THREE.MathUtils.clamp(pitch - event.movementY * 0.0019, -0.53, 0.5);
  });
  window.addEventListener("keydown", (event) => {
    if (capturedKeyCodes.has(event.code)) {
      event.preventDefault();
      return;
    }
    if (pendingKeyBinding) {
      event.preventDefault();
      event.stopPropagation();
      capturedKeyCodes.add(event.code);
      pressedKeys.delete(event.code);
      if (!event.repeat) captureKeyBinding(event);
      return;
    }
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
    if (!running) return;
    if (captureReportOpen) {
      if (event.code === "Escape" || event.code === "Enter" || event.code === "Space") {
        event.preventDefault();
        if (!event.repeat) closeFugitiveCaptureReport();
      }
      return;
    }
    pressedKeys.add(event.code);
    if (event.repeat) return;
    if (keyBindings.jump.includes(event.code)) {
      if (running && !currentPanel && !sitting && player && jumpVelocity === 0
        && Math.abs(player.position.y - getPlayerSupportHeight(player.position.x, player.position.z)) < 0.03) jumpVelocity = 6.4;
      return;
    }
    if (keyBindings.interact.includes(event.code)) interact();
    if (event.code === "KeyV") toggleCameraView();
    if (keyBindings.missions.includes(event.code)) openPanel("missions");
    if (keyBindings.map.includes(event.code)) setMapExpanded(!mapExpanded);
    if (keyBindings.shop.includes(event.code)) openPanel("shop");
    if (keyBindings.inventory.includes(event.code)) openPanel("inventory");
    if (event.code === "Escape") {
      if (currentPanel) closePanel();
      else if (mapExpanded) setMapExpanded(false);
    }
  });
  window.addEventListener("keyup", (event) => {
    pressedKeys.delete(event.code);
    capturedKeyCodes.delete(event.code);
  });
  window.addEventListener("blur", () => {
    pressedKeys.clear();
    capturedKeyCodes.clear();
  });
  window.addEventListener("resize", resize);
  $("#settings-button").addEventListener("click", () => openPanel("settings"));
  $("#hud-avatar").addEventListener("click", () => openPanel("profile"));
  titleStartButton.addEventListener("click", showProfileSetup);
  $("#profile-back-button").addEventListener("click", returnToTitle);
  $("#profile-setup").addEventListener("input", updateProfileSetupState);
  $("#profile-setup").addEventListener("change", updateProfileSetupState);
  $("#profile-setup").addEventListener("submit", startGame);
  $("#briefing-back-button").addEventListener("click", returnToProfile);
  beginShiftButton.addEventListener("click", beginShift);
  $("#capture-report-continue").addEventListener("click", closeFugitiveCaptureReport);
  $("#panel-backdrop").addEventListener("click", closePanel);
  $("#close-panel").addEventListener("click", closePanel);
  $("#panel-tabs").addEventListener("click", (event) => {
    const tab = event.target.closest("[data-panel-tab]");
    if (tab) renderPanel(tab.dataset.panelTab);
  });
  $("#panel-content").addEventListener("click", handlePanelAction);
  $("#panel-content").addEventListener("input", (event) => {
    const slider = event.target.closest("[data-music-volume]");
    const gameSoundSlider = event.target.closest("[data-game-sound-volume]");
    if (slider) updateMusicVolume(slider.value);
    if (gameSoundSlider) updateGameSoundVolume(gameSoundSlider.value);
  });
  $("#panel-content").addEventListener("change", (event) => {
    const slider = event.target.closest("[data-music-volume]");
    const gameSoundSlider = event.target.closest("[data-game-sound-volume]");
    const avatarInput = event.target.closest("[data-profile-avatar]");
    if (slider) updateMusicVolume(slider.value, true);
    if (gameSoundSlider) updateGameSoundVolume(gameSoundSlider.value, true);
    if (avatarInput) updateProfileAvatar(avatarInput.files?.[0]);
  });
  $("#open-missions").addEventListener("click", () => openPanel("missions"));
  $("#map-toggle").addEventListener("click", () => setMapExpanded(!mapExpanded));
  $("#map-backdrop").addEventListener("click", () => setMapExpanded(false));
  $("#target-action").addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    interact();
  });
  $("#touch-interact").addEventListener("pointerdown", (event) => { event.preventDefault(); interact(); });
  document.querySelectorAll("[data-panel]").forEach((button) => {
    button.addEventListener("click", () => openPanel(button.dataset.panel));
  });
  document.querySelectorAll("[data-move]").forEach((button) => {
    const key = button.dataset.move;
    button.addEventListener("pointerdown", (event) => { event.preventDefault(); touchKeys.add(key); });
    ["pointerup", "pointercancel", "pointerleave"].forEach((eventName) => button.addEventListener(eventName, () => touchKeys.delete(key)));
  });
  updateKeyHintLabels();
}

async function loadCharacterAssets() {
  const loader = new GLTFLoader();
  const assets = [
    ["world", "school", "./assets/models/Truong_Hoc_Chu_U_Bo_Tron_6_Tang.glb?v=complete"],
    ["office", "guardOffice", "./assets/models/Administration_Office.glb"],
    ["character", "guard", "./assets/models/DuyTan_SecurityGuard.glb?v=20261205"],
    ["character", "casualMale", "./assets/models/anime_character_male.glb"],
    ["character", "casualFemale", "./assets/models/anime_schoolgirl_rigged.glb"],
    ["bike", "vario", "./assets/models/vario.glb"],
    ["bike", "vespa", "./assets/models/vespa.glb"],
    ["bench", "stone", "./assets/models/Bench_Stone.glb"],
  ];
  const results = await Promise.all(assets.map(async ([type, key, url]) => {
    try {
      const gltf = await loader.loadAsync(url);
      return { type, key, gltf };
    } catch (error) {
      assetWarningCount += 1;
      console.error(`Không tải được model ${url}; sẽ dùng model dự phòng.`, error);
      return { type, key, gltf: null };
    }
  }));
  for (const { type, key, gltf } of results) {
    if (!gltf) continue;
    if (type === "world") {
      const hasClassroomDoor = gltf.scene.getObjectByName("Classroom_Door_Pivot")
        || gltf.scene.getObjectByName("Classroom_Door_Leaf_Group");
      if (!gltf.scene.getObjectByName("Main_6Story_Rounded_U_Building")
        || !gltf.scene.getObjectByName("Main_Entrance_Gate")
        || !hasClassroomDoor
        || !gltf.scene.getObjectByName("Classroom_Tile_Floor")) {
        assetWarningCount += 1;
        console.error("Model trường thiếu khối nhà, cổng chính hoặc phòng học; sẽ dùng cảnh trường dự phòng.");
        continue;
      }
      schoolTemplate = gltf.scene;
    } else if (type === "office") officeTemplate = gltf.scene;
    else if (type === "bike") bikeTemplates[key] = gltf.scene;
    else if (type === "bench") benchTemplate = gltf.scene;
    else characterTemplates[key] = gltf;
  }
  if (assetWarningCount) {
    loadingError.textContent = "Một số model chưa tải được; game sẽ dùng model 3D dự phòng.";
    loadingError.style.display = "block";
  }
}

async function initialize() {
  configureProfileSetup();
  try {
    await loadCharacterAssets();
    setupRenderer();
    buildCampus();
    buildPlayerColliders();
    if (classroomRoutes.some((classroom) => classroom.inward)) configureStudentClassroomNavigation();
    createPlayer();
    updateWorldLighting(save.gameMinutes);
    configureControls();
    updateHud();
    updateShiftClock();
    rebuildSeatedGuardVisual();
    placeEmployees();
    assetsReady = true;
    updateProfileSetupState();
    animate();
  } catch (error) {
    console.error("Không thể khởi tạo game 3D.", error);
    startButton.disabled = true;
    const detail = error instanceof Error ? ` ${error.message}` : "";
    loadingError.textContent = `Cảnh 3D gặp lỗi khởi tạo.${detail}`;
    loadingError.style.display = "block";
  }
}

initialize();
