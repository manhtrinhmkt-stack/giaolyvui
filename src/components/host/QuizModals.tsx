"use client";

import { useEffect, useState } from "react";
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  ListChecks,
  CheckSquare,
  Upload,
  Grid2x2,
  Sparkles,
  Pencil,
} from "lucide-react";
import {
  getAnswerStyle,
  ImageRevealStyle,
  QuestionType,
  QuizQuestion,
  QuizSet,
} from "@/types/game";
import { CATECHISM_ILLUSTRATIONS } from "@/data/catechismArt";

function getQuestionTypeBadge(q: QuizQuestion) {
  if (q.type === "true_false") {
    return {
      label: "Đúng / Sai",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  if (q.type === "image_reveal") {
    return {
      label:
        q.revealStyle === "blur"
          ? "Đoán hình (Rõ nét dần)"
          : "Đoán hình (Lật mảnh ghép)",
      cls: "bg-rose-50 text-rose-700 border-rose-200",
    };
  }
  return {
    label: "Trắc nghiệm",
    cls: "bg-sky-50 text-sky-700 border-sky-200",
  };
}

interface PreviewModalProps {
  quiz: QuizSet | null;
  isCustom?: boolean;
  onClose: () => void;
  onStartHost: (quiz: QuizSet) => void;
  onEditQuiz?: (quiz: QuizSet, cloneAsNew: boolean) => void;
}

export function QuizPreviewModal({
  quiz,
  isCustom = false,
  onClose,
  onStartHost,
  onEditQuiz,
}: PreviewModalProps) {
  if (!quiz) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl bg-white shadow-2xl border-2 border-slate-200 overflow-hidden animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{quiz.icon}</span>
            <div>
              <h3 className="font-display text-xl font-extrabold text-slate-900">
                {quiz.title}
              </h3>
              <p className="text-xs font-bold text-slate-500">
                {quiz.questions.length} câu hỏi • {quiz.category}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Questions list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {quiz.questions.map((q, idx) => {
            const typeBadge = getQuestionTypeBadge(q);
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="font-extrabold text-slate-800 text-sm sm:text-base flex-1">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 text-xs font-black mr-2">
                      {idx + 1}
                    </span>
                    {q.prompt}
                  </p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold border ${typeBadge.cls}`}
                    >
                      {typeBadge.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-500 border border-slate-200">
                      <Clock className="h-3 w-3" />
                      {q.timeLimit}s
                    </span>
                  </div>
                </div>

                {q.type === "image_reveal" && q.imageUrl && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 max-w-xs aspect-[16/9] bg-slate-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={q.imageUrl}
                      alt="Ảnh minh họa câu hỏi"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    const style = getAnswerStyle(q, optIdx);
                    return (
                      <div
                        key={optIdx}
                        className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold border ${
                          isCorrect
                            ? "bg-emerald-50 border-emerald-400 text-emerald-900"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        <span
                          className={`inline-flex h-5 min-w-5 px-1 shrink-0 items-center justify-center rounded-md text-[11px] font-black text-white ${style.solidBg}`}
                        >
                          {q.type === "true_false" ? style.shape : style.label}
                        </span>
                        <span className="flex-1">{opt}</span>
                        {isCorrect && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <p className="mt-2.5 text-xs font-semibold text-indigo-700 bg-indigo-50/70 rounded-lg px-3 py-1.5">
                    Ghi nhớ: {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 px-6 py-4 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Đóng lại
          </button>
          {onEditQuiz && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditQuiz(quiz, !isCustom);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 px-4 py-2.5 text-sm font-extrabold text-slate-700 hover:text-indigo-700 border border-slate-200 cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
              {isCustom ? "Chỉnh sửa bộ đề" : "Nhân bản & Sửa"}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartHost(quiz);
            }}
            className="btn-3d rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-extrabold text-white border-b-4 border-indigo-800 cursor-pointer"
          >
            Tạo Phòng Với Bộ Này
          </button>
        </div>
      </div>
    </div>
  );
}

interface CreateQuizModalProps {
  open: boolean;
  /** When provided, pre-fills the editor to edit an existing quiz (or clone a sample quiz) */
  initialQuiz?: QuizSet | null;
  /** True when editing an existing custom quiz in-place; false when creating/cloning a new quiz */
  isEditing?: boolean;
  onClose: () => void;
  onSave: (quiz: QuizSet, isUpdate: boolean) => void;
}

function emptyQuestion(type: QuestionType = "multiple_choice"): QuizQuestion {
  if (type === "true_false") {
    return {
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: "true_false",
      prompt: "",
      options: ["Đúng", "Sai"],
      correctIndex: 0,
      timeLimit: 15,
      explanation: "",
    };
  }
  if (type === "image_reveal") {
    return {
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: "image_reveal",
      revealStyle: "tiles",
      imageUrl: CATECHISM_ILLUSTRATIONS[0].url,
      prompt: "Hình ảnh đang hiện ra này nói về điều gì?",
      options: ["", "", "", ""],
      correctIndex: 0,
      timeLimit: 20,
      explanation: "",
    };
  }
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: "multiple_choice",
    prompt: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    timeLimit: 20,
    explanation: "",
  };
}

/**
 * Compresses an uploaded image client-side so it stores cleanly and loads fast for players.
 */
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không đọc được file ảnh."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("File ảnh không hợp lệ."));
      img.onload = () => {
        const maxWidth = 800;
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function CreateQuizModal({
  open,
  initialQuiz = null,
  isEditing = false,
  onClose,
  onSave,
}: CreateQuizModalProps) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("Giáo Lý Tự Soạn");
  const [questions, setQuestions] = useState<QuizQuestion[]>([emptyQuestion()]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (initialQuiz) {
      setTitle(isEditing ? initialQuiz.title : `${initialQuiz.title} (Bản sao)`);
      setSubtitle(initialQuiz.subtitle || "");
      setCategory(initialQuiz.category || "Giáo Lý Tự Soạn");
      setQuestions(
        initialQuiz.questions.length > 0
          ? initialQuiz.questions.map((q) => ({
              ...q,
              options: [...q.options],
            }))
          : [emptyQuestion()]
      );
    } else {
      setTitle("");
      setSubtitle("");
      setCategory("Giáo Lý Tự Soạn");
      setQuestions([emptyQuestion()]);
    }
  }, [open, initialQuiz, isEditing]);

  if (!open) return null;

  const updateQuestion = (index: number, patch: Partial<QuizQuestion>) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  };

  const changeQuestionType = (index: number, nextType: QuestionType) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== index) return q;
        if (nextType === "true_false") {
          return {
            ...q,
            type: "true_false",
            options: ["Đúng", "Sai"],
            correctIndex: q.correctIndex === 1 ? 1 : 0,
            timeLimit: 15,
          };
        }
        const fourOpts =
          q.options.length === 4 ? q.options : ["", "", "", ""];
        if (nextType === "image_reveal") {
          return {
            ...q,
            type: "image_reveal",
            revealStyle: q.revealStyle || "tiles",
            imageUrl: q.imageUrl || CATECHISM_ILLUSTRATIONS[0].url,
            options: fourOpts,
            correctIndex: q.correctIndex < 4 ? q.correctIndex : 0,
            timeLimit: Math.max(q.timeLimit, 20),
          };
        }
        return {
          ...q,
          type: "multiple_choice",
          options: fourOpts,
          correctIndex: q.correctIndex < 4 ? q.correctIndex : 0,
        };
      })
    );
  };

  const updateOption = (qIdx: number, optIdx: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options];
        nextOpts[optIdx] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const handleImageUpload = async (qIdx: number, file?: File | null) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      updateQuestion(qIdx, { imageUrl: compressed });
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể xử lý file ảnh này."
      );
    }
  };

  const addQuestion = (type: QuestionType = "multiple_choice") => {
    setQuestions((prev) => [...prev, emptyQuestion(type)]);
  };

  const removeQuestion = (idx: number) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Vui lòng nhập tên bộ câu hỏi.");
      return;
    }
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.prompt.trim()) {
        setError(`Câu hỏi số ${i + 1} chưa có nội dung.`);
        return;
      }
      if (q.type === "image_reveal" && !q.imageUrl?.trim()) {
        setError(
          `Câu hỏi số ${i + 1} (Đoán hình) cần có hình ảnh (tải ảnh lên hoặc chọn hình minh họa).`
        );
        return;
      }
      if (q.options.some((o) => !o.trim())) {
        setError(`Câu hỏi số ${i + 1} cần điền đủ tất cả các đáp án.`);
        return;
      }
    }

    const hasImageReveal = questions.some((q) => q.type === "image_reveal");

    const savedQuiz: QuizSet = {
      id: isEditing && initialQuiz ? initialQuiz.id : `custom-${Date.now()}`,
      ownerId: isEditing && initialQuiz ? initialQuiz.ownerId : undefined,
      title: title.trim(),
      subtitle: subtitle.trim() || "Bộ câu hỏi Giáo Lý do quản trò tự soạn",
      category: category.trim() || "Tự soạn",
      badgeColor:
        isEditing && initialQuiz
          ? initialQuiz.badgeColor
          : "bg-violet-100 text-violet-800 border-violet-300",
      icon: hasImageReveal ? "🖼️" : isEditing && initialQuiz ? initialQuiz.icon : "✏️",
      questions: questions.map((q) => ({
        ...q,
        type: q.type || "multiple_choice",
        prompt: q.prompt.trim(),
        options: q.options.map((o) => o.trim()),
        explanation: q.explanation.trim(),
        imageUrl: q.type === "image_reveal" ? q.imageUrl?.trim() : undefined,
        revealStyle:
          q.type === "image_reveal" ? q.revealStyle || "tiles" : undefined,
      })),
    };

    onSave(savedQuiz, Boolean(isEditing && initialQuiz));
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-white shadow-2xl border-2 border-slate-200 overflow-hidden animate-pop-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-indigo-50/60">
          <div>
            <h3 className="font-display text-xl font-extrabold text-slate-900">
              {isEditing
                ? "Chỉnh Sửa Bộ Câu Hỏi"
                : initialQuiz
                  ? "Nhân Bản & Chỉnh Sửa Bộ Câu Hỏi"
                  : "Soạn Bộ Câu Hỏi Giáo Lý Mới"}
            </h3>
            <p className="text-xs font-bold text-slate-500">
              Hỗ trợ kết hợp Trắc nghiệm, Đúng/Sai và Đoán hình hiện ra từ từ — lưu riêng vào tài khoản của bạn
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Tên bộ câu hỏi *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Ôn tập Mùa Giáng Sinh lớp Ấu 2"
                className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 text-sm font-bold focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Chủ đề / Ngành
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="VD: Ấu Nhi / Thiếu Nhi / Nghĩa Sĩ"
                className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 text-sm font-bold focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1">
              Mô tả ngắn (không bắt buộc)
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="VD: Trò chơi đầu giờ giúp ôn bài tuần trước"
              className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 text-sm font-bold focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-lg font-extrabold text-slate-800">
                Danh sách câu hỏi ({questions.length})
              </h4>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => addQuestion("multiple_choice")}
                  className="inline-flex items-center gap-1 rounded-xl bg-sky-50 hover:bg-sky-100 px-3 py-1.5 text-xs font-extrabold text-sky-700 border border-sky-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Trắc nghiệm
                </button>
                <button
                  type="button"
                  onClick={() => addQuestion("true_false")}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 text-xs font-extrabold text-emerald-700 border border-emerald-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Đúng / Sai
                </button>
                <button
                  type="button"
                  onClick={() => addQuestion("image_reveal")}
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-extrabold text-rose-700 border border-rose-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Đoán hình hiện từ từ
                </button>
              </div>
            </div>

            {questions.map((q, qIdx) => {
              const qType: QuestionType = q.type || "multiple_choice";
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 space-y-3"
                >
                  {/* Top Row: Index + Mode Switcher + Time + Delete */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-extrabold text-white">
                        Câu {qIdx + 1}
                      </span>
                      <div className="inline-flex rounded-xl bg-white p-0.5 border border-slate-200">
                        <button
                          type="button"
                          onClick={() =>
                            changeQuestionType(qIdx, "multiple_choice")
                          }
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                            qType === "multiple_choice"
                              ? "bg-sky-500 text-white"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <ListChecks className="h-3.5 w-3.5" />
                          Trắc nghiệm
                        </button>
                        <button
                          type="button"
                          onClick={() => changeQuestionType(qIdx, "true_false")}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                            qType === "true_false"
                              ? "bg-emerald-500 text-white"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <CheckSquare className="h-3.5 w-3.5" />
                          Đúng/Sai
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            changeQuestionType(qIdx, "image_reveal")
                          }
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                            qType === "image_reveal"
                              ? "bg-rose-500 text-white"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          Đoán hình
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                        <Clock className="h-3.5 w-3.5" />
                        <select
                          value={q.timeLimit}
                          onChange={(e) =>
                            updateQuestion(qIdx, {
                              timeLimit: Number(e.target.value),
                            })
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-extrabold"
                        >
                          <option value={10}>10 giây</option>
                          <option value={15}>15 giây</option>
                          <option value={20}>20 giây</option>
                          <option value={30}>30 giây</option>
                        </select>
                      </label>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeQuestion(qIdx)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-100 cursor-pointer"
                          title="Xóa câu này"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Image Reveal Configuration Panel */}
                  {qType === "image_reveal" && (
                    <div className="rounded-xl bg-white border border-rose-200 p-3.5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-rose-700">
                          Cài đặt hình ảnh hiện ra từ từ
                        </span>
                        <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuestion(qIdx, {
                                revealStyle: "tiles" as ImageRevealStyle,
                              })
                            }
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                              (q.revealStyle || "tiles") === "tiles"
                                ? "bg-indigo-600 text-white"
                                : "text-slate-600"
                            }`}
                          >
                            <Grid2x2 className="h-3.5 w-3.5" />
                            Lật mảnh ghép
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuestion(qIdx, {
                                revealStyle: "blur" as ImageRevealStyle,
                              })
                            }
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                              q.revealStyle === "blur"
                                ? "bg-indigo-600 text-white"
                                : "text-slate-600"
                            }`}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            Rõ nét dần
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                        <div className="space-y-2">
                          <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 hover:bg-indigo-50 px-3 py-2.5 text-xs font-extrabold text-indigo-700 cursor-pointer">
                            <Upload className="h-4 w-4" />
                            <span>Tải ảnh từ máy tính</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleImageUpload(qIdx, e.target.files?.[0])
                              }
                            />
                          </label>

                          <input
                            type="url"
                            value={
                              q.imageUrl?.startsWith("data:")
                                ? ""
                                : q.imageUrl || ""
                            }
                            onChange={(e) =>
                              updateQuestion(qIdx, { imageUrl: e.target.value })
                            }
                            placeholder="Hoặc dán link ảnh (https://...)"
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold focus:border-indigo-400 focus:outline-none"
                          />

                          <div>
                            <p className="text-[11px] font-bold text-slate-500 mb-1">
                              Hoặc chọn tranh minh họa Giáo Lý có sẵn:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {CATECHISM_ILLUSTRATIONS.map((art) => (
                                <button
                                  key={art.id}
                                  type="button"
                                  onClick={() =>
                                    updateQuestion(qIdx, { imageUrl: art.url })
                                  }
                                  className={`rounded-lg px-2 py-1 text-[11px] font-bold border cursor-pointer ${
                                    q.imageUrl === art.url
                                      ? "bg-amber-100 border-amber-400 text-amber-900"
                                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                  }`}
                                >
                                  {art.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Image Preview */}
                        <div className="overflow-hidden rounded-xl border-2 border-slate-200 aspect-[16/9] bg-slate-100 flex items-center justify-center">
                          {q.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={q.imageUrl}
                              alt="Xem trước"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-bold text-slate-400">
                              Chưa có hình ảnh
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Question Prompt */}
                  <input
                    type="text"
                    value={q.prompt}
                    onChange={(e) =>
                      updateQuestion(qIdx, { prompt: e.target.value })
                    }
                    placeholder={
                      qType === "true_false"
                        ? "Nhập câu nhận định Đúng hay Sai..."
                        : qType === "image_reveal"
                          ? "Nhập câu hỏi về hình ảnh đang hiện ra..."
                          : "Nhập nội dung câu hỏi Giáo Lý..."
                    }
                    className="w-full rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold focus:border-indigo-500 focus:outline-none"
                  />

                  {/* Answer Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const style = getAnswerStyle(q, optIdx);
                      const isCorrect = q.correctIndex === optIdx;
                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center gap-2 rounded-xl border-2 p-2 bg-white transition-all ${
                            isCorrect
                              ? "border-emerald-500 ring-2 ring-emerald-100"
                              : "border-slate-200"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              updateQuestion(qIdx, { correctIndex: optIdx })
                            }
                            title="Chọn làm đáp án đúng"
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black text-white cursor-pointer ${
                              isCorrect ? "bg-emerald-500" : style.solidBg
                            }`}
                          >
                            {isCorrect
                              ? "✓"
                              : qType === "true_false"
                                ? style.shape
                                : style.label}
                          </button>
                          <input
                            type="text"
                            value={opt}
                            readOnly={qType === "true_false"}
                            onChange={(e) =>
                              updateOption(qIdx, optIdx, e.target.value)
                            }
                            placeholder={`Đáp án ${style.label}...`}
                            className="w-full text-xs sm:text-sm font-bold text-slate-800 focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[11px] font-bold text-slate-500">
                    Nhấn vào ô bên trái để đánh dấu đáp án đúng (đang chọn:{" "}
                    <span className="text-emerald-700">
                      {qType === "true_false"
                        ? q.options[q.correctIndex]
                        : `Đáp án ${getAnswerStyle(q, q.correctIndex).label}`}
                    </span>
                    ).
                  </p>

                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) =>
                      updateQuestion(qIdx, { explanation: e.target.value })
                    }
                    placeholder="Giải thích ngắn sau khi hiện đáp án (không bắt buộc)..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="btn-3d rounded-xl bg-emerald-500 hover:bg-emerald-400 px-6 py-2.5 text-sm font-extrabold text-white border-b-4 border-emerald-700 cursor-pointer"
          >
            {isEditing ? "Lưu Thay Đổi" : "Lưu Bộ Câu Hỏi"}
          </button>
        </div>
      </form>
    </div>
  );
}
