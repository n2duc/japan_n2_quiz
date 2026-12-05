import { defineMessage } from "@lingui/core/macro"

export const uiMessages = {
  askAiAboutQuestion: defineMessage({
    id: "ui.askAiAboutQuestion",
    message: "Hỏi AI về câu này",
  }),
  notCompleted: defineMessage({
    id: "ui.notCompleted",
    message: "Chưa hoàn thành",
  }),
  accuracy: defineMessage({ id: "ui.accuracy", message: "Độ chính xác" }),
  allQuestionsSubtitle: defineMessage({
    id: "ui.allQuestionsSubtitle",
    message: "Tất cả {count} câu",
  }),
  allQuestionsTitle: defineMessage({
    id: "ui.allQuestionsTitle",
    message: "Tất cả câu hỏi",
  }),
  back: defineMessage({ id: "ui.back", message: "Quay lại" }),
  backHome: defineMessage({ id: "ui.backHome", message: "Về màn hình chính" }),
  backToSections: defineMessage({
    id: "ui.backToSections",
    message: "Về danh sách phần",
  }),
  bookmark: defineMessage({ id: "ui.bookmark", message: "Lưu câu hỏi này" }),
  cancel: defineMessage({ id: "ui.cancel", message: "Hủy" }),
  changeChapter: defineMessage({
    id: "ui.changeChapter",
    message: "Đổi Chapter",
  }),
  chapterListTitle: defineMessage({
    id: "ui.chapterListTitle",
    message: "Danh sách Chapter",
  }),
  clear: defineMessage({ id: "ui.clear", message: "Xóa" }),
  clearAllFavorites: defineMessage({
    id: "ui.clearAllFavorites",
    message: "Bỏ lưu tất cả",
  }),
  clearAllFavoritesConfirmDesc: defineMessage({
    id: "ui.clearAllFavoritesConfirmDesc",
    message:
      "Hành động này sẽ xóa tất cả câu hỏi khỏi danh sách yêu thích của bạn.",
  }),
  clearAllFavoritesConfirmTitle: defineMessage({
    id: "ui.clearAllFavoritesConfirmTitle",
    message: "Bỏ lưu toàn bộ câu hỏi?",
  }),
  close: defineMessage({ id: "ui.close", message: "Đóng" }),
  collapsePassage: defineMessage({
    id: "ui.collapsePassage",
    message: "Thu gọn",
  }),
  completeSentence: defineMessage({
    id: "ui.completeSentence",
    message: "Câu hoàn chỉnh (Thứ tự: {order}):",
  }),
  completedBadge: defineMessage({
    id: "ui.completedBadge",
    message: "Hoàn thành",
  }),
  correct: defineMessage({ id: "ui.correct", message: "Số câu đúng" }),
  correctAnswerLabel: defineMessage({
    id: "ui.correctAnswerLabel",
    message: "Đáp án đúng",
  }),
  correctFeedback: defineMessage({
    id: "ui.correctFeedback",
    message: "Chính xác! (+10 điểm)",
  }),
  examFavorites: defineMessage({ id: "ui.examFavorites", message: "Đề thi" }),
  examSectionSubtitle: defineMessage({
    id: "ui.examSectionSubtitle",
    message: "Kiến thức ngôn ngữ (Từ vựng · Chữ Hán · Ngữ pháp)",
  }),
  expandPassage: defineMessage({
    id: "ui.expandPassage",
    message: "Xem đầy đủ",
  }),
  exploreExamsBtn: defineMessage({
    id: "ui.exploreExamsBtn",
    message: "Luyện Đề thi",
  }),
  exploreGrammarBtn: defineMessage({
    id: "ui.exploreGrammarBtn",
    message: "Luyện Ngữ pháp",
  }),
  favoriteReviewSubtitle: defineMessage({
    id: "ui.favoriteReviewSubtitle",
    message: "{count} câu hỏi đã đánh dấu",
  }),
  favoriteReviewTitle: defineMessage({
    id: "ui.favoriteReviewTitle",
    message: "Ôn tập câu hỏi yêu thích",
  }),
  filterAll: defineMessage({ id: "ui.filterAll", message: "Tất cả" }),
  filterAllFavorites: defineMessage({
    id: "ui.filterAllFavorites",
    message: "Tất cả",
  }),
  filterExamFavorites: defineMessage({
    id: "ui.filterExamFavorites",
    message: "Đề thi JLPT",
  }),
  filterExams: defineMessage({ id: "ui.filterExams", message: "Đề thi JLPT" }),
  filterGrammarFavorites: defineMessage({
    id: "ui.filterGrammarFavorites",
    message: "Ngữ pháp",
  }),
  filterIncomplete: defineMessage({
    id: "ui.filterIncomplete",
    message: "Chưa hoàn thành",
  }),
  grammarFavorites: defineMessage({
    id: "ui.grammarFavorites",
    message: "Ngữ pháp",
  }),
  grammarSectionTitle: defineMessage({
    id: "ui.grammarSectionTitle",
    message: "Luyện ngữ pháp theo Chapter",
  }),
  heroHeading: defineMessage({
    id: "ui.heroHeading",
    message: "Chọn phần muốn ôn hôm nay",
  }),
  hideOptions: defineMessage({ id: "ui.hideOptions", message: "Thu gọn" }),
  loadingQuestions: defineMessage({
    id: "ui.loadingQuestions",
    message: "Đang tải câu hỏi…",
  }),
  mistakesReviewSubtitle: defineMessage({
    id: "ui.mistakesReviewSubtitle",
    message: "{count} câu sai",
  }),
  mistakesReviewTitle: defineMessage({
    id: "ui.mistakesReviewTitle",
    message: "Ôn lại câu làm sai",
  }),
  nextQuestion: defineMessage({ id: "ui.nextQuestion", message: "Câu tiếp" }),
  nextSection: defineMessage({
    id: "ui.nextSection",
    message: "Học phần tiếp theo",
  }),
  noFavoritesDesc: defineMessage({
    id: "ui.noFavoritesDesc",
    message:
      "Khi làm bài luyện tập, bấm vào biểu tượng ngôi sao để lưu lại các câu hỏi quan trọng cần ôn lại sau.",
  }),
  noFavoritesTitle: defineMessage({
    id: "ui.noFavoritesTitle",
    message: "Chưa có câu hỏi yêu thích nào",
  }),
  passageTitle: defineMessage({
    id: "ui.passageTitle",
    message: "Đoạn văn đọc hiểu",
  }),
  pdfSource: defineMessage({ id: "ui.pdfSource", message: "Đề từ PDF" }),
  pointsUnit: defineMessage({ id: "ui.pointsUnit", message: "điểm" }),
  practiceAll: defineMessage({
    id: "ui.practiceAll",
    message: "Luyện tập tất cả câu hỏi",
  }),
  practiceAllFavorites: defineMessage({
    id: "ui.practiceAllFavorites",
    message: "Luyện {count} câu đã lưu",
  }),
  practiceEntireChapter: defineMessage({
    id: "ui.practiceEntireChapter",
    message: "Luyện toàn bộ {chapter}",
  }),
  practiceEntireExam: defineMessage({
    id: "ui.practiceEntireExam",
    message: "Luyện tất cả câu JLPT ({count} câu)",
  }),
  practiceGroupFavorites: defineMessage({
    id: "ui.practiceGroupFavorites",
    message: "Luyện đề này ({count})",
  }),
  practiceRandom: defineMessage({
    id: "ui.practiceRandom",
    message: "Luyện nhanh 20 câu",
  }),
  practiceRandomFavorites: defineMessage({
    id: "ui.practiceRandomFavorites",
    message: "Luyện ngẫu nhiên câu đã lưu",
  }),
  practiceThisExam: defineMessage({
    id: "ui.practiceThisExam",
    message: "Luyện {count} câu có trong đề này",
  }),
  practiceThisQuestion: defineMessage({
    id: "ui.practiceThisQuestion",
    message: "Luyện câu này",
  }),
  prevQuestion: defineMessage({ id: "ui.prevQuestion", message: "Câu trước" }),
  questionNotFound: defineMessage({
    id: "ui.questionNotFound",
    message: "Không tìm thấy câu hỏi phù hợp.",
  }),
  questionsLoadError: defineMessage({
    id: "ui.questionsLoadError",
    message: "Không tải được câu hỏi. Hãy thử lại.",
  }),
  questionsPracticed: defineMessage({
    id: "ui.questionsPracticed",
    message: "Câu đã luyện",
  }),
  questionsUnit: defineMessage({ id: "ui.questionsUnit", message: "câu" }),
  quickQuizTitle: defineMessage({
    id: "ui.quickQuizTitle",
    message: "Luyện nhanh",
  }),
  quizCompletedTitle: defineMessage({
    id: "ui.quizCompletedTitle",
    message: "Hoàn thành bài luyện tập!",
  }),
  quizResultTitle: defineMessage({
    id: "ui.quizResultTitle",
    message: "Kết quả bài luyện tập",
  }),
  randomQuestionCount: defineMessage({
    id: "ui.randomQuestionCount",
    message: "{count} câu ngẫu nhiên",
  }),
  resetConfirm: defineMessage({
    id: "ui.resetConfirm",
    message:
      "Hành động này sẽ xóa điểm số, lịch sử làm bài và các câu hỏi đã đánh dấu. Bạn có chắc chắn muốn đặt lại không?",
  }),
  resetConfirmAction: defineMessage({
    id: "ui.resetConfirmAction",
    message: "Đặt lại tiến độ",
  }),
  resetTitle: defineMessage({
    id: "ui.resetTitle",
    message: "Đặt lại toàn bộ tiến độ?",
  }),
  resetTooltip: defineMessage({
    id: "ui.resetTooltip",
    message: "Đặt lại tiến độ",
  }),
  retrySection: defineMessage({
    id: "ui.retrySection",
    message: "Luyện lại phần này",
  }),
  reviewCustomMistakes: defineMessage({
    id: "ui.reviewCustomMistakes",
    message: "Ôn câu sai từ đề PDF ({count})",
  }),
  reviewMistakes: defineMessage({
    id: "ui.reviewMistakes",
    message: "Ôn lại {count} câu sai",
  }),
  saveProgressError: defineMessage({
    id: "ui.saveProgressError",
    message:
      "Không lưu được tiến độ trên thiết bị. Tiến độ hiện chỉ có trong phiên này.",
  }),
  score: defineMessage({ id: "ui.score", message: "Score" }),
  searchFavoritesPlaceholder: defineMessage({
    id: "ui.searchFavoritesPlaceholder",
    message: "Tìm câu hỏi, từ vựng, đáp án đã lưu...",
  }),
  searchPlaceholder: defineMessage({
    id: "ui.searchPlaceholder",
    message: "Tìm theo ngữ pháp, câu hỏi, chapter (VD: 第1回, あげく, 毎晩...)",
  }),
  section1DefaultDesc: defineMessage({
    id: "ui.section1DefaultDesc",
    message:
      "次の文の（ ）に入れるのに最もよいものを、1・2・3・4から一つ選びなさい。",
  }),
  section1Instruction: defineMessage({
    id: "ui.section1Instruction",
    message: "Chọn đáp án đúng nhất điền vào chỗ trống",
  }),
  section2DefaultDesc: defineMessage({
    id: "ui.section2DefaultDesc",
    message: "次の文の★に入る最もよいものを、1・2・3・4から一つ選びなさい。",
  }),
  section2Instruction: defineMessage({
    id: "ui.section2Instruction",
    message: "Chọn từ điền vào vị trí ngôi sao ★",
  }),
  section3DefaultDesc: defineMessage({
    id: "ui.section3DefaultDesc",
    message: "Đọc đoạn văn và chọn đáp án đúng",
  }),
  section3Instruction: defineMessage({
    id: "ui.section3Instruction",
    message: "Chọn từ điền vào chỗ trống （ {num} ）",
  }),
  sectionsInChapter: defineMessage({
    id: "ui.sectionsInChapter",
    message: "Các phần trong {chapter}",
  }),
  sectionsUnit: defineMessage({ id: "ui.sectionsUnit", message: "phần" }),
  selectChapterDesc: defineMessage({
    id: "ui.selectChapterDesc",
    message: "Chọn một chapter khác để tiếp tục ôn tập ngữ pháp",
  }),
  showOptions: defineMessage({
    id: "ui.showOptions",
    message: "Xem đáp án & giải thích",
  }),
  skippedQuestions: defineMessage({
    id: "ui.skippedQuestions",
    message: "Bỏ qua",
  }),
  soundTooltipOff: defineMessage({
    id: "ui.soundTooltipOff",
    message: "Bật âm thanh",
  }),
  soundTooltipOn: defineMessage({
    id: "ui.soundTooltipOn",
    message: "Tắt âm thanh",
  }),
  speakQuestion: defineMessage({
    id: "ui.speakQuestion",
    message: "Phát âm câu hỏi",
  }),
  speakSentence: defineMessage({
    id: "ui.speakSentence",
    message: "Nghe cả câu",
  }),
  streak: defineMessage({ id: "ui.streak", message: "Chuỗi" }),
  tabFavorites: defineMessage({ id: "ui.tabFavorites", message: "Yêu thích" }),
  tabGrammar: defineMessage({ id: "ui.tabGrammar", message: "Ngữ pháp" }),
  tabJlpt: defineMessage({ id: "ui.tabJlpt", message: "Đề thi JLPT" }),
  themeTooltipDark: defineMessage({
    id: "ui.themeTooltipDark",
    message: "Chuyển sang giao diện tối",
  }),
  themeTooltipLight: defineMessage({
    id: "ui.themeTooltipLight",
    message: "Chuyển sang giao diện sáng",
  }),
  totalChapters: defineMessage({ id: "ui.totalChapters", message: "Chapter" }),
  totalFavorites: defineMessage({ id: "ui.totalFavorites", message: "Đã lưu" }),
  totalQuestions: defineMessage({
    id: "ui.totalQuestions",
    message: "Tổng số câu",
  }),
  viewResult: defineMessage({ id: "ui.viewResult", message: "Xem kết quả" }),
  wrong: defineMessage({ id: "ui.wrong", message: "Số câu sai" }),
  wrongFeedback: defineMessage({
    id: "ui.wrongFeedback",
    message: "Chưa đúng! Đáp án đúng là {ans}",
  }),
  kanjiReading: defineMessage({
    id: "ui.kanjiReading",
    message: "Cách đọc Kanji chuẩn",
  }),
  kanjiWriting: defineMessage({
    id: "ui.kanjiWriting",
    message: "Cách viết chữ Hán đúng",
  }),
  wordFormation: defineMessage({
    id: "ui.wordFormation",
    message: "Cấu tạo từ ghép & tiền tố/hậu tố",
  }),
  contextVocabulary: defineMessage({
    id: "ui.contextVocabulary",
    message: "Chọn từ phù hợp với ngữ cảnh câu",
  }),
  synonyms: defineMessage({
    id: "ui.synonyms",
    message: "Từ đồng nghĩa và cách diễn đạt tương đương",
  }),
  wordUsage: defineMessage({
    id: "ui.wordUsage",
    message: "Cách dùng từ chính xác trong câu",
  }),
  sentenceGrammar: defineMessage({
    id: "ui.sentenceGrammar",
    message: "Ngữ pháp câu & mẫu câu N2",
  }),
  wordOrder: defineMessage({
    id: "ui.wordOrder",
    message: "Sắp xếp trật tự từ tìm vị trí ngôi sao ★",
  }),
  examSectionUnit: defineMessage({
    id: "ui.examSectionUnit",
    message: "phần thi",
  }),
  examSetsUnit: defineMessage({ id: "ui.examSetsUnit", message: "Bộ đề" }),
  chapterRange1: defineMessage({
    id: "ui.chapterRange1",
    message: "Ch. 1 - 10",
  }),
  chapterRange2: defineMessage({
    id: "ui.chapterRange2",
    message: "Ch. 11 - 20",
  }),
  chapterRange3: defineMessage({
    id: "ui.chapterRange3",
    message: "Ch. 21 - 30",
  }),
  searchExamQuestions: defineMessage({
    id: "ui.searchExamQuestions",
    message: "Tìm theo câu hỏi, từ vựng, chữ Hán trong đề...",
  }),
  savedQuestionList: defineMessage({
    id: "ui.savedQuestionList",
    message: "Danh sách câu hỏi đã lưu ({count} câu · {groups} đề/bài)",
  }),
  practiceSavedQuestions: defineMessage({
    id: "ui.practiceSavedQuestions",
    message: "Luyện tất cả ({count})",
  }),
  noFavoriteMatches: defineMessage({
    id: "ui.noFavoriteMatches",
    message: "Không tìm thấy câu hỏi yêu thích nào phù hợp với bộ lọc.",
  }),
  removeFavorite: defineMessage({
    id: "ui.removeFavorite",
    message: "Bỏ lưu câu hỏi này",
  }),
  askWordUsage: defineMessage({
    id: "ui.askWordUsage",
    message:
      "Hãy giải thích chi tiết cách dùng từ「{word}」trong câu hỏi này giúp tôi:\n【Từ vựng】:\n{word}\n\n【Các câu lựa chọn】:\n{options}\n\n【Đáp án đúng】: Lựa chọn {answer}\nGiải thích tại sao cách dùng ở đáp án này là tự nhiên/chính xác, và tại sao các câu còn lại dùng sai từ này (chỉ ra từ nên thay thế nếu có), phân tích sắc thái ngữ nghĩa.",
  }),
  askQuestionExplanation: defineMessage({
    id: "ui.askQuestionExplanation",
    message:
      "Hãy giải thích chi tiết câu hỏi này giúp tôi:\n【Câu hỏi】:\n{question}\n\n【Các lựa chọn】:\n{options}\n\n【Đáp án đúng】: Lựa chọn {answer}\nGiải thích tại sao đáp án này đúng và các đáp án khác sai, phân tích cấu trúc ngữ pháp và từ vựng liên quan.",
  }),
  correctOption: defineMessage({
    id: "ui.correctOption",
    message: "Chính xác",
  }),
  incorrectOption: defineMessage({
    id: "ui.incorrectOption",
    message: "Chưa đúng (Đáp án: {answer})",
  }),
  blankHint: defineMessage({
    id: "ui.blankHint",
    message: "Chỗ trống cần điền （ ）",
  }),
  usageTitle: defineMessage({
    id: "ui.usageTitle",
    message: "Cách dùng từ vựng (用法)",
  }),
  usageSolution: defineMessage({
    id: "ui.usageSolution",
    message: "Cách dùng đúng của từ「{word}」:",
  }),
  answerOption: defineMessage({
    id: "ui.answerOption",
    message: "Đáp án {answer}",
  }),
  assistantName: defineMessage({
    id: "ui.assistantName",
    message: "AI Trợ Giảng",
  }),
  assistantShortName: defineMessage({
    id: "ui.assistantShortName",
    message: "AI Trợ Giảng",
  }),
  retryChat: defineMessage({ id: "ui.retryChat", message: "Thử lại" }),
  sendChat: defineMessage({ id: "ui.sendChat", message: "Gửi tin nhắn" }),
  askGrammarExample: defineMessage({
    id: "ui.askGrammarExample",
    message: "Giải thích ngữ pháp 〜にほかならない và cho ví dụ",
  }),
  askGrammarDifference: defineMessage({
    id: "ui.askGrammarDifference",
    message: "Phân biệt 〜にあたって và 〜に際して",
  }),
  askReading: defineMessage({
    id: "ui.askReading",
    message: "Từ 才能 đọc là gì?",
  }),
  chatConnectionError: defineMessage({
    id: "ui.chatConnectionError",
    message: "Không nhận được phản hồi từ {url}. {detail}",
  }),
  resizeChatHint: defineMessage({
    id: "ui.resizeChatHint",
    message: "Nhấn đúp chuột để phóng to/thu nhỏ",
  }),
  chatTitle: defineMessage({
    id: "ui.chatTitle",
    message: "JLPT N2 AI Trợ Giảng",
  }),
  chatSubtitle: defineMessage({
    id: "ui.chatSubtitle",
    message: "Tra cứu đề thi & ngữ pháp chuẩn",
  }),
  clearChat: defineMessage({ id: "ui.clearChat", message: "Xóa lịch sử chat" }),
  collapseChat: defineMessage({
    id: "ui.collapseChat",
    message: "Thu nhỏ (kích thước mặc định)",
  }),
  expandChat: defineMessage({
    id: "ui.expandChat",
    message: "Mở rộng panel chat",
  }),
  chatUnavailable: defineMessage({
    id: "ui.chatUnavailable",
    message: "Chưa kết nối được Chatbot! Hãy quay trở lại sau nhé.",
  }),
  chatGreeting: defineMessage({
    id: "ui.chatGreeting",
    message: "Bạn cần giải đáp điều gì về N2?",
  }),
  chatHelp: defineMessage({
    id: "ui.chatHelp",
    message:
      "Hỏi ngữ pháp, tra cứu đề thi, giải thích đáp án câu hỏi hoặc cấu trúc câu.",
  }),
  chatSearching: defineMessage({
    id: "ui.chatSearching",
    message: "Đang tra cứu tài liệu...",
  }),
  chatSources: defineMessage({
    id: "ui.chatSources",
    message: "Nguồn tham chiếu:",
  }),
  copiedMessage: defineMessage({ id: "ui.copiedMessage", message: "Đã chép" }),
  copyMessage: defineMessage({ id: "ui.copyMessage", message: "Sao chép" }),
  chatQuestion: defineMessage({ id: "ui.chatQuestion", message: "Câu hỏi" }),
  chatPlaceholder: defineMessage({
    id: "ui.chatPlaceholder",
    message: "Hỏi ngữ pháp hoặc câu hỏi N2...",
  }),
  stopChat: defineMessage({ id: "ui.stopChat", message: "Dừng" }),
  appTagline: defineMessage({
    id: "ui.appTagline",
    message: "Luyện thi Ngữ pháp & Đề thi N2",
  }),
  chooseBestAnswer: defineMessage({
    id: "ui.chooseBestAnswer",
    message: "Chọn đáp án đúng nhất",
  }),
  chatOnline: defineMessage({
    id: "ui.chatOnline",
    message: "Máy chủ đang hoạt động",
  }),
  chatOffline: defineMessage({
    id: "ui.chatOffline",
    message: "Không tìm thấy server backend",
  }),
  sourcePage: defineMessage({ id: "ui.sourcePage", message: "(Trang {page})" }),
  questionNumber: defineMessage({
    id: "ui.questionNumber",
    message: "Câu {number}",
  }),
  languageSelection: defineMessage({
    id: "ui.languageSelection",
    message: "Chọn ngôn ngữ",
  }),
  resultSummary: defineMessage({
    id: "ui.resultSummary",
    message:
      "{title} {correct} câu đúng. {wrong} câu sai. {skipped} câu bỏ qua.",
  }),
  appName: defineMessage({ id: "ui.appName", message: "JLPT N2 文法マスター" }),
  websiteTitle: defineMessage({
    id: "ui.websiteTitle",
    message: "JLPT N2 文法マスター - Ôn Tập Ngữ Pháp N2",
  }),
  websiteDescription: defineMessage({
    id: "ui.websiteDescription",
    message:
      "Ứng dụng ôn tập ngữ pháp tiếng Nhật JLPT N2 với 30 Chapters, 480 câu hỏi phân loại theo 3 dạng đề thi: 文の文法1, 文の文法2 (★), và 文章の文法.",
  }),
  multipleChoice: defineMessage({
    id: "ui.multipleChoice",
    message: "Trắc nghiệm",
  }),
  starQuestion: defineMessage({ id: "ui.starQuestion", message: "Ngôi sao ★" }),
  passageGrammar: defineMessage({
    id: "ui.passageGrammar",
    message: "Ngữ pháp theo đoạn văn",
  }),
  chapterCardTitle: defineMessage({
    id: "ui.chapterCardTitle",
    message: "Chapter {id} • {name}",
  }),
  chapterCardStats: defineMessage({
    id: "ui.chapterCardStats",
    message: "{sections, number} phần • {count, number} câu hỏi ngữ pháp",
  }),
  chapterCardProgress: defineMessage({
    id: "ui.chapterCardProgress",
    message: "(Đã làm: {done}/{total} phần)",
  }),
  practiceWholeChapter: defineMessage({
    id: "ui.practiceWholeChapter",
    message: "Luyện cả Chapter ({count} câu)",
  }),
  sectionNumber: defineMessage({
    id: "ui.sectionNumber",
    message: "Phần {number}",
  }),
  countedQuestions: defineMessage({
    id: "ui.countedQuestions",
    message: "{count, number} câu",
  }),
  sectionCorrectCount: defineMessage({
    id: "ui.sectionCorrectCount",
    message: "Đúng {correct}/{total} câu",
  }),
  grammarHeroTitle: defineMessage({
    id: "ui.grammarHeroTitle",
    message: "Luyện Thi Ngữ Pháp N2",
  }),
  grammarHeroDescription: defineMessage({
    id: "ui.grammarHeroDescription",
    message:
      "Kho đề gồm {chapters} Chapters, mỗi chapter chuẩn 3 dạng bài: 文の文法1, 文の文法2 (★), và 文章の文法 với tổng cộng {questions} câu hỏi.",
  }),
  correctCount: defineMessage({
    id: "ui.correctCount",
    message: "{count, number} câu đúng",
  }),
  cumulativeScore: defineMessage({
    id: "ui.cumulativeScore",
    message: "Điểm tích luỹ",
  }),
  practiceAllWithCount: defineMessage({
    id: "ui.practiceAllWithCount",
    message: "Luyện tất cả câu hỏi ({count} câu)",
  }),
}
