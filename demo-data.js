"use strict";

// Example data for a single demo account. Dates follow the Seoul calendar.
function buildDemoData(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(now);
  const fields = Object.fromEntries(parts.filter(part => part.type !== "literal").map(part => [part.type, Number(part.value)]));
  const today = new Date(Date.UTC(fields.year, fields.month - 1, fields.day));
  const dateOffset = days => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  };
  const mondayOffset = -(today.getUTCDay() + 6) % 7;

  return {
    classes: [
      { id: 1, subject: "웹프로그래밍", day: 1, start: "09:00", end: "10:50" },
      { id: 2, subject: "자료구조", day: 3, start: "13:00", end: "14:50" },
      { id: 3, subject: "컴퓨터보안", day: 5, start: "10:00", end: "11:50" }
    ],
    tasks: [
      { id: 4, title: "JavaScript 과제 제출", subject: "웹프로그래밍", due: dateOffset(1), done: false },
      { id: 5, title: "자료구조 연습문제", subject: "자료구조", due: dateOffset(3), done: false },
      { id: 6, title: "컴퓨터보안 발표 자료", subject: "컴퓨터보안", due: dateOffset(7), done: false },
      { id: 7, title: "기초 실습 정리", subject: "웹프로그래밍", due: dateOffset(-1), done: true }
    ],
    sessions: [
      { id: 8, subject: "웹프로그래밍", date: dateOffset(0), minutes: 45 },
      { id: 9, subject: "자료구조", date: dateOffset(mondayOffset), minutes: 60 },
      { id: 10, subject: "컴퓨터보안", date: dateOffset(0), minutes: 30 }
    ],
    notes: [
      { id: 11, title: "웹프로그래밍 수업 정리", content: "HTML/CSS/JavaScript로 화면을 구성하고 Express API로 학습 데이터를 저장한다." },
      { id: 12, title: "학교 공지사항", content: "https://www.seoultech.ac.kr/service/info/notice/" }
    ]
  };
}

module.exports = { buildDemoData };
