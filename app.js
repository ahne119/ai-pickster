// ================= Supabase 설정 =================
const SUPABASE_URL = "https://gffpfxbogevyecydmdim.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_K5cV3hYlPLNGT4_wqJ4_IA_HZnmB5GO";
const ATTACHMENT_BUCKET = "pickster-attachments";

const MAX_FILES = 3;
const CHUNK_SIZE_BYTES = 35 * 1024 * 1024;     // 35MB 단위 자동 분할 (Supabase 50MB 제한 우회)
const MAX_FILE_SIZE_BYTES = 300 * 1024 * 1024; // 파일당 최대 300MB
const BLOCKED_EXTENSIONS = ["exe", "bat", "cmd", "sh", "msi", "js", "html", "htm", "svg", "php"];
// =================================================

const isConfigured =
  SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("여기에_");
const sb = isConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const SPAM_WORDS = ["사설", "충전", "보증업체", "카톡문의", "텔레문의", "토토사이트"];

function getInitialLang() {
  const urlLang = new URLSearchParams(window.location.search).get("lang");
  if (["ko", "en", "ja", "zh"].includes(urlLang)) return urlLang;
  const saved = localStorage.getItem("pickster_lang");
  if (["ko", "en", "ja", "zh"].includes(saved)) return saved;
  const lang = (navigator.language || "").toLowerCase().split("-")[0];
  return ["ko", "ja", "zh"].includes(lang) ? lang : "en";
}

let state = {
  lang: getInitialLang(),
  activeTab: "dashboard",
  analyses: [],
  schedules: [],
  bets: [],
  posts: [],
  sportFilter: "ALL",
  postCategory: "전체",
  user: null,
  profile: null,
  isSignUpMode: false,
  currentPostId: null,
  selectedFiles: [],
};

// ================= 다국어 사전 =================
const I18N = {
  ko: {
    pageTitle: "AI 스포츠 픽스터 | NBA·유럽축구 AI 경기 분석",
    hdrTitle: "AI 스포츠 픽스터",
    hdrSub: "NBA & 유럽축구 통계 분석 · 가상배팅",
    tabDashboard: "📊 AI 분석",
    tabSchedule: "📅 경기일정",
    tabLedger: "💵 가상배팅",
    tabBoard: "💬 게시판",
    langBtn: "🇺🇸 EN",
    loginJoin: "로그인 / 가입",
    logout: "로그아웃",
    adminBadge: "관리자",
    memberDefault: "회원",
    kpiHitrate: "전체 적중률",
    kpiProfit: "누적 순수익 (1만원 기준)",
    kpiRoi: "누적 수익률 (ROI)",
    kpiRoiSub: "배팅 대비 수익률",
    kpiTier3: "⭐⭐⭐ 주력 픽 성적",
    bestPicksTitle: "🏆 오늘의 AI 픽스터 BEST PICKS",
    noBestPicks: "현재 추천 기준에 부합하는 예정 경기가 없습니다.",
    analysesTitle: "🔍 경기별 상세 분석",
    filterAll: "전체",
    filterNba: "🏀 NBA",
    filterSoccer: "⚽ 유럽축구",
    noAnalyses: "표시할 분석 경기가 없습니다.",
    scheduleTitle: "📅 향후 통합 경기 일정 (KST)",
    noSchedule: "예정된 경기 일정이 없습니다.",
    ledgerTitle: "💵 가상 배팅 장부 (1경기 10,000원 기준)",
    optAll: "전체 상태",
    optPending: "대기중 (PENDING)",
    optWon: "적중 (WON)",
    optLost: "미적 (LOST)",
    thSport: "종목",
    thMatch: "경기",
    thPick: "AI 픽",
    thOdd: "배당 / EV",
    thResult: "결과",
    thProfit: "손익",
    thTime: "일시",
    noBets: "배팅 내역이 없습니다.",
    badgeWon: "✅ 적중",
    badgeLost: "❌ 미적",
    badgeRefund: "↩️ 취소",
    badgePending: "⏳ 대기",
    boardTitle: "💬 픽 공유 & 자유 게시판",
    boardSub: "부상자 소식, 라인업 정보, 경기 의견을 자유롭게 나눠보세요. (불법 홍보글 즉시 삭제)",
    writePost: "✏️ 글쓰기",
    catAll: "전체",
    catNotice: "📢 공지",
    catInquiry: "📩 문의/건의",
    catFree: "자유",
    catAnalysis: "분석공유",
    catWin: "적중인증",
    optNotice: "📢 공지사항 (관리자 전용)",
    noPosts: "등록된 게시글이 없습니다.",
    viewMore: "보기 ›",
    footer: "본 사이트의 분석은 통계 모델 기반 참고 자료이며, 가상 배팅 시뮬레이션 결과는 실제 수익을 보장하지 않습니다.",
    loginTitle: "로그인",
    signupTitle: "회원가입",
    loginBtn: "로그인",
    signupBtn: "가입하기",
    toSignup: "계정이 없으신가요? 회원가입",
    toLogin: "이미 계정이 있으신가요? 로그인",
    phNick: "닉네임 (회원가입 시)",
    phEmail: "이메일",
    phPw: "비밀번호 (6자 이상)",
    postModalTitle: "새 게시글 작성",
    secretLabel: "🔒 비밀글 (작성자와 관리자만 열람 가능)",
    secretBadge: "🔒 비밀글",
    secretTitleMask: "🔒 비밀글입니다.",
    secretDenied: "작성자와 관리자만 열람할 수 있는 비밀글입니다.",
    phPostTitle: "제목을 입력하세요",
    phPostContent: "내용을 입력하세요 (불법 사이트 홍보/도배 금지)",
    postSubmit: "등록하기",
    postUploading: "업로드 및 등록 중...",
    attachLabel: "📎 첨부파일 (최대 3개, 각 300MB 이하 · 자동분할)",
    attachBtn: "파일 선택",
    phExtUrl: "🔗 외부 대용량 링크 (구글드라이브 등, 선택)",
    detailAttachTitle: "📎 첨부파일",
    downloadLbl: "다운로드",
    downloadingLbl: "병합 다운로드 중",
    openLinkLbl: "링크 열기",
    fileLimitErr: "첨부파일은 최대 3개까지 등록할 수 있습니다.",
    fileSizeErr: "파일 크기가 300MB를 초과했습니다: ",
    fileTypeErr: "보안상 업로드할 수 없는 파일 형식입니다: ",
    invalidUrlErr: "외부 링크는 http:// 또는 https:// 로 시작해야 합니다.",
    adminOnlyErr: "공지사항은 관리자만 작성할 수 있습니다.",
    commentsTitle: "💬 댓글",
    phComment: "댓글을 입력하세요...",
    commentSubmit: "등록",
    noComments: "아직 댓글이 없습니다.",
    deletePost: "게시글 삭제",
    deleteComment: "삭제",
    homeLbl: "홈",
    awayLbl: "원정",
    drawLbl: "무",
    oddsLbl: "💰 배당:",
    confirmDelete: "정말 삭제하시겠습니까?",
  },
  en: {
    pageTitle: "AI Sports Pickster | NBA & European Soccer Analytics",
    hdrTitle: "AI Sports Pickster",
    hdrSub: "NBA & European Soccer Analytics · Virtual Tracker",
    tabDashboard: "📊 AI Picks",
    tabSchedule: "📅 Schedule",
    tabLedger: "💵 Tracker",
    tabBoard: "💬 Forum",
    langBtn: "🇰🇷 KR",
    loginJoin: "Sign In / Up",
    logout: "Sign Out",
    adminBadge: "Admin",
    memberDefault: "Member",
    kpiHitrate: "Overall Win Rate",
    kpiProfit: "Net Profit (1u = ₩10k)",
    kpiRoi: "Total ROI",
    kpiRoiSub: "Return on Investment",
    kpiTier3: "⭐⭐⭐ Top Picks Record",
    bestPicksTitle: "🏆 Today's AI BEST PICKS",
    noBestPicks: "No upcoming games currently meet the pick criteria.",
    analysesTitle: "🔍 Match Predictions & Breakdown",
    filterAll: "All",
    filterNba: "🏀 NBA",
    filterSoccer: "⚽ Soccer",
    noAnalyses: "No upcoming match analyses available.",
    scheduleTitle: "📅 Upcoming Schedule (KST)",
    noSchedule: "No upcoming matches scheduled.",
    ledgerTitle: "💵 Virtual Betting Ledger (1u = 10,000 KRW)",
    optAll: "All Status",
    optPending: "Pending",
    optWon: "Won",
    optLost: "Lost",
    thSport: "League",
    thMatch: "Matchup",
    thPick: "AI Pick",
    thOdd: "Odds / EV",
    thResult: "Result",
    thProfit: "Profit",
    thTime: "Kickoff",
    noBets: "No betting records found.",
    badgeWon: "✅ WON",
    badgeLost: "❌ LOST",
    badgeRefund: "↩️ REFUND",
    badgePending: "⏳ PENDING",
    boardTitle: "💬 Community & Pick Forum",
    boardSub: "Share injury news, lineups, and match thoughts. (Spam links will be removed)",
    writePost: "✏️ New Post",
    catAll: "All",
    catNotice: "📢 Notice",
    catInquiry: "📩 Q&A",
    catFree: "General",
    catAnalysis: "Analysis",
    catWin: "Wins",
    optNotice: "📢 Notice (Admin Only)",
    noPosts: "No posts yet.",
    viewMore: "Open ›",
    footer: "All predictions are statistical model outputs for informational purposes only. Virtual tracking does not guarantee future results.",
    loginTitle: "Sign In",
    signupTitle: "Create Account",
    loginBtn: "Sign In",
    signupBtn: "Sign Up",
    toSignup: "Don't have an account? Sign Up",
    toLogin: "Already have an account? Sign In",
    phNick: "Nickname (for Sign Up)",
    phEmail: "Email",
    phPw: "Password (6+ chars)",
    postModalTitle: "Create New Post",
    secretLabel: "🔒 Private post (visible only to author & admin)",
    secretBadge: "🔒 Private",
    secretTitleMask: "🔒 Private post.",
    secretDenied: "Only the author and administrators can view this private post.",
    phPostTitle: "Enter title",
    phPostContent: "Write your post (No spam or promotional links)",
    postSubmit: "Publish",
    postUploading: "Uploading & Publishing...",
    attachLabel: "📎 Attachments (Max 3 files, 300MB each · Auto-chunked)",
    attachBtn: "Choose Files",
    phExtUrl: "🔗 External large file link (Google Drive, etc., optional)",
    detailAttachTitle: "📎 Attachments",
    downloadLbl: "Download",
    downloadingLbl: "Merging chunks",
    openLinkLbl: "Open Link",
    fileLimitErr: "You can attach up to 3 files.",
    fileSizeErr: "File exceeds 300MB limit: ",
    fileTypeErr: "Unsupported file type: ",
    invalidUrlErr: "External URL must start with http:// or https://",
    adminOnlyErr: "Only administrators can publish notices.",
    commentsTitle: "💬 Comments",
    phComment: "Write a comment...",
    commentSubmit: "Post",
    noComments: "No comments yet.",
    deletePost: "Delete Post",
    deleteComment: "Delete",
    homeLbl: "Home",
    awayLbl: "Away",
    drawLbl: "Draw",
    oddsLbl: "💰 Avg Odds:",
    confirmDelete: "Are you sure you want to delete this?",
  },
};


Object.assign(I18N, {"ja": {"pageTitle": "AI スポーツ分析 | NBA・欧州サッカー", "hdrTitle": "AI スポーツ分析", "hdrSub": "NBA・欧州サッカー統計分析 · 仮想記録", "tabDashboard": "📊 AI分析", "tabSchedule": "📅 試合日程", "tabLedger": "💵 仮想記録", "tabBoard": "💬 掲示板", "langBtn": "日本語", "loginJoin": "ログイン / 登録", "logout": "ログアウト", "adminBadge": "管理者", "memberDefault": "会員", "kpiHitrate": "全体的中率", "kpiProfit": "純損益（1u = 10,000ウォン）", "kpiRoi": "累計ROI", "kpiRoiSub": "投資収益率", "kpiTier3": "⭐⭐⭐ 注目予測の成績", "bestPicksTitle": "🏆 本日のAI注目予測", "noBestPicks": "条件を満たす予定試合はありません。", "analysesTitle": "🔍 試合別詳細分析", "filterAll": "すべて", "filterNba": "🏀 NBA", "filterSoccer": "⚽ サッカー", "noAnalyses": "表示できる分析はありません。", "scheduleTitle": "📅 今後の試合日程（KST）", "noSchedule": "予定試合はありません。", "ledgerTitle": "💵 仮想記録（1u = 10,000ウォン）", "optAll": "全ステータス", "optPending": "未確定", "optWon": "的中", "optLost": "不的中", "thSport": "競技", "thMatch": "対戦", "thPick": "AI予測", "thOdd": "オッズ / EV", "thResult": "結果", "thProfit": "損益", "thTime": "開始時刻", "noBets": "記録はありません。", "badgeWon": "✅ 的中", "badgeLost": "❌ 不的中", "badgeRefund": "↩️ 取消", "badgePending": "⏳ 未確定", "boardTitle": "💬 コミュニティ掲示板", "boardSub": "負傷情報や試合について意見を共有できます。迷惑な宣伝は禁止です。", "writePost": "✏️ 投稿する", "catAll": "すべて", "catNotice": "📢 お知らせ", "catInquiry": "📩 質問・提案", "catFree": "一般", "catAnalysis": "分析共有", "catWin": "的中報告", "optNotice": "📢 お知らせ（管理者専用）", "noPosts": "投稿はありません。", "viewMore": "開く ›", "footer": "分析は参考情報です。仮想記録は将来の結果や利益を保証しません。", "loginTitle": "ログイン", "signupTitle": "会員登録", "loginBtn": "ログイン", "signupBtn": "登録する", "toSignup": "アカウントをお持ちでない方はこちら", "toLogin": "アカウントをお持ちの方はこちら", "phNick": "ニックネーム（登録時）", "phEmail": "メールアドレス", "phPw": "パスワード（6文字以上）", "postModalTitle": "新規投稿", "secretLabel": "🔒 非公開（投稿者と管理者のみ閲覧可能）", "secretBadge": "🔒 非公開", "secretTitleMask": "🔒 非公開の投稿です。", "secretDenied": "投稿者と管理者のみ閲覧できます。", "phPostTitle": "タイトルを入力", "phPostContent": "本文を入力（迷惑な宣伝は禁止）", "postSubmit": "投稿する", "postUploading": "アップロード・投稿中…", "attachLabel": "📎 添付ファイル（最大3個、各300MB・自動分割）", "attachBtn": "ファイルを選択", "phExtUrl": "🔗 外部ファイルリンク（任意）", "detailAttachTitle": "📎 添付ファイル", "downloadLbl": "ダウンロード", "downloadingLbl": "分割ファイルを結合中", "openLinkLbl": "リンクを開く", "fileLimitErr": "添付ファイルは最大3個です。", "fileSizeErr": "300MBを超えています：", "fileTypeErr": "対応していないファイル形式：", "invalidUrlErr": "外部URLは http:// または https:// で始めてください。", "adminOnlyErr": "お知らせは管理者のみ投稿できます。", "commentsTitle": "💬 コメント", "phComment": "コメントを入力…", "commentSubmit": "投稿", "noComments": "コメントはありません。", "deletePost": "投稿を削除", "deleteComment": "削除", "homeLbl": "ホーム", "awayLbl": "アウェイ", "drawLbl": "引き分け", "oddsLbl": "💰 平均オッズ：", "confirmDelete": "本当に削除しますか？"}, "zh": {"pageTitle": "AI 体育数据分析 | NBA・欧洲足球", "hdrTitle": "AI 体育数据分析", "hdrSub": "NBA 与欧洲足球统计分析 · 模拟记录", "tabDashboard": "📊 AI分析", "tabSchedule": "📅 赛事日程", "tabLedger": "💵 模拟记录", "tabBoard": "💬 社区", "langBtn": "简体中文", "loginJoin": "登录 / 注册", "logout": "退出登录", "adminBadge": "管理员", "memberDefault": "会员", "kpiHitrate": "总体命中率", "kpiProfit": "净收益（1u = 10,000韩元）", "kpiRoi": "累计ROI", "kpiRoiSub": "投资回报率", "kpiTier3": "⭐⭐⭐ 重点预测战绩", "bestPicksTitle": "🏆 今日AI重点预测", "noBestPicks": "暂无符合条件的未开始赛事。", "analysesTitle": "🔍 赛事详细分析", "filterAll": "全部", "filterNba": "🏀 NBA", "filterSoccer": "⚽ 足球", "noAnalyses": "暂无可显示的赛事分析。", "scheduleTitle": "📅 即将开始的赛事（KST）", "noSchedule": "暂无赛事安排。", "ledgerTitle": "💵 模拟记录（1u = 10,000韩元）", "optAll": "全部状态", "optPending": "待结算", "optWon": "命中", "optLost": "未命中", "thSport": "赛事类别", "thMatch": "对阵", "thPick": "AI预测", "thOdd": "赔率 / EV", "thResult": "结果", "thProfit": "盈亏", "thTime": "开赛时间", "noBets": "暂无记录。", "badgeWon": "✅ 命中", "badgeLost": "❌ 未命中", "badgeRefund": "↩️ 取消", "badgePending": "⏳ 待结算", "boardTitle": "💬 社区论坛", "boardSub": "分享伤病、阵容及赛事观点。禁止垃圾广告。", "writePost": "✏️ 发布帖子", "catAll": "全部", "catNotice": "📢 公告", "catInquiry": "📩 问题与建议", "catFree": "综合", "catAnalysis": "分析分享", "catWin": "命中记录", "optNotice": "📢 公告（仅管理员）", "noPosts": "暂无帖子。", "viewMore": "查看 ›", "footer": "分析仅供参考，模拟记录不保证未来结果或收益。", "loginTitle": "登录", "signupTitle": "注册账号", "loginBtn": "登录", "signupBtn": "注册", "toSignup": "没有账号？立即注册", "toLogin": "已有账号？立即登录", "phNick": "昵称（注册时）", "phEmail": "电子邮箱", "phPw": "密码（至少6个字符）", "postModalTitle": "发布新帖子", "secretLabel": "🔒 私密帖子（仅作者与管理员可见）", "secretBadge": "🔒 私密", "secretTitleMask": "🔒 私密帖子。", "secretDenied": "仅作者和管理员可以查看。", "phPostTitle": "请输入标题", "phPostContent": "请输入正文（禁止垃圾广告）", "postSubmit": "发布", "postUploading": "正在上传并发布…", "attachLabel": "📎 附件（最多3个，每个300MB，自动分片）", "attachBtn": "选择文件", "phExtUrl": "🔗 外部大文件链接（可选）", "detailAttachTitle": "📎 附件", "downloadLbl": "下载", "downloadingLbl": "正在合并分片", "openLinkLbl": "打开链接", "fileLimitErr": "最多可添加3个附件。", "fileSizeErr": "文件超过300MB：", "fileTypeErr": "不支持的文件类型：", "invalidUrlErr": "外部链接必须以 http:// 或 https:// 开头。", "adminOnlyErr": "仅管理员可以发布公告。", "commentsTitle": "💬 评论", "phComment": "请输入评论…", "commentSubmit": "发布", "noComments": "暂无评论。", "deletePost": "删除帖子", "deleteComment": "删除", "homeLbl": "主场", "awayLbl": "客场", "drawLbl": "平局", "oddsLbl": "💰 平均赔率：", "confirmDelete": "确定删除吗？"}});
Object.assign(I18N.ko, {"introTitle": "NBA·유럽축구 AI 스포츠 통계 분석", "introBody": "경기 일정, 팀 데이터 및 통계 분석을 제공합니다. 분석은 참고 정보이며 결과나 수익을 보장하지 않습니다.", "introVirtual": "가상 기록은 실제 금전 거래가 아닌 시뮬레이션입니다.", "errCredentials": "이메일과 비밀번호를 입력하세요.", "errNickname": "닉네임을 입력하세요.", "welcome": "가입 완료!", "checkEmail": "메일함을 확인해 주세요.", "errPost": "제목과 내용을 입력하세요.", "errSpam": "부적절한 키워드가 포함되어 있습니다."});
Object.assign(I18N.en, {"introTitle": "NBA & European football analytics", "introBody": "Explore schedules, team data and statistical analysis. Results and profits are not guaranteed.", "introVirtual": "Virtual tracking is a simulation, not real monetary transactions.", "errCredentials": "Please enter email and password.", "errNickname": "Please enter a nickname.", "welcome": "Welcome!", "checkEmail": "Check your email to confirm.", "errPost": "Enter title and content.", "errSpam": "Restricted keyword detected."});
Object.assign(I18N.ja, {"introTitle": "NBA・欧州サッカー統計分析", "introBody": "試合日程、チームデータ、統計分析を提供します。結果や利益を保証するものではありません。", "introVirtual": "仮想記録は実際の金銭取引ではなく、シミュレーションです。", "errCredentials": "メールアドレスとパスワードを入力してください。", "errNickname": "ニックネームを入力してください。", "welcome": "登録完了！", "checkEmail": "確認メールをご確認ください。", "errPost": "タイトルと本文を入力してください。", "errSpam": "禁止キーワードが含まれています。"});
Object.assign(I18N.zh, {"introTitle": "NBA 与欧洲足球统计分析", "introBody": "提供赛事日程、球队数据和统计分析。 不保证比赛结果或收益。", "introVirtual": "模拟记录不涉及真实资金交易。", "errCredentials": "请输入邮箱和密码。", "errNickname": "请输入昵称。", "welcome": "注册成功！", "checkEmail": "请查看确认邮件。", "errPost": "请输入标题和正文。", "errSpam": "包含受限制的关键词。"});

function t(key) {
  return I18N[state.lang][key] || key;
}

function localizeText(str) {
  if (!str) return "";
  if (state.lang === "ko") return str;
  if (["ja", "zh"].includes(state.lang)) {
    const map = {"ja": {"라리가": "ラ・リーガ", "분데스리가": "ブンデスリーガ", "세리에 A": "セリエA", "챔피언스리그": "チャンピオンズリーグ", "(월)": "(月)", "(화)": "(火)", "(수)": "(水)", "(목)": "(木)", "(금)": "(金)", "(토)": "(土)", "(일)": "(日)", "⭐⭐⭐ (주력)": "⭐⭐⭐ (高信頼度)", "⭐⭐ (일반)": "⭐⭐ (標準)", "⭐ (박빙/패스권장)": "⭐ (接戦・見送り推奨)", "⭐ (박빙)": "⭐ (接戦)", "(박빙 ⭐)": "(接戦 ⭐)", "[승무패 패스 권장 - 이변 주의 ⭐]": "[見送り推奨・波乱注意 ⭐]", "승/무 (1X) 추천": "1X (勝利/引き分け)", "무/패 (X2) 추천": "X2 (引き分け/アウェイ勝利)", "(홈 승)": "(ホーム勝利)", "(원정 승)": "(アウェイ勝利)", " 홈 승": " ホーム勝利", " 원정 승": " アウェイ勝利", "무승부 (무승부)": "引き分け", "무승부": "引き分け", " 승": " 勝利", "기대득점 ": "期待得点 ", "골 vs ": "ゴール vs ", "골": "ゴール", "예상 총득점 ": "予想合計得点 ", "점 | 예상핸디 ": "点 | 予想ハンディ ", "점 (": "点 (", "점": "点", "득실점 백업모델": "得失点モデル", "예상 페이스 ": "予想ペース ", "2.5 오버 추천": "2.5 オーバー", "2.5 언더 추천": "2.5 アンダー", "기준점 2.5 관망 (오버": "2.5 様子見 (オーバー", "양팀 득점 높음": "両チーム得点の可能性高", "양팀 득점": "両チーム得点", "유력:": "有力：", "• 평균 득실점 마진 ": "• 平均得失点差 ", "• 공수마진(NetRtg) ": "• NetRtg ", " 우위 ": " 優位 ", " 호각세 ": " 互角 ", "• ⚠️ 백투백(연전) 피로도:": "• ⚠️ 連戦疲労：", "• 최근 경기 흐름:": "• 最近の成績：", "• 최근 5경기:": "• 直近5試合：", "[홈] ": "[ホーム] ", "[원정] ": "[アウェイ] ", "홈 ": "ホーム ", "원정 ": "アウェイ ", "정보없음": "情報なし", "기록없음": "記録なし", "예정": "予定", "진행중": "進行中", "종료": "終了", "취소": "取消"}, "zh": {"라리가": "西甲", "분데스리가": "德甲", "세리에 A": "意甲", "챔피언스리그": "欧冠", "(월)": "(周一)", "(화)": "(周二)", "(수)": "(周三)", "(목)": "(周四)", "(금)": "(周五)", "(토)": "(周六)", "(일)": "(周日)", "⭐⭐⭐ (주력)": "⭐⭐⭐ (高置信度)", "⭐⭐ (일반)": "⭐⭐ (一般)", "⭐ (박빙/패스권장)": "⭐ (接近·建议观望)", "⭐ (박빙)": "⭐ (接近)", "(박빙 ⭐)": "(接近 ⭐)", "[승무패 패스 권장 - 이변 주의 ⭐]": "[建议观望·注意冷门 ⭐]", "승/무 (1X) 추천": "1X (胜/平)", "무/패 (X2) 추천": "X2 (平/客胜)", "(홈 승)": "(主胜)", "(원정 승)": "(客胜)", " 홈 승": " 主胜", " 원정 승": " 客胜", "무승부 (무승부)": "平局", "무승부": "平局", " 승": " 胜", "기대득점 ": "预期进球 ", "골 vs ": "球 vs ", "골": "球", "예상 총득점 ": "预计总得分 ", "점 | 예상핸디 ": "分 | 预计分差 ", "점 (": "分 (", "점": "分", "득실점 백업모델": "得失分模型", "예상 페이스 ": "预计节奏 ", "2.5 오버 추천": "大于2.5", "2.5 언더 추천": "小于2.5", "기준점 2.5 관망 (오버": "2.5 观望 (大于", "양팀 득점 높음": "双方进球可能性高", "양팀 득점": "双方进球", "유력:": "可能比分：", "• 평균 득실점 마진 ": "• 平均得失分差 ", "• 공수마진(NetRtg) ": "• NetRtg ", " 우위 ": " 优势 ", " 호각세 ": " 接近 ", "• ⚠️ 백투백(연전) 피로도:": "• ⚠️ 背靠背疲劳：", "• 최근 경기 흐름:": "• 近期表现：", "• 최근 5경기:": "• 最近5场：", "[홈] ": "[主场] ", "[원정] ": "[客场] ", "홈 ": "主场 ", "원정 ": "客场 ", "정보없음": "暂无信息", "기록없음": "暂无记录", "예정": "未开始", "진행중": "进行中", "종료": "结束", "취소": "取消"}}[state.lang];
    const pattern = Object.keys(map).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    return String(str).replace(new RegExp(pattern,"g"), k=>map[k]);
  }
  return String(str)
    .replaceAll("라리가", "La Liga")
    .replaceAll("분데스리가", "Bundesliga")
    .replaceAll("세리에 A", "Serie A")
    .replaceAll("챔피언스리그", "Champions League")
    .replaceAll("(월)", "(Mon)").replaceAll("(화)", "(Tue)").replaceAll("(수)", "(Wed)")
    .replaceAll("(목)", "(Thu)").replaceAll("(금)", "(Fri)").replaceAll("(토)", "(Sat)").replaceAll("(일)", "(Sun)")
    .replaceAll("⭐⭐⭐ (주력)", "⭐⭐⭐ (High Conf)")
    .replaceAll("⭐⭐ (일반)", "⭐⭐ (Standard)")
    .replaceAll("⭐ (박빙/패스권장)", "⭐ (Toss-up/Pass)")
    .replaceAll("⭐ (박빙)", "⭐ (Toss-up)")
    .replaceAll("(박빙 ⭐)", "(Toss-up ⭐)")
    .replaceAll("[승무패 패스 권장 - 이변 주의 ⭐]", "[Pass Recommended - Upset Alert ⭐]")
    .replaceAll("승/무 (1X) 추천", "1X (Win/Draw)")
    .replaceAll("무/패 (X2) 추천", "X2 (Draw/Away)")
    .replaceAll("(홈 승)", "(Home Win)")
    .replaceAll("(원정 승)", "(Away Win)")
    .replaceAll(" 홈 승", " Home Win")
    .replaceAll(" 원정 승", " Away Win")
    .replaceAll("무승부 (무승부)", "Draw")
    .replaceAll("무승부", "Draw")
    .replaceAll(" 승", " Win")
    .replaceAll("기대득점 ", "xG: ")
    .replaceAll("골 vs ", " vs ")
    .replaceAll("골", "")
    .replaceAll("예상 총득점 ", "Proj. Total ")
    .replaceAll("점 | 예상핸디 ", " pts | Proj. Spread ")
    .replaceAll("점 (", " pts (")
    .replaceAll("점", " pts")
    .replaceAll("득실점 백업모델", "PPG Model")
    .replaceAll("예상 페이스 ", "Pace ")
    .replaceAll("2.5 오버 추천", "Over 2.5")
    .replaceAll("2.5 언더 추천", "Under 2.5")
    .replaceAll("기준점 2.5 관망 (오버", "O/U 2.5 Watch (Over")
    .replaceAll("양팀 득점 높음", "BTTS Likely")
    .replaceAll("양팀 득점", "BTTS")
    .replaceAll("유력:", "Top Scores:")
    .replaceAll("• 평균 득실점 마진 ", "• PPG Margin: ")
    .replaceAll("• 공수마진(NetRtg) ", "• NetRtg: ")
    .replaceAll(" 우위 ", " edge ")
    .replaceAll(" 호각세 ", " even ")
    .replaceAll("• ⚠️ 백투백(연전) 피로도:", "• ⚠️ B2B Fatigue:")
    .replaceAll("• 최근 경기 흐름:", "• Recent Form:")
    .replaceAll("• 최근 5경기:", "• Last 5:")
    .replaceAll("[홈] ", "[H] ")
    .replaceAll("[원정] ", "[A] ")
    .replaceAll("홈 ", "Home ")
    .replaceAll("원정 ", "Away ")
    .replaceAll("정보없음", "N/A")
    .replaceAll("기록없음", "N/A")
    .replaceAll("예정", "Scheduled")
    .replaceAll("진행중", "Live")
    .replaceAll("종료", "Final")
    .replaceAll("취소", "Cancelled");
}

function localizeCategory(cat) {
  if (state.lang === "ko") {
    if (cat === "공지") return "📌 공지";
    if (cat === "문의/건의") return "📩 문의/건의";
    return cat;
  }
  const map = {
    "전체": "All",
    "문의/건의": "📩 Q&A",
    "자유": "General",
    "분석공유": "Analysis",
    "적중인증": "Wins",
    "공지": "📌 Notice",
  };
  return ({"전체":"catAll","문의/건의":"catInquiry","자유":"catFree","분석공유":"catAnalysis","적중인증":"catWin","공지":"catNotice"})[cat] ? t(({"전체":"catAll","문의/건의":"catInquiry","자유":"catFree","분석공유":"catAnalysis","적중인증":"catWin","공지":"catNotice"})[cat]) : cat;
}

function formatMoneyOrUnits(krwAmount, showPlus = true) {
  const num = Number(krwAmount || 0);
  if (state.lang === "ko") {
    return `${showPlus && num >= 0 ? "+" : ""}${num.toLocaleString()}원`;
  }
  const units = (num / 10000).toFixed(2);
  return `${showPlus && num >= 0 ? "+" : ""}${units}u`;
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

document.addEventListener("DOMContentLoaded", async () => {
  applyStaticI18n();
  if (!sb) {
    document.getElementById("demo-banner").classList.remove("hidden");
    renderAll();
    return;
  }

  await syncAuthUser();
  sb.auth.onAuthStateChange(async (event) => {
    await syncAuthUser();
    if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
      await fetchAllData();
    }
  });
  await fetchAllData();
});

function toggleLang(lang) {
  if (!["ko", "en", "ja", "zh"].includes(lang)) return;
  state.lang = lang;
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  localStorage.setItem("pickster_lang", state.lang);
  applyStaticI18n();
  renderAuthArea();
  renderAll();
}

const originalIntro = Array.from(document.querySelectorAll("#seo-intro h2, #seo-intro p"), el => el.textContent);
function applyStaticI18n() {
  document.title = t("pageTitle");
  document.documentElement.lang = state.lang === "zh" ? "zh-Hans" : state.lang;
  document.getElementById("hdr-title").textContent = t("hdrTitle");
  document.getElementById("hdr-sub").textContent = t("hdrSub");
  document.getElementById("tab-dashboard").textContent = t("tabDashboard");
  document.getElementById("tab-schedule").textContent = t("tabSchedule");
  document.getElementById("tab-ledger").textContent = t("tabLedger");
  document.getElementById("tab-board").textContent = t("tabBoard");
  document.getElementById("lang-toggle-btn").value = state.lang;
  const intro = document.querySelectorAll("#seo-intro h2, #seo-intro p");
  if (state.lang !== "ko") ["introTitle", "introBody", "introVirtual"].forEach((k,i) => intro[i].textContent = t(k));
  else intro.forEach((el,i) => el.textContent = originalIntro[i]);

  document.getElementById("kpi-lbl-hitrate").textContent = t("kpiHitrate");
  document.getElementById("kpi-lbl-profit").textContent = t("kpiProfit");
  document.getElementById("kpi-lbl-roi").textContent = t("kpiRoi");
  document.getElementById("kpi-lbl-roi-sub").textContent = t("kpiRoiSub");
  document.getElementById("kpi-lbl-tier3").textContent = t("kpiTier3");

  document.getElementById("lbl-best-picks").textContent = t("bestPicksTitle");
  document.getElementById("lbl-analyses").textContent = t("analysesTitle");
  document.getElementById("filter-all").textContent = t("filterAll");
  document.getElementById("filter-nba").textContent = t("filterNba");
  document.getElementById("filter-soccer").textContent = t("filterSoccer");

  document.getElementById("lbl-schedule-title").textContent = t("scheduleTitle");
  document.getElementById("lbl-ledger-title").textContent = t("ledgerTitle");
  document.getElementById("opt-all").textContent = t("optAll");
  document.getElementById("opt-pending").textContent = t("optPending");
  document.getElementById("opt-won").textContent = t("optWon");
  document.getElementById("opt-lost").textContent = t("optLost");
  document.getElementById("th-sport").textContent = t("thSport");
  document.getElementById("th-match").textContent = t("thMatch");
  document.getElementById("th-pick").textContent = t("thPick");
  document.getElementById("th-odd").textContent = t("thOdd");
  document.getElementById("th-result").textContent = t("thResult");
  document.getElementById("th-profit").textContent = t("thProfit");
  document.getElementById("th-time").textContent = t("thTime");

  document.getElementById("lbl-board-title").textContent = t("boardTitle");
  document.getElementById("lbl-board-sub").textContent = t("boardSub");
  document.getElementById("btn-write-post").textContent = t("writePost");
  document.getElementById("cat-all").textContent = t("catAll");
  document.getElementById("cat-notice").textContent = t("catNotice");
  document.getElementById("cat-inquiry").textContent = t("catInquiry");
  document.getElementById("cat-free").textContent = t("catFree");
  document.getElementById("cat-analysis").textContent = t("catAnalysis");
  document.getElementById("cat-win").textContent = t("catWin");
  document.getElementById("footer-disclaimer").textContent = t("footer");

  document.getElementById("auth-modal-title").textContent = state.isSignUpMode ? t("signupTitle") : t("loginTitle");
  document.getElementById("btn-auth-submit").textContent = state.isSignUpMode ? t("signupBtn") : t("loginBtn");
  document.getElementById("btn-toggle-auth-mode").textContent = state.isSignUpMode ? t("toLogin") : t("toSignup");
  document.getElementById("login-nickname").placeholder = t("phNick");
  document.getElementById("login-email").placeholder = t("phEmail");
  document.getElementById("login-password").placeholder = t("phPw");

  document.getElementById("post-modal-title").textContent = t("postModalTitle");
  document.getElementById("post-opt-notice").textContent = t("optNotice");
  document.getElementById("post-opt-inquiry").textContent = t("catInquiry");
  document.getElementById("post-opt-free").textContent = t("catFree");
  document.getElementById("post-opt-analysis").textContent = t("catAnalysis");
  document.getElementById("post-opt-win").textContent = t("catWin");
  document.getElementById("lbl-post-secret").textContent = t("secretLabel");
  document.getElementById("detail-secret-badge").textContent = t("secretBadge");
  document.getElementById("post-title").placeholder = t("phPostTitle");
  document.getElementById("post-content").placeholder = t("phPostContent");
  document.getElementById("lbl-post-files").textContent = t("attachLabel");
  document.getElementById("btn-choose-files").textContent = t("attachBtn");
  document.getElementById("post-external-url").placeholder = t("phExtUrl");
  document.getElementById("btn-post-submit").textContent = t("postSubmit");
  document.getElementById("lbl-detail-attachments").textContent = t("detailAttachTitle");

  document.getElementById("lbl-comments-title").textContent = t("commentsTitle");
  document.getElementById("comment-input").placeholder = t("phComment");
  document.getElementById("btn-comment-submit").textContent = t("commentSubmit");
}

async function syncAuthUser() {
  const { data } = await sb.auth.getUser();
  state.user = data?.user || null;
  state.profile = null;
  if (state.user) {
    const { data: prof } = await sb
      .from("pickster_profiles")
      .select("*")
      .eq("id", state.user.id)
      .single();
    state.profile = prof || {
      nickname: state.user.email?.split("@")[0] || t("memberDefault"),
      is_admin: false,
    };
  }
  renderAuthArea();
}

async function fetchAllData() {
  const cutoffIso = new Date(Date.now() - 4 * 3600 * 1000).toISOString();
  const [anRes, scRes, betRes, postRes] = await Promise.all([
    sb.from("pickster_match_analyses").select("*").gte("kickoff_iso", cutoffIso).order("kickoff_iso", { ascending: true }),
    sb.from("pickster_schedules").select("*").gte("kickoff_iso", cutoffIso).order("kickoff_iso", { ascending: true }),
    sb.from("pickster_virtual_bets").select("*").order("placed_at_kst", { ascending: false }),
    sb.rpc("get_pickster_posts", { p_limit: 50 }),
  ]);

  state.analyses = anRes.data || [];
  state.schedules = scRes.data || [];
  state.bets = betRes.data || [];
  state.posts = postRes.data || [];
  renderAll();
}

function renderAll() {
  renderKPIs();
  renderBestPicks();
  renderAnalyses();
  renderSchedules();
  renderLedger();
  renderBoard();
}

function switchTab(tabName) {
  state.activeTab = tabName;
  ["dashboard", "schedule", "ledger", "board"].forEach((name) => {
    document.getElementById(`sec-${name}`).classList.toggle("hidden", name !== tabName);
    const btn = document.getElementById(`tab-${name}`);
    btn.className =
      name === tabName
        ? "nav-btn px-3 py-1.5 rounded-lg font-medium bg-indigo-600 text-white"
        : "nav-btn px-3 py-1.5 rounded-lg font-medium text-slate-300 hover:bg-slate-800";
  });
}

function renderKPIs() {
  const settled = state.bets.filter((b) => b.status === "WON" || b.status === "LOST");
  const pending = state.bets.filter((b) => b.status === "PENDING");
  const wins = settled.filter((b) => b.status === "WON").length;
  const losses = settled.filter((b) => b.status === "LOST").length;
  const total = wins + losses;
  const hitRate = total > 0 ? ((wins / total) * 100).toFixed(1) : "0.0";

  const totalStake = settled.reduce((acc, b) => acc + Number(b.stake || 0), 0);
  const netProfit = settled.reduce((acc, b) => acc + Number(b.profit || 0), 0);
  const roi = totalStake > 0 ? ((netProfit / totalStake) * 100).toFixed(1) : "0.0";

  const t3 = settled.filter((b) => Number(b.tier) === 3);
  const t3Wins = t3.filter((b) => b.status === "WON").length;
  const t3Total = t3.length;
  const t3Stake = t3.reduce((acc, b) => acc + Number(b.stake || 0), 0);
  const t3Profit = t3.reduce((acc, b) => acc + Number(b.profit || 0), 0);
  const t3Roi = t3Stake > 0 ? ((t3Profit / t3Stake) * 100).toFixed(1) : "0.0";

  document.getElementById("kpi-hitrate").textContent = `${hitRate}%`;
  document.getElementById("kpi-record").textContent =
    state.lang === "ko" ? `${total}전 ${wins}승 ${losses}패` : `${wins}W - ${losses}L (${total} settled)`;

  const profitEl = document.getElementById("kpi-profit");
  profitEl.textContent = formatMoneyOrUnits(netProfit, true);
  profitEl.className = `text-2xl font-bold mt-1 ${netProfit >= 0 ? "text-emerald-400" : "text-rose-400"}`;

  document.getElementById("kpi-pending").textContent =
    state.lang === "ko" ? `대기중 ${pending.length}건` : `${pending.length} pending`;
  document.getElementById("kpi-roi").textContent = `${Number(roi) >= 0 ? "+" : ""}${roi}%`;
  document.getElementById("kpi-tier3").textContent =
    state.lang === "ko" ? `${t3Wins}승 ${t3Total - t3Wins}패` : `${t3Wins}W - ${t3Total - t3Wins}L`;
  document.getElementById("kpi-tier3-roi").textContent = `ROI ${Number(t3Roi) >= 0 ? "+" : ""}${t3Roi}%`;
}

function renderBestPicks() {
  const container = document.getElementById("best-picks-list");
  const picks = state.analyses
    .filter((a) => Number(a.tier) >= 2)
    .sort((a, b) => Number(b.tier) - Number(a.tier) || Number(b.pick_prob) - Number(a.pick_prob))
    .slice(0, 8);

  if (picks.length === 0) {
    container.innerHTML = `<p class="text-slate-400">${t("noBestPicks")}</p>`;
    return;
  }

  container.innerHTML = picks
    .map((p) => {
      const evBadge =
        p.pick_ev != null
          ? `<span class="px-2 py-0.5 rounded text-xs ${p.pick_ev >= 5 ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-800 text-slate-300"}">EV ${p.pick_ev >= 0 ? "+" : ""}${Number(p.pick_ev).toFixed(1)}%${p.pick_ev >= 5 ? " 💎" : ""}</span>`
          : "";
      return `
      <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-800/50 border border-slate-800 rounded-lg px-3 py-2.5">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-xs px-2 py-0.5 rounded bg-slate-700 text-slate-200">${escapeHtml(localizeText(p.sport))}</span>
          <span class="font-medium text-white">${escapeHtml(p.away_team)} vs ${escapeHtml(p.home_team)}</span>
          <span class="text-indigo-400 font-semibold">👉 ${escapeHtml(localizeText(p.pick_label))} (${Number(p.pick_prob).toFixed(1)}%)</span>
        </div>
        <div class="flex items-center gap-2 text-xs">
          ${evBadge}
          <span class="text-amber-300">${escapeHtml(localizeText(p.conf_label))}</span>
          <span class="text-slate-400">${escapeHtml(localizeText(p.kickoff_kst))}</span>
        </div>
      </div>`;
    })
    .join("");
}

function filterAnalyses(filter) {
  state.sportFilter = filter;
  document.querySelectorAll("#sport-filter-btns button").forEach((btn, idx) => {
    const types = ["ALL", "NBA", "SOCCER"];
    btn.className =
      types[idx] === filter
        ? "filter-chip px-3 py-1.5 rounded-full bg-indigo-600 text-white"
        : "filter-chip px-3 py-1.5 rounded-full bg-slate-800 text-slate-300";
  });
  renderAnalyses();
}

function renderAnalyses() {
  const grid = document.getElementById("analyses-grid");
  const filtered = state.analyses.filter((a) => {
    if (state.sportFilter === "NBA") return !a.is_soccer;
    if (state.sportFilter === "SOCCER") return a.is_soccer;
    return true;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full text-center py-10 text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">${t("noAnalyses")}</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((a) => {
      const hProb = Number(a.home_prob || 0).toFixed(1);
      const dProb = a.draw_prob != null ? Number(a.draw_prob).toFixed(1) : null;
      const aProb = Number(a.away_prob || 0).toFixed(1);

      const oddStr = a.home_odd
        ? `${t("oddsLbl")} ${
            a.is_soccer
              ? `${t("homeLbl")} ${Number(a.home_odd).toFixed(2)} | ${t("drawLbl")} ${a.draw_odd ? Number(a.draw_odd).toFixed(2) : "-"} | ${t("awayLbl")} ${Number(a.away_odd).toFixed(2)}`
              : `${t("awayLbl")} ${Number(a.away_odd).toFixed(2)} | ${t("homeLbl")} ${Number(a.home_odd).toFixed(2)}`
          }`
        : "";

      return `
      <div class="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 flex flex-col justify-between">
        <div class="space-y-3">
          <div class="flex items-center justify-between text-xs">
            <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-medium">${escapeHtml(localizeText(a.sport))}</span>
            <span class="text-slate-400">${escapeHtml(localizeText(a.kickoff_kst))}</span>
          </div>
          <div>
            <h3 class="text-base font-bold text-white">${escapeHtml(a.home_team)} (${t("homeLbl")}) vs ${escapeHtml(a.away_team)} (${t("awayLbl")})</h3>
            <p class="text-xs text-indigo-300 mt-0.5">${escapeHtml(localizeText(a.pred_summary))}</p>
          </div>

          <div class="space-y-1">
            <div class="flex justify-between text-[11px] text-slate-300">
              <span>${t("homeLbl")} ${hProb}%</span>
              ${dProb !== null ? `<span>${t("drawLbl")} ${dProb}%</span>` : ""}
              <span>${t("awayLbl")} ${aProb}%</span>
            </div>
            <div class="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-800">
              <div style="width:${hProb}%" class="bg-indigo-500"></div>
              ${dProb !== null ? `<div style="width:${dProb}%" class="bg-slate-500"></div>` : ""}
              <div style="width:${aProb}%" class="bg-rose-500"></div>
            </div>
          </div>

          ${oddStr ? `<p class="text-xs text-slate-300">${oddStr}</p>` : ""}
          <p class="text-xs text-slate-400">${escapeHtml(localizeText(a.extra_info))}</p>
          <pre class="text-xs text-slate-400 bg-slate-950/60 rounded-lg p-2.5 whitespace-pre-wrap font-sans leading-relaxed">${escapeHtml(localizeText(a.reasons))}</pre>
        </div>

        <div class="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
          <span class="font-bold text-emerald-400">🎯 ${escapeHtml(localizeText(a.pick_label))}</span>
          <span class="text-amber-300">${escapeHtml(localizeText(a.conf_label))}</span>
        </div>
      </div>`;
    })
    .join("");
}

function renderSchedules() {
  const container = document.getElementById("schedule-container");
  if (state.schedules.length === 0) {
    container.innerHTML = `<p class="text-slate-400 bg-slate-900 border border-slate-800 rounded-xl p-6 text-center">${t("noSchedule")}</p>`;
    return;
  }

  const groups = {};
  state.schedules.forEach((s) => {
    const dateKey = (s.kickoff_kst || "").slice(0, 14);
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(s);
  });

  container.innerHTML = Object.entries(groups)
    .map(
      ([dateLabel, items]) => `
    <div class="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div class="bg-slate-800/60 px-4 py-2.5 text-sm font-bold text-white">🗓️ ${escapeHtml(localizeText(dateLabel))}</div>
      <div class="divide-y divide-slate-800">
        ${items
          .map(
            (r) => `
          <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <div class="flex items-center gap-2">
              <span class="text-xs text-slate-400 font-mono">${escapeHtml((r.kickoff_kst || "").slice(15, 20))}</span>
              <span class="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200">${escapeHtml(localizeText(r.sport_tag))}</span>
              <span class="text-slate-100">${escapeHtml(localizeText(r.matchup))}</span>
            </div>
            <span class="text-xs px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">${escapeHtml(localizeText(r.badge))}</span>
          </div>`
          )
          .join("")}
      </div>
    </div>`
    )
    .join("");
}

function renderLedger() {
  const filter = document.getElementById("ledger-filter").value;
  const tbody = document.getElementById("ledger-tbody");
  const rows = state.bets.filter((b) => filter === "ALL" || b.status === filter);

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="px-4 py-8 text-center text-slate-400">${t("noBets")}</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((b) => {
      const badge =
        b.status === "WON"
          ? `<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">${t("badgeWon")}</span>`
          : b.status === "LOST"
          ? `<span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">${t("badgeLost")}</span>`
          : b.status === "REFUND"
          ? `<span class="px-2 py-0.5 rounded bg-slate-700 text-slate-300">${t("badgeRefund")}</span>`
          : `<span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">${t("badgePending")}</span>`;

      const profitNum = Number(b.profit || 0);
      const profitColor = profitNum > 0 ? "text-emerald-400" : profitNum < 0 ? "text-rose-400" : "text-slate-400";
      const evTxt = b.ev_pct != null ? ` (${b.ev_pct >= 0 ? "+" : ""}${Number(b.ev_pct).toFixed(1)}%)` : "";

      return `
      <tr class="hover:bg-slate-800/40">
        <td class="px-4 py-3">${escapeHtml(localizeText(b.sport))}</td>
        <td class="px-4 py-3 font-medium text-white">${escapeHtml(b.match)}</td>
        <td class="px-4 py-3 text-indigo-300">${escapeHtml(localizeText(b.pick_label))}</td>
        <td class="px-4 py-3">@${Number(b.odd).toFixed(2)}${evTxt}</td>
        <td class="px-4 py-3">${badge}</td>
        <td class="px-4 py-3 font-semibold ${profitColor}">${b.status === "PENDING" ? "-" : formatMoneyOrUnits(profitNum, true)}</td>
        <td class="px-4 py-3 text-slate-400 text-xs">${escapeHtml(localizeText(b.kickoff_kst))}</td>
      </tr>`;
    })
    .join("");
}

// ================= 게시판 & 인증 =================
function renderAuthArea() {
  const area = document.getElementById("auth-area");
  if (!state.user) {
    area.innerHTML = `<button onclick="openAuthModal()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200">${t("loginJoin")}</button>`;
    return;
  }
  const nick = escapeHtml(state.profile?.nickname || t("memberDefault"));
  const adminBadge = state.profile?.is_admin
    ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-300">${t("adminBadge")}</span>`
    : "";
  area.innerHTML = `
    <span class="text-slate-300 text-xs sm:text-sm">${nick} ${adminBadge}</span>
    <button onclick="logout()" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300">${t("logout")}</button>
  `;
}

function openAuthModal() {
  if (!sb) return alert("Supabase connection required.");
  document.getElementById("auth-modal").classList.remove("hidden");
}
function closeAuthModal() { document.getElementById("auth-modal").classList.add("hidden"); }

function toggleAuthMode() {
  state.isSignUpMode = !state.isSignUpMode;
  applyStaticI18n();
  document.getElementById("login-nickname").classList.toggle("hidden", !state.isSignUpMode);
}

async function submitAuth() {
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const nickname = document.getElementById("login-nickname").value.trim();
  if (!email || !password) return alert(t("errCredentials"));

  if (state.isSignUpMode) {
    if (!nickname) return alert(t("errNickname"));
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { nickname } } });
    if (error) return alert("Sign up failed: " + error.message);
    alert(data?.session ? (t("welcome")) : (t("checkEmail")));
    closeAuthModal();
  } else {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return alert("Sign in failed: " + error.message);
    closeAuthModal();
  }
}

async function logout() {
  await sb.auth.signOut();
}

function filterPosts(cat) {
  state.postCategory = cat;
  document.querySelectorAll(".post-cat-btn").forEach((btn) => {
    btn.className =
      btn.dataset.cat === cat
        ? "post-cat-btn px-3 py-1.5 rounded-full bg-indigo-600 text-white"
        : "post-cat-btn px-3 py-1.5 rounded-full bg-slate-800 text-slate-300";
  });
  renderBoard();
}

function renderBoard() {
  const list = document.getElementById("board-list");
  let filtered = state.posts.filter((p) => state.postCategory === "전체" || p.category === state.postCategory);

  if (filtered.length === 0) {
    list.innerHTML = `<p class="p-8 text-center text-slate-400 text-sm">${t("noPosts")}</p>`;
    return;
  }

  if (state.postCategory === "전체") {
    filtered = [...filtered].sort((a, b) => {
      const aNotice = a.category === "공지" ? 1 : 0;
      const bNotice = b.category === "공지" ? 1 : 0;
      if (aNotice !== bNotice) return bNotice - aNotice;
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }

  list.innerHTML = filtered
    .map((p) => {
      const isNotice = p.category === "공지";
      const isMaskedSecret = p.is_secret && !p.can_view;
      const dateStr = new Date(p.created_at).toLocaleString(({ko:"ko-KR",en:"en-US",ja:"ja-JP",zh:"zh-CN"})[state.lang], {
        month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
      });

      const attachCount = !isMaskedSecret && Array.isArray(p.attachments) ? p.attachments.length : 0;
      const attachBadge = attachCount > 0
        ? `<span class="text-[11px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">📎 ${attachCount}</span>`
        : "";
      const secretBadge = p.is_secret && p.can_view
        ? `<span class="text-[11px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 shrink-0">🔒</span>`
        : "";

      const rowCls = isNotice
        ? "p-4 bg-amber-500/5 hover:bg-amber-500/10 border-l-4 border-amber-400 cursor-pointer flex items-center justify-between gap-3"
        : "p-4 hover:bg-slate-800/50 cursor-pointer flex items-center justify-between gap-3";

      const catCls = isNotice
        ? "text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold shrink-0"
        : p.category === "문의/건의"
        ? "text-xs px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 shrink-0"
        : "text-xs px-2 py-0.5 rounded bg-slate-800 text-indigo-300 shrink-0";

      const titleHtml = isMaskedSecret
        ? `<p class="font-medium text-slate-400 italic truncate">${t("secretTitleMask")}</p>`
        : `<p class="font-medium ${isNotice ? "text-amber-100 font-semibold" : "text-white"} truncate">${escapeHtml(p.title)}</p>`;

      return `
      <div onclick="openPostDetail(${p.id})" class="${rowCls}">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="${catCls}">${escapeHtml(localizeCategory(p.category))}</span>
            ${secretBadge}
            ${titleHtml}
            ${attachBadge}
          </div>
          <p class="text-xs text-slate-400 mt-1">${escapeHtml(p.author_name)} · ${dateStr}</p>
        </div>
        <span class="text-slate-500 text-xs shrink-0">${isMaskedSecret ? "🔒" : t("viewMore")}</span>
      </div>`;
    })
    .join("");
}

// ================= 자동 분할 첨부파일 업로드 & 병합 다운로드 =================
function handleFileSelect(event) {
  const files = Array.from(event.target.files || []);
  for (const file of files) {
    if (state.selectedFiles.length >= MAX_FILES) {
      alert(t("fileLimitErr"));
      break;
    }
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (BLOCKED_EXTENSIONS.includes(ext)) {
      alert(t("fileTypeErr") + file.name);
      continue;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      alert(t("fileSizeErr") + file.name);
      continue;
    }
    state.selectedFiles.push(file);
  }
  event.target.value = "";
  renderSelectedFiles();
}

function removeSelectedFile(idx) {
  state.selectedFiles.splice(idx, 1);
  renderSelectedFiles();
}

function renderSelectedFiles() {
  const box = document.getElementById("post-file-list");
  if (!state.selectedFiles.length) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = state.selectedFiles
    .map((f, idx) => {
      const chunkNote = f.size > CHUNK_SIZE_BYTES
        ? ` <span class="text-indigo-300">[${Math.ceil(f.size / CHUNK_SIZE_BYTES)}분할]</span>`
        : "";
      return `
      <div class="flex items-center justify-between gap-2 bg-slate-900/80 border border-slate-700 rounded px-2.5 py-1.5">
        <span class="truncate text-slate-200">📄 ${escapeHtml(f.name)} <span class="text-slate-400">(${formatBytes(f.size)})</span>${chunkNote}</span>
        <button type="button" onclick="removeSelectedFile(${idx})" class="text-rose-400 hover:text-rose-300 shrink-0 px-1">✕</button>
      </div>`;
    })
    .join("");
}

function setUploadProgress(visible, percent = 0, label = "") {
  const wrap = document.getElementById("post-upload-progress-wrap");
  const bar = document.getElementById("post-upload-progress-bar");
  const txt = document.getElementById("post-upload-progress-text");
  wrap.classList.toggle("hidden", !visible);
  bar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
  txt.textContent = label || `${Math.round(percent)}%`;
}

function xhrUploadToSupabase(storagePath, blob, contentType, token, onProgress) {
  const url = `${SUPABASE_URL}/storage/v1/object/${ATTACHMENT_BUCKET}/${storagePath}`;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url, true);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", SUPABASE_ANON_KEY);
    xhr.setRequestHeader("Content-Type", contentType || "application/octet-stream");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(e.loaded);
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        let msg = `HTTP ${xhr.status}`;
        try {
          const parsed = JSON.parse(xhr.responseText);
          if (parsed?.message || parsed?.error) msg = parsed.message || parsed.error;
        } catch {}
        reject(new Error(msg));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(blob);
  });
}

async function uploadAttachmentsToSupabase(files) {
  const { data: sessionData } = await sb.auth.getSession();
  const token = sessionData?.session?.access_token;
  if (!token) throw new Error("Login session expired.");

  const totalBytes = files.reduce((acc, f) => acc + f.size, 0) || 1;
  let uploadedBefore = 0;
  const uploadedAttachments = [];
  const allCreatedPaths = [];
  const baseTs = Date.now();

  try {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const extMatch = file.name.match(/\.([a-zA-Z0-9]+)$/);
      const ext = extMatch ? `.${extMatch[1].toLowerCase()}` : "";

      if (file.size <= CHUNK_SIZE_BYTES) {
        const storagePath = `${state.user.id}/${baseTs}_${i}${ext}`;
        setUploadProgress(true, (uploadedBefore / totalBytes) * 100, `(${i + 1}/${files.length}) ${file.name} - 0%`);

        await xhrUploadToSupabase(
          storagePath,
          file,
          file.type || "application/octet-stream",
          token,
          (loaded) => {
            const overall = ((uploadedBefore + loaded) / totalBytes) * 100;
            const filePct = Math.round((loaded / (file.size || 1)) * 100);
            setUploadProgress(true, overall, `(${i + 1}/${files.length}) ${file.name} - ${filePct}%`);
          }
        );

        allCreatedPaths.push(storagePath);
        uploadedBefore += file.size;
        const { data: pub } = sb.storage.from(ATTACHMENT_BUCKET).getPublicUrl(storagePath);
        uploadedAttachments.push({
          kind: "file",
          isChunked: false,
          name: file.name,
          path: storagePath,
          url: pub.publicUrl,
          size: file.size,
          type: file.type || "application/octet-stream",
        });
      } else {
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE_BYTES);
        const chunks = [];

        for (let c = 0; c < totalChunks; c++) {
          const start = c * CHUNK_SIZE_BYTES;
          const end = Math.min(file.size, start + CHUNK_SIZE_BYTES);
          const chunkBlob = file.slice(start, end);
          const chunkPath = `${state.user.id}/${baseTs}_${i}_part${c}.bin`;

          await xhrUploadToSupabase(
            chunkPath,
            chunkBlob,
            "application/octet-stream",
            token,
            (loaded) => {
              const overall = ((uploadedBefore + loaded) / totalBytes) * 100;
              const chunkPct = Math.round(((start + loaded) / (file.size || 1)) * 100);
              setUploadProgress(
                true,
                overall,
                `(${i + 1}/${files.length}) ${file.name} [${c + 1}/${totalChunks}] - ${chunkPct}%`
              );
            }
          );

          allCreatedPaths.push(chunkPath);
          uploadedBefore += chunkBlob.size;
          const { data: pub } = sb.storage.from(ATTACHMENT_BUCKET).getPublicUrl(chunkPath);
          chunks.push({ path: chunkPath, url: pub.publicUrl, size: chunkBlob.size });
        }

        uploadedAttachments.push({
          kind: "file",
          isChunked: true,
          name: file.name,
          paths: chunks.map((x) => x.path),
          chunks,
          size: file.size,
          type: file.type || "application/octet-stream",
        });
      }
    }
    return { uploadedAttachments, allCreatedPaths };
  } catch (err) {
    if (allCreatedPaths.length > 0) {
      await sb.storage.from(ATTACHMENT_BUCKET).remove(allCreatedPaths).catch(() => {});
    }
    throw err;
  }
}

async function downloadChunkedAttachment(postId, attachIdx) {
  const post = state.posts.find((p) => p.id === postId);
  const att = post?.attachments?.[attachIdx];
  if (!att || !Array.isArray(att.chunks) || att.chunks.length === 0) return;

  const btn = document.getElementById(`dl-btn-${postId}-${attachIdx}`);
  const origHtml = btn ? btn.innerHTML : "";
  if (btn) btn.disabled = true;

  try {
    const buffers = [];
    const total = att.chunks.length;
    for (let i = 0; i < total; i++) {
      if (btn) btn.textContent = `⏳ ${t("downloadingLbl")} (${i + 1}/${total})`;
      const res = await fetch(att.chunks[i].url);
      if (!res.ok) throw new Error(`Part ${i + 1} HTTP ${res.status}`);
      buffers.push(await res.arrayBuffer());
    }
    const blob = new Blob(buffers, { type: att.type || "application/octet-stream" });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = att.name || "download";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  } catch (err) {
    alert("Download failed: " + (err?.message || err));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  }
}

function handlePostCategoryChange() {
  const cat = document.getElementById("post-category").value;
  const secretChk = document.getElementById("post-is-secret");
  if (cat === "공지") {
    secretChk.checked = false;
    secretChk.disabled = true;
  } else {
    secretChk.disabled = false;
    if (cat === "문의/건의") {
      secretChk.checked = true;
    }
  }
}

function openPostModal() {
  if (!sb) return alert("Supabase connection required.");
  if (!state.user) return openAuthModal();

  const isAdmin = !!state.profile?.is_admin;
  const noticeOpt = document.getElementById("post-opt-notice");
  const catSelect = document.getElementById("post-category");
  noticeOpt.classList.toggle("hidden", !isAdmin);
  noticeOpt.disabled = !isAdmin;
  if (!isAdmin && catSelect.value === "공지") {
    catSelect.value = "자유";
  } else if (catSelect.value === "공지" || catSelect.value === "문의/건의") {
    catSelect.value = "문의/건의";
  }

  document.getElementById("post-is-secret").checked = (catSelect.value === "문의/건의");
  handlePostCategoryChange();

  state.selectedFiles = [];
  document.getElementById("post-external-url").value = "";
  renderSelectedFiles();
  setUploadProgress(false, 0, "");
  document.getElementById("post-modal").classList.remove("hidden");
}

function closePostModal() {
  document.getElementById("post-modal").classList.add("hidden");
}

async function submitPost() {
  const category = document.getElementById("post-category").value;
  const isSecret = category === "공지" ? false : document.getElementById("post-is-secret").checked;
  const title = document.getElementById("post-title").value.trim();
  const content = document.getElementById("post-content").value.trim();
  const extUrl = document.getElementById("post-external-url").value.trim();

  if (category === "공지" && !state.profile?.is_admin) {
    return alert(t("adminOnlyErr"));
  }
  if (!title || !content) {
    return alert(t("errPost"));
  }
  if (extUrl && !/^https?:\/\//i.test(extUrl)) {
    return alert(t("invalidUrlErr"));
  }
  if (SPAM_WORDS.some((w) => title.includes(w) || content.includes(w))) {
    return alert(t("errSpam"));
  }

  const submitBtn = document.getElementById("btn-post-submit");
  submitBtn.disabled = true;
  submitBtn.textContent = t("postUploading");

  let attachments = [];
  let createdPaths = [];
  try {
    if (state.selectedFiles.length > 0) {
      const res = await uploadAttachmentsToSupabase(state.selectedFiles);
      attachments = res.uploadedAttachments;
      createdPaths = res.allCreatedPaths;
    }
    if (extUrl) {
      attachments.push({ kind: "link", name: extUrl, url: extUrl });
    }

    const author_name = state.profile?.nickname || state.user.email?.split("@")[0] || t("memberDefault");
    const { error } = await sb.from("pickster_posts").insert({
      user_id: state.user.id,
      author_name,
      category,
      is_secret: isSecret,
      title,
      content,
      attachments,
    });
    if (error) {
      if (createdPaths.length > 0) {
        await sb.storage.from(ATTACHMENT_BUCKET).remove(createdPaths).catch(() => {});
      }
      return alert("Failed: " + error.message);
    }

    document.getElementById("post-title").value = "";
    document.getElementById("post-content").value = "";
    document.getElementById("post-external-url").value = "";
    document.getElementById("post-is-secret").checked = false;
    state.selectedFiles = [];
    renderSelectedFiles();
    setUploadProgress(false, 0, "");
    closePostModal();
    await fetchAllData();
  } catch (err) {
    alert("Upload failed: " + (err?.message || err));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = t("postSubmit");
    setUploadProgress(false, 0, "");
  }
}

async function openPostDetail(postId) {
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return;
  if (post.is_secret && !post.can_view) {
    alert(t("secretDenied"));
    return;
  }

  state.currentPostId = postId;

  const isNotice = post.category === "공지";
  const detailCatEl = document.getElementById("detail-category");
  detailCatEl.textContent = localizeCategory(post.category);
  detailCatEl.className = isNotice
    ? "text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold"
    : "text-xs px-2 py-0.5 rounded bg-indigo-600/30 text-indigo-300";

  const secretBadge = document.getElementById("detail-secret-badge");
  secretBadge.textContent = t("secretBadge");
  secretBadge.classList.toggle("hidden", !post.is_secret);

  document.getElementById("detail-title").textContent = post.title;
  document.getElementById("detail-meta").textContent = `${post.author_name} · ${new Date(post.created_at).toLocaleString(({ko:"ko-KR",en:"en-US",ja:"ja-JP",zh:"zh-CN"})[state.lang])}`;
  document.getElementById("detail-content").textContent = post.content;

  // 첨부파일 렌더링
  const attachWrap = document.getElementById("detail-attachments");
  const attachList = document.getElementById("detail-attachments-list");
  const attachments = Array.isArray(post.attachments) ? post.attachments : [];

  if (attachments.length > 0) {
    attachWrap.classList.remove("hidden");
    attachList.innerHTML = attachments
      .map((a, idx) => {
        if (!a) return "";
        if (a.kind === "link" && /^https?:\/\//i.test(a.url || "")) {
          const safeUrl = escapeHtml(a.url);
          return `
          <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between gap-2 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200">
            <span class="truncate">🔗 ${safeUrl}</span>
            <span class="text-indigo-400 shrink-0">${t("openLinkLbl")} ↗</span>
          </a>`;
        }

        const safeName = escapeHtml(a.name || "file");
        const sizeTxt = a.size ? ` (${formatBytes(a.size)})` : "";

        if (a.isChunked) {
          return `
          <button id="dl-btn-${post.id}-${idx}" onclick="downloadChunkedAttachment(${post.id}, ${idx})" class="w-full flex items-center justify-between gap-2 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 text-left">
            <span class="truncate">📦 ${safeName} <span class="text-slate-400">${sizeTxt}</span></span>
            <span class="text-indigo-400 shrink-0">⬇ ${t("downloadLbl")}</span>
          </button>`;
        }

        if (typeof a.url !== "string" || !a.url.startsWith("https://")) return "";
        const safeUrl = escapeHtml(a.url);
        const isImg = (a.type || "").startsWith("image/") || /\.(png|jpe?g|gif|webp)$/i.test(a.name || "");
        const isVid = (a.type || "").startsWith("video/") || /\.(mp4|webm|mov)$/i.test(a.name || "");

        if (isImg) {
          return `
          <div class="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5 space-y-2">
            <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="block">
              <img src="${safeUrl}" alt="${safeName}" class="max-h-72 rounded-md object-contain mx-auto" />
            </a>
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span class="truncate">${safeName}${sizeTxt}</span>
              <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" download="${safeName}" class="text-indigo-400 hover:underline shrink-0">⬇ ${t("downloadLbl")}</a>
            </div>
          </div>`;
        }
        if (isVid) {
          return `
          <div class="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5 space-y-2">
            <video src="${safeUrl}" controls preload="metadata" class="w-full max-h-72 rounded-md bg-black"></video>
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span class="truncate">🎬 ${safeName}${sizeTxt}</span>
              <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" download="${safeName}" class="text-indigo-400 hover:underline shrink-0">⬇ ${t("downloadLbl")}</a>
            </div>
          </div>`;
        }
        return `
        <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" download="${safeName}" class="flex items-center justify-between gap-2 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200">
          <span class="truncate">📄 ${safeName} <span class="text-slate-400">${sizeTxt}</span></span>
          <span class="text-indigo-400 shrink-0">⬇ ${t("downloadLbl")}</span>
        </a>`;
      })
      .join("");
  } else {
    attachWrap.classList.add("hidden");
    attachList.innerHTML = "";
  }

  const canDelete = state.user && (state.user.id === post.user_id || state.profile?.is_admin);
  document.getElementById("detail-actions").innerHTML = canDelete
    ? `<button onclick="deletePost(${post.id})" class="text-xs px-3 py-1 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30">${t("deletePost")}</button>`
    : "";

  document.getElementById("post-detail-modal").classList.remove("hidden");
  await loadComments(postId);
}

function closeDetailModal() { document.getElementById("post-detail-modal").classList.add("hidden"); }

async function loadComments(postId) {
  const box = document.getElementById("detail-comments");
  if (!sb) return;
  const { data } = await sb.from("pickster_comments").select("*").eq("post_id", postId).order("created_at", { ascending: true });
  if (!data || data.length === 0) {
    box.innerHTML = `<p class="text-xs text-slate-400">${t("noComments")}</p>`;
    return;
  }
  box.innerHTML = data
    .map((c) => {
      const canDel = state.user && (state.user.id === c.user_id || state.profile?.is_admin);
      return `
      <div class="bg-slate-800/60 rounded-lg px-3 py-2 text-xs flex justify-between items-start gap-2">
        <div>
          <span class="font-semibold text-indigo-300">${escapeHtml(c.author_name)}</span>
          <p class="text-slate-200 mt-0.5">${escapeHtml(c.content)}</p>
        </div>
        ${canDel ? `<button onclick="deleteComment(${c.id})" class="text-rose-400 hover:underline shrink-0">${t("deleteComment")}</button>` : ""}
      </div>`;
    })
    .join("");
}

async function submitComment() {
  if (!sb) return;
  if (!state.user) return openAuthModal();
  const input = document.getElementById("comment-input");
  const content = input.value.trim();
  if (!content) return;
  if (SPAM_WORDS.some((w) => content.includes(w))) return alert(t("errSpam"));

  const author_name = state.profile?.nickname || state.user.email?.split("@")[0] || t("memberDefault");
  const { error } = await sb.from("pickster_comments").insert({
    post_id: state.currentPostId,
    user_id: state.user.id,
    author_name,
    content,
  });
  if (error) return alert("Failed: " + error.message);
  input.value = "";
  await loadComments(state.currentPostId);
}

async function deletePost(postId) {
  if (!confirm(t("confirmDelete"))) return;
  const post = state.posts.find((p) => p.id === postId);

  const { error } = await sb.from("pickster_posts").delete().eq("id", postId);
  if (error) return alert("Failed: " + error.message);

  if (post && Array.isArray(post.attachments) && post.attachments.length > 0) {
    const allPaths = [];
    for (const a of post.attachments) {
      if (a?.path) allPaths.push(a.path);
      if (Array.isArray(a?.paths)) allPaths.push(...a.paths);
    }
    if (allPaths.length > 0) {
      await sb.storage.from(ATTACHMENT_BUCKET).remove(allPaths).catch(() => {});
    }
  }

  closeDetailModal();
  await fetchAllData();
}

async function deleteComment(commentId) {
  const { error } = await sb.from("pickster_comments").delete().eq("id", commentId);
  if (error) return alert("Failed: " + error.message);
  await loadComments(state.currentPostId);
}