import { QuizSet } from "@/types/game";
import { CATECHISM_ILLUSTRATIONS } from "@/data/catechismArt";

const artHangDa = CATECHISM_ILLUSTRATIONS[0].url;
const artTauNoe = CATECHISM_ILLUSTRATIONS[1].url;
const artBanhCa = CATECHISM_ILLUSTRATIONS[2].url;
const artNhaTho = CATECHISM_ILLUSTRATIONS[3].url;

export const SAMPLE_QUIZZES: QuizSet[] = [
  {
    id: "doan-hinh-va-dung-sai",
    title: "Đoán Hình Bí Ẩn & Đúng/Sai",
    subtitle: "Thử sức với trò lật mảnh ghép hiện hình từ từ và câu hỏi nhanh Đúng/Sai",
    category: "Chế Độ Mới",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-300",
    icon: "🖼️",
    questions: [
      {
        id: "dh-1",
        type: "image_reveal",
        revealStyle: "tiles",
        imageUrl: artHangDa,
        prompt: "Hình ảnh đang mở dần này nhắc đến biến cố trọng đại nào?",
        options: [
          "Chúa Giêsu Giáng Sinh tại Bê-lem",
          "Chúa Giêsu chịu phép rửa tại sông Gio-đan",
          "Chúa Giêsu biến hình trên núi Ta-bo",
          "Chúa Giêsu vào thành Giê-ru-sa-lem",
        ],
        correctIndex: 0,
        timeLimit: 20,
        explanation:
          "Hang đá Bê-lem với ngôi sao sáng trên cao là nơi Chúa Giêsu sinh ra giữa Đức Mẹ Maria và Thánh Giuse.",
      },
      {
        id: "dh-2",
        type: "true_false",
        prompt: "Đúng hay Sai: Hội Thánh Công Giáo có tất cả 7 Bí tích do Chúa Giêsu thiết lập?",
        options: ["Đúng", "Sai"],
        correctIndex: 0,
        timeLimit: 15,
        explanation:
          "Chính xác! Có 7 Bí tích: Rửa Tội, Thêm Sức, Thánh Thể, Hòa Giải, Xức Dầu Bệnh Nhân, Truyền Chức Thánh và Hôn Phối.",
      },
      {
        id: "dh-3",
        type: "image_reveal",
        revealStyle: "blur",
        imageUrl: artTauNoe,
        prompt: "Bức tranh đang rõ nét dần này kể về nhân vật nào trong Cựu Ước?",
        options: [
          "Ông Mô-sê dẫn dân qua Biển Đỏ",
          "Ông Nô-ê đóng tàu vượt Đại Hồng Thủy",
          "Ông Giô-na trong bụng cá lớn",
          "Vua Đa-vít đánh thắng Gô-li-át",
        ],
        correctIndex: 1,
        timeLimit: 20,
        explanation:
          "Con tàu lớn, cầu vồng giao ước và chim bồ câu ngậm cành ô-liu là biểu tượng câu chuyện Ông Nô-ê.",
      },
      {
        id: "dh-4",
        type: "true_false",
        prompt: "Đúng hay Sai: Chúa Giêsu chỉ chọn 10 Tông Đồ đi theo mình?",
        options: ["Đúng", "Sai"],
        correctIndex: 1,
        timeLimit: 15,
        explanation:
          "Sai rồi! Chúa Giêsu đã chọn 12 Tông Đồ để rao giảng Tin Mừng và xây dựng Hội Thánh.",
      },
      {
        id: "dh-5",
        type: "image_reveal",
        revealStyle: "tiles",
        imageUrl: artBanhCa,
        prompt: "Hình ảnh này gợi nhớ đến phép lạ nổi tiếng nào của Chúa Giêsu?",
        options: [
          "Hóa nước thành rượu tại Ca-na",
          "Đi trên mặt nước biển hồ",
          "Hóa 5 chiếc bánh và 2 con cá nuôi hơn 5.000 người",
          "Chữa lành người mù từ thuở mới sinh",
        ],
        correctIndex: 2,
        timeLimit: 20,
        explanation:
          "Từ 5 chiếc bánh và 2 con cá nhỏ bé, Chúa Giêsu đã chúc lành làm phép lạ nuôi hơn 5.000 người ăn no nê.",
      },
      {
        id: "dh-6",
        type: "image_reveal",
        revealStyle: "blur",
        imageUrl: artNhaTho,
        prompt: "Nơi quen thuộc nào mà mỗi Chúa Nhật thiếu nhi cùng đến tham dự Thánh Lễ?",
        options: ["Nhà Thờ", "Hang Đá", "Thư Viện", "Công Viên"],
        correctIndex: 0,
        timeLimit: 15,
        explanation:
          "Nhà Thờ là Nhà của Thiên Chúa, nơi cộng đoàn quy tụ dâng Thánh Lễ và cầu nguyện cùng nhau.",
      },
    ],
  },
  {
    id: "kinh-thanh-thieu-nhi",
    title: "Hành Trình Kinh Thánh",
    subtitle: "Những câu chuyện quen thuộc trong Cựu Ước & Tân Ước",
    category: "Kinh Thánh",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    icon: "📖",
    questions: [
      {
        id: "kt-1",
        type: "multiple_choice",
        prompt: "Chúa Giêsu sinh ra tại thành nào?",
        options: ["Bê-lem", "Giê-ru-sa-lem", "Na-da-rét", "Ca-phác-na-um"],
        correctIndex: 0,
        timeLimit: 20,
        explanation:
          "Chúa Giêsu sinh ra tại hang đá Bê-lem, nơi Đức Mẹ Maria và Thánh Giuse trở về để kiểm tra dân số.",
      },
      {
        id: "kt-2",
        type: "multiple_choice",
        prompt:
          "Ai là người được Thiên Chúa chỉ dạy đóng chiếc tàu lớn vượt trận Đại Hồng Thủy?",
        options: ["Ông Áp-ra-ham", "Ông Nô-ê", "Ông Mô-sê", "Ông Gia-cóp"],
        correctIndex: 1,
        timeLimit: 20,
        explanation:
          "Ông Nô-ê đã vâng lời Thiên Chúa đóng con tàu lớn để cứu gia đình và muôn loài động vật.",
      },
      {
        id: "kt-3",
        type: "multiple_choice",
        prompt: "Chúa Giêsu đã chọn bao nhiêu Tông Đồ để đi rao giảng Tin Mừng?",
        options: ["7 Tông Đồ", "10 Tông Đồ", "12 Tông Đồ", "15 Tông Đồ"],
        correctIndex: 2,
        timeLimit: 15,
        explanation:
          "Chúa Giêsu đã chọn 12 Tông Đồ, đứng đầu là Thánh Phê-rô, làm nền móng cho Hội Thánh.",
      },
      {
        id: "kt-4",
        type: "multiple_choice",
        prompt:
          "Cậu bé chăn chiên nào đã chiến thắng người khổng lồ Gô-li-át bằng chiếc ná?",
        options: ["Sa-mu-en", "Sa-lô-môn", "Đa-vít", "Giô-na"],
        correctIndex: 2,
        timeLimit: 20,
        explanation:
          "Với lòng tin cậy vào Thiên Chúa, cậu bé Đa-vít đã đánh bại tên khổng lồ Gô-li-át và sau này trở thành vua Ít-ra-en.",
      },
      {
        id: "kt-5",
        type: "multiple_choice",
        prompt:
          "Chúa Giêsu đã làm phép lạ đầu tiên (hóa nước thành rượu) ở đâu?",
        options: [
          "Bên bờ biển Ga-li-lê",
          "Tại tiệc cưới Ca-na",
          "Trong đền thờ Giê-ru-sa-lem",
          "Tại nhà ông Gia-kêu",
        ],
        correctIndex: 1,
        timeLimit: 20,
        explanation:
          "Theo lời chuyển cầu của Đức Mẹ Maria, Chúa Giêsu đã hóa nước thành rượu ngon tại tiệc cưới Ca-na.",
      },
      {
        id: "kt-6",
        type: "multiple_choice",
        prompt:
          "Trong phép lạ hóa bánh ra nhiều cho hơn 5.000 người ăn, có mấy chiếc bánh và mấy con cá?",
        options: [
          "3 chiếc bánh và 3 con cá",
          "7 chiếc bánh và 1 con cá",
          "5 chiếc bánh và 2 con cá",
          "2 chiếc bánh và 5 con cá",
        ],
        correctIndex: 2,
        timeLimit: 20,
        explanation:
          "Một em bé đã quảng đại dâng 5 chiếc bánh lúa mạch và 2 con cá cho Chúa Giêsu làm phép lạ nuôi cả đám đông!",
      },
      {
        id: "kt-7",
        type: "multiple_choice",
        prompt:
          "Chúa Giêsu sống lại vinh hiển vào ngày thứ mấy sau khi chịu chết trên Thánh Giá?",
        options: [
          "Ngày thứ nhất",
          "Ngày thứ hai",
          "Ngày thứ ba",
          "Ngày thứ bảy",
        ],
        correctIndex: 2,
        timeLimit: 15,
        explanation:
          "Chúa Giêsu chịu chết ngày thứ Sáu và sống lại vinh hiển vào sáng Chúa Nhật — ngày thứ ba như lời Người đã báo trước.",
      },
      {
        id: "kt-8",
        type: "multiple_choice",
        prompt:
          "Ai là Mẹ của Chúa Giêsu, người đã thưa 'Xin Vâng' với sứ thần Gáp-ri-en?",
        options: [
          "Bà Ê-li-sa-bét",
          "Đức Mẹ Ma-ri-a",
          "Bà An-na",
          "Bà Mác-ta",
        ],
        correctIndex: 1,
        timeLimit: 15,
        explanation:
          "Đức Trinh Nữ Ma-ri-a đã khiêm nhường thưa 'Xin Vâng' để đón nhận Ngôi Hai Thiên Chúa làm người.",
      },
    ],
  },
  {
    id: "bi-tich-tntt",
    title: "Thiếu Nhi Thánh Thể & Bí Tích",
    subtitle: "Cùng ôn lại các Bí tích, Phụng vụ và Phong trào TNTT",
    category: "Giáo Lý Căn Bản",
    badgeColor: "bg-sky-100 text-sky-800 border-sky-300",
    icon: "⛪",
    questions: [
      {
        id: "bt-1",
        type: "multiple_choice",
        prompt:
          "Hội Thánh Công Giáo có tất cả bao nhiêu Bí tích do Chúa Giêsu thiết lập?",
        options: ["5 Bí tích", "7 Bí tích", "10 Bí tích", "12 Bí tích"],
        correctIndex: 1,
        timeLimit: 15,
        explanation:
          "Có 7 Bí tích: Rửa Tội, Thêm Sức, Thánh Thể, Hòa Giải, Xức Dầu Bệnh Nhân, Truyền Chức Thánh và Hôn Phối.",
      },
      {
        id: "bt-2",
        type: "multiple_choice",
        prompt: "Bốn khẩu hiệu của Thiếu Nhi Thánh Thể Việt Nam là gì?",
        options: [
          "Học giỏi - Ngoan ngoãn - Vui vẻ - Đoàn kết",
          "Cầu nguyện - Rước lễ - Hy sinh - Làm tông đồ",
          "Yêu thương - Tha thứ - Chia sẻ - Bình an",
          "Vâng lời - Chăm chỉ - Kính Chúa - Yêu người",
        ],
        correctIndex: 1,
        timeLimit: 20,
        explanation:
          "4 khẩu hiệu vàng của Thiếu Nhi Thánh Thể: Cầu nguyện, Rước lễ, Hy sinh, Làm tông đồ!",
      },
      {
        id: "bt-3",
        type: "multiple_choice",
        prompt:
          "Bí tích nào là cánh cửa đầu tiên giúp chúng ta trở thành con cái Thiên Chúa?",
        options: [
          "Bí tích Thêm Sức",
          "Bí tích Hòa Giải",
          "Bí tích Rửa Tội",
          "Bí tích Thánh Thể",
        ],
        correctIndex: 2,
        timeLimit: 15,
        explanation:
          "Bí tích Rửa Tội xóa sạch tội tổ tông và sinh chúng ta lại trong đời sống mới làm con Thiên Chúa.",
      },
      {
        id: "bt-4",
        type: "multiple_choice",
        prompt: "Trong Mùa Chay và Mùa Vọng, áo lễ của Cha thường có màu gì?",
        options: ["Màu xanh lá", "Màu đỏ", "Màu tím", "Màu trắng"],
        correctIndex: 2,
        timeLimit: 15,
        explanation:
          "Màu tím tượng trưng cho tinh thần sám hối, tỉnh thức và chuẩn bị tâm hồn đón Chúa.",
      },
      {
        id: "bt-5",
        type: "multiple_choice",
        prompt: "Thiên Chúa đã trao Mười Điều Răn cho ai trên núi Si-nai?",
        options: ["Ông Mô-sê", "Ông A-đam", "Vua Đa-vít", "Ngôn sứ Ê-li-a"],
        correctIndex: 0,
        timeLimit: 20,
        explanation:
          "Thiên Chúa trao hai bia đá khắc Mười Điều Răn cho ông Mô-sê trên núi Si-nai để hướng dẫn dân Ít-ra-en.",
      },
      {
        id: "bt-6",
        type: "multiple_choice",
        prompt:
          "Hội Thánh mừng lễ Chúa Giêsu Giáng Sinh vào ngày nào hằng năm?",
        options: [
          "Ngày 1 tháng 1",
          "Ngày 15 tháng 8",
          "Ngày 25 tháng 12",
          "Ngày 1 tháng 11",
        ],
        correctIndex: 2,
        timeLimit: 15,
        explanation:
          "Ngày 25 tháng 12 là Đại lễ Giáng Sinh, mừng Ngôi Hai Thiên Chúa làm người ở giữa chúng ta.",
      },
    ],
  },
  {
    id: "cac-thanh-va-yeu-thuong",
    title: "Gương Sáng Các Thánh",
    subtitle: "Tìm hiểu các vị Thánh thân quen và bài học sống đạo mỗi ngày",
    category: "Sống Đạo",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    icon: "✨",
    questions: [
      {
        id: "ct-1",
        type: "multiple_choice",
        prompt:
          "Ai là cha nuôi của Chúa Giêsu, sống hiền lành và làm nghề thợ mộc?",
        options: ["Thánh Gioan", "Thánh Giuse", "Thánh Phaolô", "Thánh Anrê"],
        correctIndex: 1,
        timeLimit: 15,
        explanation:
          "Thánh Giuse là bạn trăm năm Đức Maria và là cha nuôi tận tụy bảo vệ Chúa Giêsu.",
      },
      {
        id: "ct-2",
        type: "multiple_choice",
        prompt: "Trước khi theo Chúa Giêsu, Thánh Phê-rô làm nghề gì?",
        options: ["Thu thuế", "Chăn cừu", "Đánh cá", "Thợ rèn"],
        correctIndex: 2,
        timeLimit: 15,
        explanation:
          "Thánh Phê-rô là ngư phủ ở biển hồ Ga-li-lê, được Chúa gọi để trở thành 'kẻ lưới người'.",
      },
      {
        id: "ct-3",
        type: "multiple_choice",
        prompt:
          "Thánh nữ nào nổi tiếng với 'Con đường thơ ấu thiêng liêng' và làm việc nhỏ với tình yêu lớn?",
        options: [
          "Thánh Tê-rê-sa Hài Đồng Giêsu",
          "Thánh Cê-ci-li-a",
          "Thánh Mác-ta",
          "Thánh Ma-ri-a Ma-đa-lê-na",
        ],
        correctIndex: 0,
        timeLimit: 20,
        explanation:
          "Thánh Tê-rê-sa Hài Đồng Giêsu dạy chúng ta yêu mến Chúa qua từng việc bé nhỏ hằng ngày với trái tim đầy yêu thương.",
      },
      {
        id: "ct-4",
        type: "multiple_choice",
        prompt:
          "Chúa Giêsu dạy điều răn nào là quan trọng nhất trong mọi điều răn?",
        options: [
          "Học thuộc thật nhiều kinh",
          "Mến Chúa hết lòng và yêu người như chính mình",
          "Không bao giờ được nói chuyện lớn tiếng",
          "Chỉ giúp đỡ những người quen biết",
        ],
        correctIndex: 1,
        timeLimit: 20,
        explanation:
          "Toàn bộ Lề Luật được tóm gọn trong tình yêu: Kính mến Thiên Chúa hết lòng và yêu thương mọi người xung quanh.",
      },
      {
        id: "ct-5",
        type: "multiple_choice",
        prompt:
          "Trong dụ ngôn Người Con Hoang Đàng, người cha đã làm gì khi thấy con mình hối hận trở về?",
        options: [
          "Đóng cửa không cho vào",
          "Phạt con làm việc ngoài đồng",
          "Chạy ra ôm hôn tha thứ và mở tiệc mừng",
          "Bắt con trả lại hết số tiền đã tiêu",
        ],
        correctIndex: 2,
        timeLimit: 20,
        explanation:
          "Hình ảnh người cha nhân hậu cho thấy lòng thương xót vô bờ của Thiên Chúa luôn dang rộng vòng tay đón chúng ta trở về!",
      },
      {
        id: "ct-6",
        type: "multiple_choice",
        prompt: "Khi làm dấu Thánh Giá trước khi cầu nguyện, chúng ta đọc gì?",
        options: [
          "Nhân danh Cha và Con và Thánh Thần. Amen.",
          "Lạy Chúa xin giúp con. Amen.",
          "Chúa ở cùng anh chị em. Amen.",
          "Sáng danh Đức Chúa Trời. Amen.",
        ],
        correctIndex: 0,
        timeLimit: 15,
        explanation:
          "Dấu Thánh Giá tuyên xưng niềm tin vào Thiên Chúa Ba Ngôi: Cha, Con và Thánh Thần.",
      },
    ],
  },
];
