import type { AppLocale } from "@/i18n/routing";

export type FaqItem = {
  category: string;
  question: string;
  answer: string;
};

type FaqContent = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  description: string;
  listTitle: string;
  items: FaqItem[];
};

const englishItems: FaqItem[] = [
  {
    category: "Emulator",
    question: "How do I play GBA games online with RetroPixel?",
    answer: "Open the emulator, choose a legally owned .gba file from your device, and RetroPixel runs it locally in a modern browser.",
  },
  {
    category: "Emulator",
    question: "Do I need to download a desktop emulator?",
    answer: "No. RetroPixel runs in the browser, so there is no separate desktop emulator to install.",
  },
  {
    category: "Emulator",
    question: "Does RetroPixel provide ROM downloads?",
    answer: "No. RetroPixel does not host or distribute ROM downloads. You need to provide your own legally owned local files.",
  },
  {
    category: "Emulator",
    question: "Is RetroPixel free to use?",
    answer: "Yes. The browser emulator experience is free to use for local files.",
  },
  {
    category: "Emulator",
    question: "Which file type should I upload?",
    answer: "RetroPixel is designed for Game Boy Advance .gba files.",
  },
  {
    category: "Save",
    question: "How do save states work?",
    answer: "Save states capture emulator progress into local browser storage so you can resume from a specific point later.",
  },
  {
    category: "Save",
    question: "Can I continue a save on mobile?",
    answer: "You can continue on the same mobile browser when its local storage remains available. Moving saves between devices requires exporting or backing up data when supported.",
  },
  {
    category: "Save",
    question: "Where are my saves stored?",
    answer: "Saves are stored locally in the current browser, typically through IndexedDB. RetroPixel does not upload your ROM or save data by default.",
  },
  {
    category: "Save",
    question: "Will clearing browser data delete my saves?",
    answer: "Yes. Clearing site data, private browsing data, or browser storage can remove local save states and SRAM.",
  },
  {
    category: "Save",
    question: "Can I use in-game saves and save states together?",
    answer: "Yes. In-game SRAM and browser save states serve different purposes and can be used together for more reliable progress.",
  },
  {
    category: "Performance",
    question: "Why is my GBA game lagging?",
    answer: "Lag can come from low device resources, battery saver modes, heavy browser tabs, or unsupported emulator features. Closing extra tabs often helps.",
  },
  {
    category: "Performance",
    question: "Which browsers work best?",
    answer: "Current versions of Chrome, Edge, Safari, and Firefox usually work best because they include modern JavaScript, WebAssembly, audio, and storage support.",
  },
  {
    category: "Performance",
    question: "Can I play in fullscreen?",
    answer: "Yes. RetroPixel includes fullscreen support where the browser and device allow it.",
  },
  {
    category: "Performance",
    question: "Does RetroPixel work on phones and tablets?",
    answer: "Yes. RetroPixel includes mobile touch controls and a responsive layout for smaller screens.",
  },
  {
    category: "Performance",
    question: "Why is audio muted or delayed?",
    answer: "Browsers often require a user interaction before starting audio. Device power settings and background tabs can also affect timing.",
  },
  {
    category: "Controls",
    question: "Can I use keyboard controls?",
    answer: "Yes. Desktop play supports keyboard controls for the GBA directional pad, A/B buttons, shoulder buttons, Start, and Select.",
  },
  {
    category: "Controls",
    question: "Can I remap controls?",
    answer: "RetroPixel includes keyboard control settings so you can adjust input to match your preferred layout.",
  },
  {
    category: "Controls",
    question: "Are touch controls available?",
    answer: "Yes. Mobile browsers show touch controls designed for handheld play.",
  },
  {
    category: "Legal",
    question: "Is RetroPixel legal?",
    answer: "RetroPixel is a browser emulator interface for user-provided local files. You are responsible for using ROMs and game data legally in your region.",
  },
  {
    category: "Legal",
    question: "Can I upload a ROM I found online?",
    answer: "Only use ROM files you have the legal right to use. RetroPixel does not provide legal advice or verify file ownership.",
  },
  {
    category: "Legal",
    question: "Does RetroPixel store my ROM files on a server?",
    answer: "No. ROM files are handled locally in your browser for play and local library features.",
  },
  {
    category: "Privacy",
    question: "Do I need an account?",
    answer: "No account is required for local emulator play.",
  },
  {
    category: "Privacy",
    question: "Does RetroPixel upload my save data?",
    answer: "No. Save data is kept in browser storage unless a future sync feature is explicitly enabled by the user.",
  },
  {
    category: "Troubleshooting",
    question: "What should I do if a game will not load?",
    answer: "Check that the file is a valid .gba file, refresh the page, try another modern browser, and confirm that browser storage and JavaScript are enabled.",
  },
];

const zhItems: FaqItem[] = [
  {
    category: "模拟器",
    question: "如何使用 RetroPixel 在线游玩 GBA 游戏？",
    answer: "打开模拟器，从设备中选择你合法拥有的 .gba 文件，RetroPixel 会在现代浏览器中本地运行该游戏。",
  },
  {
    category: "模拟器",
    question: "需要下载桌面模拟器吗？",
    answer: "不需要。RetroPixel 直接在浏览器中运行，无需额外安装桌面模拟器。",
  },
  {
    category: "模拟器",
    question: "RetroPixel 提供 ROM 下载吗？",
    answer: "不提供。RetroPixel 不托管也不分发 ROM 下载，你需要使用自己合法拥有的本地文件。",
  },
  {
    category: "模拟器",
    question: "RetroPixel 可以免费使用吗？",
    answer: "可以。面向本地文件的浏览器模拟器体验可免费使用。",
  },
  {
    category: "模拟器",
    question: "应该上传什么文件类型？",
    answer: "RetroPixel 面向 Game Boy Advance 的 .gba 文件设计。",
  },
  {
    category: "存档",
    question: "即时存档是如何工作的？",
    answer: "即时存档会把模拟器进度保存到本地浏览器存储中，方便你之后从指定位置继续。",
  },
  {
    category: "存档",
    question: "可以在移动端继续存档吗？",
    answer: "如果同一个移动浏览器的本地存储仍然可用，就可以继续游玩。跨设备迁移通常需要在支持时导出或备份数据。",
  },
  {
    category: "存档",
    question: "我的存档保存在哪里？",
    answer: "存档会保存在当前浏览器本地，通常使用 IndexedDB。RetroPixel 默认不会上传你的 ROM 或存档数据。",
  },
  {
    category: "存档",
    question: "清除浏览器数据会删除存档吗？",
    answer: "会。清除站点数据、隐私浏览数据或浏览器存储，可能会移除本地即时存档和 SRAM。",
  },
  {
    category: "存档",
    question: "可以同时使用游戏内存档和即时存档吗？",
    answer: "可以。游戏内 SRAM 和浏览器即时存档用途不同，可以一起使用，让进度更可靠。",
  },
  {
    category: "性能",
    question: "为什么 GBA 游戏会卡顿？",
    answer: "卡顿可能来自设备性能不足、省电模式、过多浏览器标签页或模拟器功能兼容问题。关闭多余标签页通常会有帮助。",
  },
  {
    category: "性能",
    question: "哪些浏览器效果最好？",
    answer: "最新版 Chrome、Edge、Safari 和 Firefox 通常表现最好，因为它们支持现代 JavaScript、WebAssembly、音频和存储能力。",
  },
  {
    category: "性能",
    question: "可以全屏游玩吗？",
    answer: "可以。只要浏览器和设备允许，RetroPixel 就提供全屏支持。",
  },
  {
    category: "性能",
    question: "RetroPixel 支持手机和平板吗？",
    answer: "支持。RetroPixel 提供移动端触控按键，并适配小屏幕布局。",
  },
  {
    category: "性能",
    question: "为什么音频静音或有延迟？",
    answer: "浏览器通常需要用户交互后才会启动音频。设备电源设置和后台标签页也可能影响音频时序。",
  },
  {
    category: "控制",
    question: "可以使用键盘控制吗？",
    answer: "可以。桌面端支持键盘控制 GBA 方向键、A/B 键、肩键、Start 和 Select。",
  },
  {
    category: "控制",
    question: "可以重新映射按键吗？",
    answer: "RetroPixel 提供键盘控制设置，你可以根据自己的习惯调整输入布局。",
  },
  {
    category: "控制",
    question: "有触控按键吗？",
    answer: "有。移动浏览器会显示适合手持游玩的触控按键。",
  },
  {
    category: "法律",
    question: "RetroPixel 合法吗？",
    answer: "RetroPixel 是面向用户自备本地文件的浏览器模拟器界面。你需要自行确保 ROM 和游戏数据的使用符合所在地区法律。",
  },
  {
    category: "法律",
    question: "可以上传网上找到的 ROM 吗？",
    answer: "请只使用你有合法使用权的 ROM 文件。RetroPixel 不提供法律建议，也不会验证文件所有权。",
  },
  {
    category: "法律",
    question: "RetroPixel 会把我的 ROM 存到服务器吗？",
    answer: "不会。ROM 文件会在你的浏览器本地处理，用于游玩和本地游戏库功能。",
  },
  {
    category: "隐私",
    question: "需要账号吗？",
    answer: "不需要账号即可使用本地模拟器游玩。",
  },
  {
    category: "隐私",
    question: "RetroPixel 会上传我的存档数据吗？",
    answer: "不会。除非未来用户明确启用同步功能，否则存档数据会保留在浏览器存储中。",
  },
  {
    category: "排障",
    question: "游戏无法载入时该怎么办？",
    answer: "请确认文件是有效的 .gba 文件，刷新页面，尝试其他现代浏览器，并确认浏览器存储和 JavaScript 已启用。",
  },
];

const jaItems: FaqItem[] = [
  {
    category: "エミュレーター",
    question: "RetroPixel で GBA ゲームをオンラインプレイするには？",
    answer: "エミュレーターを開き、端末上の合法的に所有している .gba ファイルを選択すると、RetroPixel が最新ブラウザー内でローカル実行します。",
  },
  {
    category: "エミュレーター",
    question: "デスクトップエミュレーターをダウンロードする必要はありますか？",
    answer: "いいえ。RetroPixel はブラウザーで動作するため、別のデスクトップエミュレーターをインストールする必要はありません。",
  },
  {
    category: "エミュレーター",
    question: "RetroPixel は ROM ダウンロードを提供していますか？",
    answer: "いいえ。RetroPixel は ROM のホストや配布を行いません。合法的に所有しているローカルファイルを用意してください。",
  },
  {
    category: "エミュレーター",
    question: "RetroPixel は無料で使えますか？",
    answer: "はい。ローカルファイル向けのブラウザーエミュレーター体験は無料で利用できます。",
  },
  {
    category: "エミュレーター",
    question: "どのファイル形式をアップロードすればよいですか？",
    answer: "RetroPixel は Game Boy Advance の .gba ファイル向けに設計されています。",
  },
  {
    category: "セーブ",
    question: "ステートセーブはどのように動作しますか？",
    answer: "ステートセーブはエミュレーターの進行状況をブラウザーのローカルストレージに保存し、後で特定の地点から再開できるようにします。",
  },
  {
    category: "セーブ",
    question: "モバイルでセーブを続きから使えますか？",
    answer: "同じモバイルブラウザーのローカルストレージが残っていれば続きから使えます。端末間の移動には、対応している場合にデータのエクスポートやバックアップが必要です。",
  },
  {
    category: "セーブ",
    question: "セーブデータはどこに保存されますか？",
    answer: "セーブデータは通常 IndexedDB を使って現在のブラウザー内にローカル保存されます。RetroPixel は既定で ROM やセーブデータをアップロードしません。",
  },
  {
    category: "セーブ",
    question: "ブラウザーデータを削除するとセーブも消えますか？",
    answer: "はい。サイトデータ、プライベートブラウズデータ、ブラウザーストレージを削除すると、ローカルのステートセーブや SRAM が失われる場合があります。",
  },
  {
    category: "セーブ",
    question: "ゲーム内セーブとステートセーブを併用できますか？",
    answer: "はい。ゲーム内 SRAM とブラウザーのステートセーブは役割が異なるため、併用すると進行状況をより確実に残せます。",
  },
  {
    category: "パフォーマンス",
    question: "GBA ゲームが重いのはなぜですか？",
    answer: "端末のリソース不足、省電力モード、多数のブラウザータブ、未対応のエミュレーター機能などが原因になることがあります。不要なタブを閉じると改善する場合があります。",
  },
  {
    category: "パフォーマンス",
    question: "どのブラウザーが最適ですか？",
    answer: "最新の Chrome、Edge、Safari、Firefox は、現代的な JavaScript、WebAssembly、音声、ストレージ機能を備えているため、通常は良好に動作します。",
  },
  {
    category: "パフォーマンス",
    question: "フルスクリーンでプレイできますか？",
    answer: "はい。ブラウザーと端末が許可している場合、RetroPixel はフルスクリーンに対応します。",
  },
  {
    category: "パフォーマンス",
    question: "スマートフォンやタブレットで動作しますか？",
    answer: "はい。RetroPixel はモバイル向けタッチ操作と小さな画面に対応したレイアウトを備えています。",
  },
  {
    category: "パフォーマンス",
    question: "音声がミュートされたり遅れたりするのはなぜですか？",
    answer: "ブラウザーでは音声開始前にユーザー操作が必要な場合があります。端末の電源設定やバックグラウンドタブもタイミングに影響します。",
  },
  {
    category: "操作",
    question: "キーボード操作は使えますか？",
    answer: "はい。デスクトップでは GBA の方向キー、A/B ボタン、ショルダーボタン、Start、Select をキーボードで操作できます。",
  },
  {
    category: "操作",
    question: "キー配置を変更できますか？",
    answer: "RetroPixel にはキーボード操作設定があり、好みに合わせて入力レイアウトを調整できます。",
  },
  {
    category: "操作",
    question: "タッチ操作はありますか？",
    answer: "はい。モバイルブラウザーでは携帯プレイ向けのタッチ操作が表示されます。",
  },
  {
    category: "法務",
    question: "RetroPixel は合法ですか？",
    answer: "RetroPixel はユーザーが用意したローカルファイル向けのブラウザーエミュレーター画面です。ROM やゲームデータの利用が地域の法律に沿っているかはユーザーの責任です。",
  },
  {
    category: "法務",
    question: "インターネットで見つけた ROM をアップロードできますか？",
    answer: "利用する権利を持つ ROM ファイルのみを使用してください。RetroPixel は法的助言を提供せず、ファイル所有権の確認も行いません。",
  },
  {
    category: "法務",
    question: "RetroPixel は ROM ファイルをサーバーに保存しますか？",
    answer: "いいえ。ROM ファイルはプレイとローカルライブラリ機能のためにブラウザー内でローカル処理されます。",
  },
  {
    category: "プライバシー",
    question: "アカウントは必要ですか？",
    answer: "ローカルエミュレーターのプレイにアカウントは必要ありません。",
  },
  {
    category: "プライバシー",
    question: "RetroPixel はセーブデータをアップロードしますか？",
    answer: "いいえ。将来的な同期機能をユーザーが明示的に有効にしない限り、セーブデータはブラウザーのストレージに保持されます。",
  },
  {
    category: "トラブルシューティング",
    question: "ゲームが読み込めない場合はどうすればよいですか？",
    answer: "有効な .gba ファイルか確認し、ページを更新し、別の最新ブラウザーを試し、ブラウザーストレージと JavaScript が有効か確認してください。",
  },
];

const koItems: FaqItem[] = [
  {
    category: "에뮬레이터",
    question: "RetroPixel에서 GBA 게임을 온라인으로 플레이하려면 어떻게 하나요?",
    answer: "에뮬레이터를 열고 기기에서 합법적으로 보유한 .gba 파일을 선택하면 RetroPixel이 최신 브라우저에서 로컬로 실행합니다.",
  },
  {
    category: "에뮬레이터",
    question: "데스크톱 에뮬레이터를 다운로드해야 하나요?",
    answer: "아니요. RetroPixel은 브라우저에서 실행되므로 별도의 데스크톱 에뮬레이터를 설치할 필요가 없습니다.",
  },
  {
    category: "에뮬레이터",
    question: "RetroPixel은 ROM 다운로드를 제공하나요?",
    answer: "아니요. RetroPixel은 ROM을 호스팅하거나 배포하지 않습니다. 합법적으로 보유한 로컬 파일을 직접 준비해야 합니다.",
  },
  {
    category: "에뮬레이터",
    question: "RetroPixel은 무료로 사용할 수 있나요?",
    answer: "네. 로컬 파일을 위한 브라우저 에뮬레이터 경험은 무료로 사용할 수 있습니다.",
  },
  {
    category: "에뮬레이터",
    question: "어떤 파일 형식을 업로드해야 하나요?",
    answer: "RetroPixel은 Game Boy Advance .gba 파일에 맞게 설계되어 있습니다.",
  },
  {
    category: "저장",
    question: "상태 저장은 어떻게 작동하나요?",
    answer: "상태 저장은 에뮬레이터 진행 상황을 브라우저 로컬 저장소에 저장해 나중에 특정 지점에서 다시 시작할 수 있게 합니다.",
  },
  {
    category: "저장",
    question: "모바일에서 저장을 이어서 사용할 수 있나요?",
    answer: "같은 모바일 브라우저의 로컬 저장소가 유지되어 있다면 이어서 사용할 수 있습니다. 기기 간 이동은 지원되는 경우 데이터 내보내기나 백업이 필요합니다.",
  },
  {
    category: "저장",
    question: "저장 데이터는 어디에 보관되나요?",
    answer: "저장 데이터는 일반적으로 IndexedDB를 통해 현재 브라우저에 로컬로 저장됩니다. RetroPixel은 기본적으로 ROM이나 저장 데이터를 업로드하지 않습니다.",
  },
  {
    category: "저장",
    question: "브라우저 데이터를 지우면 저장도 삭제되나요?",
    answer: "네. 사이트 데이터, 비공개 브라우징 데이터 또는 브라우저 저장소를 지우면 로컬 상태 저장과 SRAM이 삭제될 수 있습니다.",
  },
  {
    category: "저장",
    question: "게임 내 저장과 상태 저장을 함께 사용할 수 있나요?",
    answer: "네. 게임 내 SRAM과 브라우저 상태 저장은 역할이 다르므로 함께 사용하면 진행 상황을 더 안정적으로 유지할 수 있습니다.",
  },
  {
    category: "성능",
    question: "GBA 게임이 느려지는 이유는 무엇인가요?",
    answer: "기기 자원 부족, 배터리 절약 모드, 많은 브라우저 탭, 지원되지 않는 에뮬레이터 기능 등이 원인일 수 있습니다. 불필요한 탭을 닫으면 도움이 되는 경우가 많습니다.",
  },
  {
    category: "성능",
    question: "어떤 브라우저가 가장 잘 작동하나요?",
    answer: "최신 Chrome, Edge, Safari, Firefox는 최신 JavaScript, WebAssembly, 오디오, 저장소 기능을 제공하므로 보통 가장 잘 작동합니다.",
  },
  {
    category: "성능",
    question: "전체 화면으로 플레이할 수 있나요?",
    answer: "네. 브라우저와 기기가 허용하는 경우 RetroPixel은 전체 화면을 지원합니다.",
  },
  {
    category: "성능",
    question: "휴대폰과 태블릿에서도 작동하나요?",
    answer: "네. RetroPixel은 모바일 터치 컨트롤과 작은 화면에 맞는 반응형 레이아웃을 제공합니다.",
  },
  {
    category: "성능",
    question: "오디오가 음소거되거나 지연되는 이유는 무엇인가요?",
    answer: "브라우저는 오디오 시작 전에 사용자 조작을 요구하는 경우가 많습니다. 기기 전원 설정과 백그라운드 탭도 타이밍에 영향을 줄 수 있습니다.",
  },
  {
    category: "컨트롤",
    question: "키보드 컨트롤을 사용할 수 있나요?",
    answer: "네. 데스크톱 플레이는 GBA 방향 패드, A/B 버튼, 숄더 버튼, Start, Select의 키보드 조작을 지원합니다.",
  },
  {
    category: "컨트롤",
    question: "컨트롤을 다시 매핑할 수 있나요?",
    answer: "RetroPixel에는 키보드 컨트롤 설정이 있어 원하는 입력 배치로 조정할 수 있습니다.",
  },
  {
    category: "컨트롤",
    question: "터치 컨트롤이 제공되나요?",
    answer: "네. 모바일 브라우저에서는 휴대용 플레이에 맞춘 터치 컨트롤이 표시됩니다.",
  },
  {
    category: "법적 사항",
    question: "RetroPixel은 합법인가요?",
    answer: "RetroPixel은 사용자가 제공한 로컬 파일을 위한 브라우저 에뮬레이터 인터페이스입니다. ROM과 게임 데이터를 해당 지역 법률에 맞게 사용하는 책임은 사용자에게 있습니다.",
  },
  {
    category: "법적 사항",
    question: "인터넷에서 찾은 ROM을 업로드해도 되나요?",
    answer: "사용 권리가 있는 ROM 파일만 사용하세요. RetroPixel은 법률 자문을 제공하지 않으며 파일 소유권을 확인하지 않습니다.",
  },
  {
    category: "법적 사항",
    question: "RetroPixel은 내 ROM 파일을 서버에 저장하나요?",
    answer: "아니요. ROM 파일은 플레이와 로컬 라이브러리 기능을 위해 브라우저에서 로컬로 처리됩니다.",
  },
  {
    category: "개인정보",
    question: "계정이 필요한가요?",
    answer: "로컬 에뮬레이터 플레이에는 계정이 필요하지 않습니다.",
  },
  {
    category: "개인정보",
    question: "RetroPixel은 내 저장 데이터를 업로드하나요?",
    answer: "아니요. 향후 동기화 기능을 사용자가 명시적으로 켜지 않는 한 저장 데이터는 브라우저 저장소에 보관됩니다.",
  },
  {
    category: "문제 해결",
    question: "게임이 로드되지 않으면 어떻게 해야 하나요?",
    answer: "유효한 .gba 파일인지 확인하고, 페이지를 새로고침하고, 다른 최신 브라우저를 시도하며, 브라우저 저장소와 JavaScript가 활성화되어 있는지 확인하세요.",
  },
];

export const faqContent: Record<AppLocale, FaqContent> = {
  en: {
    metaTitle: "RetroPixel FAQ - GBA Emulator Help",
    metaDescription: "Answers about playing GBA games online with RetroPixel, local ROM files, save states, mobile controls, browser performance, and legal use.",
    eyebrow: "FAQ",
    title: "RetroPixel GBA emulator FAQ",
    description: "Practical answers for browser-based Game Boy Advance play, local save handling, mobile controls, and responsible ROM use.",
    listTitle: "Questions",
    items: englishItems,
  },
  zh: {
    metaTitle: "RetroPixel 常见问题 - GBA 模拟器帮助",
    metaDescription: "了解 RetroPixel 在线游玩 GBA、本地 ROM、即时存档、移动端控制、浏览器性能与合法使用的常见问题。",
    eyebrow: "FAQ",
    title: "RetroPixel GBA 模拟器常见问题",
    description: "这里整理了浏览器游玩 GBA、本地存档、移动端触控、性能排查和 ROM 合规使用的常见问题。",
    listTitle: "问题列表",
    items: zhItems,
  },
  ja: {
    metaTitle: "RetroPixel FAQ - GBA エミュレーター ヘルプ",
    metaDescription: "RetroPixel での GBA オンラインプレイ、ローカル ROM、ステートセーブ、モバイル操作、ブラウザー性能、法的な利用についての回答です。",
    eyebrow: "FAQ",
    title: "RetroPixel GBA エミュレーター FAQ",
    description: "ブラウザーでの Game Boy Advance プレイ、ローカルセーブ、モバイル操作、責任ある ROM 利用についての実用的な回答です。",
    listTitle: "質問一覧",
    items: jaItems,
  },
  ko: {
    metaTitle: "RetroPixel FAQ - GBA 에뮬레이터 도움말",
    metaDescription: "RetroPixel에서 GBA 게임을 온라인으로 플레이하는 방법, 로컬 ROM, 상태 저장, 모바일 컨트롤, 브라우저 성능, 합법적 사용에 대한 답변입니다.",
    eyebrow: "FAQ",
    title: "RetroPixel GBA 에뮬레이터 FAQ",
    description: "브라우저 기반 Game Boy Advance 플레이, 로컬 저장, 모바일 컨트롤, 책임 있는 ROM 사용에 대한 실용적인 답변입니다.",
    listTitle: "질문 목록",
    items: koItems,
  },
};
