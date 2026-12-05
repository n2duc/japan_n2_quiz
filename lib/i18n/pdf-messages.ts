import { defineMessage } from "@lingui/core/macro"

export const pdfMessages = {
  addOption: defineMessage({ id: "pdf.addOption", message: "Thêm lựa chọn" }),
  addQuestion: defineMessage({ id: "pdf.addQuestion", message: "Thêm câu" }),
  addSection: defineMessage({ id: "pdf.addSection", message: "Thêm phần" }),
  answerHint: defineMessage({
    id: "pdf.answerHint",
    message:
      "Không có file đáp án thì AI sẽ tự suy luận đáp án và có thể sai, bạn cần kiểm tra lại.",
  }),
  answerOption: defineMessage({ id: "pdf.answerOption", message: "Lựa chọn" }),
  answerPdf: defineMessage({
    id: "pdf.answerPdf",
    message: "File PDF đáp án (không bắt buộc)",
  }),
  back: defineMessage({ id: "pdf.back", message: "Quay lại" }),
  backup: defineMessage({ id: "pdf.backup", message: "Sao lưu" }),
  backupScope: defineMessage({
    id: "pdf.backupScope",
    message:
      "Sao lưu đề PDF đã lưu, tiến độ từng phần, câu sai và câu đã đánh dấu.",
  }),
  cancel: defineMessage({ id: "pdf.cancel", message: "Hủy" }),
  confirmDelete: defineMessage({ id: "pdf.confirmDelete", message: "Xóa đề" }),
  correctAnswer: defineMessage({
    id: "pdf.correctAnswer",
    message: "Đáp án đúng",
  }),
  delete: defineMessage({ id: "pdf.delete", message: "Xóa" }),
  deleteDesc: defineMessage({
    id: "pdf.deleteDesc",
    message:
      "Đề sẽ bị xóa khỏi thiết bị và không thể khôi phục (trừ khi bạn có file sao lưu).",
  }),
  deleteTitle: defineMessage({ id: "pdf.deleteTitle", message: "Xóa đề này?" }),
  draftStorageError: defineMessage({
    id: "pdf.draftStorageError",
    message: "Không lưu được bản nháp. Hãy lưu thay đổi trước khi rời trang.",
  }),
  elapsed: defineMessage({ id: "pdf.elapsed", message: "Đã chờ" }),
  empty: defineMessage({
    id: "pdf.empty",
    message: "Chưa có đề nào. Hãy tải lên PDF đầu tiên của bạn.",
  }),
  errAnswer: defineMessage({
    id: "pdf.errAnswer",
    message: "Chọn một đáp án đúng trong các lựa chọn.",
  }),
  errNeedOptions: defineMessage({
    id: "pdf.errNeedOptions",
    message: "cần ít nhất hai lựa chọn có nội dung",
  }),
  errNeedText: defineMessage({
    id: "pdf.errNeedText",
    message: "thiếu nội dung câu hỏi",
  }),
  errNoQuestions: defineMessage({
    id: "pdf.errNoQuestions",
    message: "đề phải có ít nhất một câu",
  }),
  errSectionName: defineMessage({
    id: "pdf.errSectionName",
    message: "Nhập tên phần.",
  }),
  errSequence: defineMessage({
    id: "pdf.errSequence",
    message: "thứ tự đúng phải là hoán vị của các lựa chọn",
  }),
  examName: defineMessage({
    id: "pdf.examName",
    message: "Tên đề (không bắt buộc)",
  }),
  examNameHint: defineMessage({
    id: "pdf.examNameHint",
    message: "Để trống để AI lấy tên từ nội dung PDF.",
  }),
  examPdf: defineMessage({ id: "pdf.examPdf", message: "File PDF câu hỏi" }),
  examTitle: defineMessage({ id: "pdf.examTitle", message: "Tên đề" }),
  fixErrors: defineMessage({
    id: "pdf.fixErrors",
    message: "Vui lòng sửa các lỗi sau trước khi lưu:",
  }),
  flagged: defineMessage({ id: "pdf.flagged", message: "Cần kiểm tra" }),
  fullSentence: defineMessage({
    id: "pdf.fullSentence",
    message: "Câu hoàn chỉnh (dạng xếp ★)",
  }),
  homeLink: defineMessage({
    id: "pdf.homeLink",
    message: "Đề của tôi (tải PDF)",
  }),
  importFail: defineMessage({
    id: "pdf.importFail",
    message: "Không trích xuất được đề. Kiểm tra máy chủ và thử lại.",
  }),
  listTitle: defineMessage({ id: "pdf.listTitle", message: "Đề đã tạo" }),
  loading: defineMessage({ id: "pdf.loading", message: "Đang tải..." }),
  loadingMessages1: defineMessage({
    id: "pdf.loadingMessages1",
    message: "Mèo đang mở file PDF...",
  }),
  loadingMessages2: defineMessage({
    id: "pdf.loadingMessages2",
    message: "Meo meo, đang đọc từng câu hỏi...",
  }),
  loadingMessages3: defineMessage({
    id: "pdf.loadingMessages3",
    message: "Đang soi kỹ các đáp án...",
  }),
  loadingMessages4: defineMessage({
    id: "pdf.loadingMessages4",
    message: "Gạch chân những chỗ quan trọng...",
  }),
  loadingMessages5: defineMessage({
    id: "pdf.loadingMessages5",
    message: "Sắp xếp câu hỏi vào đúng phần...",
  }),
  loadingMessages6: defineMessage({
    id: "pdf.loadingMessages6",
    message: "Gần xong rồi, mèo đang kiểm tra lại...",
  }),
  loadingMessages7: defineMessage({
    id: "pdf.loadingMessages7",
    message: "Đề dài thì mèo cần thêm chút thời gian, bạn đừng đóng trang nhé!",
  }),
  markChecked: defineMessage({ id: "pdf.markChecked", message: "Đã kiểm tra" }),
  needPdf: defineMessage({
    id: "pdf.needPdf",
    message: "Vui lòng chọn file PDF.",
  }),
  needsReview: defineMessage({
    id: "pdf.needsReview",
    message: "câu cần kiểm tra",
  }),
  newSection: defineMessage({ id: "pdf.newSection", message: "Phần mới" }),
  notFound: defineMessage({
    id: "pdf.notFound",
    message: "Không tìm thấy đề này trên thiết bị.",
  }),
  notPdf: defineMessage({ id: "pdf.notPdf", message: "File phải là PDF." }),
  onlyFlagged: defineMessage({
    id: "pdf.onlyFlagged",
    message: "Chỉ hiện câu cần kiểm tra",
  }),
  orderedSequence: defineMessage({
    id: "pdf.orderedSequence",
    message: "Thứ tự đúng, ví dụ 4,3,1,2 (dạng xếp ★)",
  }),
  orderingQuestion: defineMessage({
    id: "pdf.orderingQuestion",
    message: "Câu sắp xếp ★",
  }),
  pageDesc: defineMessage({
    id: "pdf.pageDesc",
    message:
      "Tải lên file PDF bất kỳ chứa câu hỏi trắc nghiệm (đề thi, bài kiểm tra, bài tập), AI sẽ chuyển thành đề luyện tập. Đề đã trích xuất được lưu trên thiết bị này.",
  }),
  pageTitle: defineMessage({ id: "pdf.pageTitle", message: "Đề của tôi" }),
  practice: defineMessage({ id: "pdf.practice", message: "Luyện tập" }),
  processingDestination: defineMessage({
    id: "pdf.processingDestination",
    message: "PDF câu hỏi, PDF đáp án và mã thiết bị được gửi để xử lý tới",
  }),
  questionText: defineMessage({
    id: "pdf.questionText",
    message: "Nội dung câu hỏi",
  }),
  questions: defineMessage({ id: "pdf.questions", message: "câu" }),
  removeOption: defineMessage({
    id: "pdf.removeOption",
    message: "Xóa lựa chọn",
  }),
  removeQuestion: defineMessage({
    id: "pdf.removeQuestion",
    message: "Xóa câu",
  }),
  removeSection: defineMessage({
    id: "pdf.removeSection",
    message: "Xóa phần",
  }),
  restore: defineMessage({ id: "pdf.restore", message: "Khôi phục" }),
  restoreFail: defineMessage({
    id: "pdf.restoreFail",
    message: "File sao lưu không hợp lệ.",
  }),
  restored: defineMessage({
    id: "pdf.restored",
    message: "Đã khôi phục {n} đề. Bỏ qua {skipped} bản ghi không hợp lệ.",
  }),
  review: defineMessage({ id: "pdf.review", message: "Kiểm tra" }),
  reviewDesc: defineMessage({
    id: "pdf.reviewDesc",
    message:
      "AI có thể đọc sai. Hãy kiểm tra các câu được đánh dấu, sửa nội dung hoặc đáp án nếu cần rồi lưu.",
  }),
  reviewTitle: defineMessage({ id: "pdf.reviewTitle", message: "Kiểm tra đề" }),
  save: defineMessage({ id: "pdf.save", message: "Lưu thay đổi" }),
  saveFail: defineMessage({
    id: "pdf.saveFail",
    message: "Không lưu được đề. Bản chỉnh sửa vẫn còn ở đây.",
  }),
  saved: defineMessage({ id: "pdf.saved", message: "Đã lưu" }),
  sectionInstruction: defineMessage({
    id: "pdf.sectionInstruction",
    message: "Hướng dẫn của phần",
  }),
  sectionName: defineMessage({ id: "pdf.sectionName", message: "Tên phần" }),
  sections: defineMessage({ id: "pdf.sections", message: "phần" }),
  storageFail: defineMessage({
    id: "pdf.storageFail",
    message: "Không đọc được dữ liệu lưu trên thiết bị.",
  }),
  submit: defineMessage({ id: "pdf.submit", message: "Trích xuất đề" }),
  tooBig: defineMessage({ id: "pdf.tooBig", message: "File vượt quá 20MB." }),
  translation: defineMessage({
    id: "pdf.translation",
    message: "Nghĩa tiếng Việt (không bắt buộc)",
  }),
  unsaved: defineMessage({
    id: "pdf.unsaved",
    message: "Có thay đổi chưa lưu",
  }),
  uploadTitle: defineMessage({
    id: "pdf.uploadTitle",
    message: "Tạo đề từ PDF",
  }),
}
