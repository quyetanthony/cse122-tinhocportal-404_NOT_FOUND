// main.js gọi hàm này sau khi dựng giao diện sinh viên.
(function () {
  "use strict";
  const THP = (window.THP = window.THP || {});
  THP.pages = THP.pages || {};

  THP.pages["student-quiz"] = function () {
    const byId = (id) => document.getElementById(id);
    const chapter = byId("chapter");
    // Dùng lịch sử ngay trên trang để cả liên kết ở thanh bên cũng hoạt động.
    const historyLink = document.querySelector('a[href="student-quiz.html#quiz-history"]');
    if (historyLink) historyLink.href = "#quiz-history";
    const secondsPerQuestion = 60;
    let bank, chapters, student, questions, answers, title;
    let running = false,
      index,
      started,
      deadline,
      interval;

    function element(tag, text) {
      const node = document.createElement(tag);
      node.textContent = text;
      return node;
    }

    function notice(message) {
      byId("notice").textContent = message;
      byId("notice").hidden = !message;
      byId("notice").classList.toggle("hidden", !message);
    }

    function show(panel) {
      for (const id of ["setup", "play", "result"]) byId(id).hidden = id !== panel;
    }

    function formatTime(seconds) {
      const pad = (n) => String(n).padStart(2, "0");
      return pad(Math.floor(seconds / 60)) + ":" + pad(seconds % 60);
    }

    function chapterName(q) {
      return chapters.get(String(q.chapterId)) || "Chủ đề khác";
    }

    function filterQuestions() {
      if (running) return;
      questions = bank.filter((q) => !chapter.value || String(q.chapterId) === chapter.value);
      title = chapter.value ? chapters.get(chapter.value) : "Tổng hợp";
      byId("start").disabled = !questions.length;
      byId("summary").textContent = questions.length
        ? questions.length +
          " câu · " +
          formatTime(questions.length * secondsPerQuestion) +
          " cho cả bài. Hết giờ, hệ thống tự nộp. Câu bỏ trống tính 0 điểm."
        : "Chủ đề này chưa có câu hỏi. Hãy chọn chủ đề khác.";
    }

    // Mỗi lần làm có một attemptId, mỗi câu giữ cấu trúc quizAttempts của nhóm.
    function history() {
      const rows = THP.api
        .list("quizAttempts")
        .filter(
          (row) =>
            row.studentId != null &&
            student?.id != null &&
            String(row.studentId) === String(student.id) &&
            row.status !== "archived",
        )
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      const groups = new Map();
      for (const row of rows) {
        const key = row.attemptId || row.id;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(row);
      }
      const box = byId("attempts");
      box.replaceChildren();
      if (!groups.size) box.textContent = "Bạn chưa có lần làm bài nào.";
      for (const group of Array.from(groups.values()).slice(0, 10)) {
        const first = group[0];
        const q = bank.find(
          (item) =>
            item.id != null &&
            first.quizId != null &&
            String(item.id) === String(first.quizId),
        );
        const label = first.title || first.software || (q ? chapterName(q) : "Trắc nghiệm");
        const date = new Date(first.createdAt).toLocaleString("vi-VN");
        const item = document.createElement("article");
        item.className = "card";
        item.append(element("strong", label + " · " + (first.totalScore ?? first.score) + "/10"));
        const status = first.attemptId && group.length < first.total ? " · Lưu chưa đủ câu" : "";
        item.append(element("p", date + " · " + (first.total || group.length) + " câu" + status));
        box.append(item);
      }
    }

    function start() {
      if (running || !questions.length) return;
      notice("");
      running = true;
      index = 0;
      answers = Array(questions.length).fill(null);
      started = Date.now();
      deadline = started + questions.length * secondsPerQuestion * 1000;
      show("play");
      displayQuestion();
      interval = setInterval(tick, 500);
      tick();
    }

    function tick() {
      if (!running) return;
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      byId("clock").textContent = formatTime(left);
      byId("clock").className = "badge mono " + (left <= 10 ? "badge-danger" : "badge-neutral");
      if (!left) finish();
    }

    function displayQuestion() {
      const q = questions[index];
      byId("position").textContent = "Câu " + (index + 1) + " / " + questions.length;
      byId("progress").max = questions.length;
      byId("progress").value = index;
      byId("topic").textContent = chapterName(q);
      byId("question").textContent = q.question;
      byId("feedback").className = "mt-2";
      byId("feedback").textContent = "";
      byId("next").disabled = true;
      byId("next").textContent = index + 1 === questions.length ? "Xem kết quả" : "Câu tiếp theo";
      const options = byId("options");
      options.replaceChildren();
      q.options.forEach((text, i) => {
        const button = element("button", String.fromCharCode(65 + i) + ". " + text);
        button.type = "button";
        button.className = "btn btn-secondary";
        button.addEventListener("click", () => selectAnswer(i));
        options.append(button);
      });
      byId("question").focus();
    }

    function selectAnswer(choice) {
      if (!running || answers[index] !== null) return;
      if (Date.now() >= deadline) return finish();
      const q = questions[index];
      answers[index] = choice;
      const right = choice === q.correctIndex;
      const buttons = byId("options").children;
      for (const button of buttons) button.disabled = true;
      buttons[q.correctIndex].className = "btn btn-success";
      if (!right) buttons[choice].className = "btn btn-danger";
      const feedback = byId("feedback");
      feedback.className = "mt-2 alert " + (right ? "alert-success" : "alert-warning");
      feedback.textContent =
        (right ? "Chính xác! " : "Chưa đúng. Đáp án đúng là " + q.options[q.correctIndex] + ". ") +
        (q.explanation || "");
      byId("progress").value = index + 1;
      byId("next").disabled = false;
      byId("next").focus();
    }

    function finish() {
      if (!running) return;
      running = false;
      clearInterval(interval);
      const now = Date.now();
      const total = questions.length;
      const correct = questions.filter((q, i) => answers[i] === q.correctIndex).length;
      const blank = answers.filter((a) => a === null).length;
      const totalScore = Number(((10 * correct) / total).toFixed(1));
      const durationSec = Math.max(0, Math.ceil((Math.min(now, deadline) - started) / 1000));
      show("result");
      byId("score").textContent =
        (now >= deadline ? "Hết giờ · " : "") + title + " · " + totalScore + "/10";
      byId("detail").textContent =
        correct +
        " đúng · " +
        (total - correct - blank) +
        " sai · " +
        blank +
        " bỏ trống · " +
        formatTime(durationSec);
      const review = byId("review");
      review.replaceChildren();
      questions.forEach((q, i) => {
        const item = document.createElement("article");
        item.className = "card";
        const chosen = answers[i] === null ? "Bỏ trống" : q.options[answers[i]];
        item.append(
          element("strong", i + 1 + ". " + q.question),
          element("p", "Bạn chọn: " + chosen + " · Đáp án: " + q.options[q.correctIndex]),
          element("p", q.explanation || ""),
        );
        review.append(item);
      });
      byId("score").focus();

      const status = byId("save-status");
      let saved = 0;
      try {
        const current = THP.auth.getCurrentUser();
        if (String(current.id) !== String(student.id) || current.role !== "student") {
          status.textContent = "Phiên đăng nhập đã thay đổi. Không lưu điểm. Hãy tải lại trang.";
          return;
        }
        const attemptId = window.crypto?.randomUUID?.() || now + "-" + Math.random();
        questions.forEach((q, i) => {
          THP.api.create("quizAttempts", {
            attemptId,
            title,
            total,
            correct,
            totalScore,
            durationSec,
            studentId: student.id,
            chapterId: q.chapterId,
            quizId: q.id,
            selectedIndex: answers[i],
            score: answers[i] === q.correctIndex ? 10 : 0,
            status: "completed",
          });
          saved++;
        });
        status.textContent = "Đã lưu kết quả trên trình duyệt này.";
      } catch {
        status.textContent =
          "Chỉ lưu được " + saved + "/" + total + " câu. Hãy kiểm tra bộ nhớ trình duyệt.";
      }
      try {
        history();
      } catch {
        notice("Không đọc được lịch sử làm bài.");
      }
    }

    try {
      student = THP.auth.getCurrentUser();
      if (student.role !== "student") {
        notice("Hãy đăng nhập bằng tài khoản sinh viên để làm bài.");
        byId("summary").textContent = "";
        return;
      }
      chapters = new Map(
        THP.api
          .list("chapters")
          .filter((c) => c.status !== "archived")
          .map((c) => [String(c.id), c.title]),
      );
      bank = THP.api
        .list("quizzes")
        .filter(
          (q) =>
            q.status !== "archived" &&
            chapters.has(String(q.chapterId)) &&
            q.question &&
            Array.isArray(q.options) &&
            q.options.length >= 2 &&
            Number.isInteger(q.correctIndex) &&
            q.correctIndex >= 0 &&
            q.correctIndex < q.options.length,
        );
      chapter.append(new Option("Tất cả chủ đề", ""));
      chapters.forEach((name, id) => chapter.append(new Option(name, id)));
      filterQuestions();
    } catch {
      byId("summary").textContent = "";
      notice("Không tải được câu hỏi. Kiểm tra dữ liệu mẫu và tải lại trang.");
      return;
    }

    chapter.addEventListener("change", filterQuestions);
    byId("start").addEventListener("click", start);
    byId("retry").addEventListener("click", start);
    byId("choose").addEventListener("click", () => {
      show("setup");
      chapter.focus();
    });
    byId("next").addEventListener("click", () => {
      if (!running || answers[index] === null) return;
      if (Date.now() >= deadline || index + 1 === questions.length) return finish();
      index++;
      displayQuestion();
    });
    byId("submit").addEventListener("click", () => {
      const remaining = answers.filter((a) => a === null).length;
      if (!remaining || window.confirm("Còn " + remaining + " câu chưa trả lời. Bạn muốn nộp bài?"))
        finish();
      else tick();
    });
    document.addEventListener("visibilitychange", tick);
    try {
      history();
    } catch {
      notice("Không đọc được lịch sử làm bài.");
    }
  };
})();
