# SeoulTech Student Hub

서울과학기술대학교 **웹프로그래밍 개인 프로젝트**로 개발한 학업 관리 웹사이트입니다. 시간표, 과제, 학습 기록과 강의 노트를 한 화면에서 관리하고, 로그인한 사용자별로 데이터를 저장합니다.

**서비스:** https://seoultech-student-hub.onrender.com

## 주요 기능

- **계정 관리:** 이메일 회원가입, 로그인, 로그아웃 및 세션 유지
- **시간표:** 과목·요일·수업 시간 등록 및 삭제, 시간 중복 검사
- **과제 관리:** 과제 등록·완료·삭제, 마감일까지 남은 일수(D-Day) 표시
- **학습 기록:** 공부 시간 직접 입력 및 집중 타이머(25·45·60분/직접 설정), 주간 합계와 요일별 그래프
- **강의 노트:** 제목과 짧은 메모 또는 자료 링크 등록·삭제, 계정별 저장
- **대시보드:** 로그인 사용자 이름과 학습 현황 표시
- **캠퍼스 정보:** Open-Meteo API로 서울 날씨 조회, 학교 공지·학사 일정·캠퍼스 안내 링크

상세 학습 분석은 아직 구현하지 않았습니다.

## 기술 스택

| 구분 | 기술 |
| --- | --- |
| Frontend | HTML, CSS, Vanilla JavaScript |
| Backend | Node.js 24, Express 5 |
| Database | SQLite (로컬), PostgreSQL / Neon (클라우드) |
| 배포 | Render Free, GitHub |
| 외부 API | Open-Meteo |

## 실행 방법

Node.js **24.15 이상, 24.x 버전**이 필요합니다.

```bash
git clone https://github.com/Lohannn03/seoultech-student-hub.git
cd seoultech-student-hub
npm install
npm start
```

브라우저에서 `http://localhost:3000`에 접속합니다. Windows PowerShell에서 `npm.ps1` 실행이 차단되면 `npm` 대신 `npm.cmd`를 사용하면 됩니다.

테스트 실행:

```bash
npm test
```

테스트 코드는 정적 파일 제공, HTTP 응답, 인증, 사용자별 데이터 접근 및 주요 UI 변경 사항을 확인합니다.

## 프로젝트 구조

```text
seoultech-student-hub/
├── index.html            # 대시보드 및 로그인 화면
├── css/                  # 레이아웃, 컴포넌트, 반응형 스타일
├── js/
│   ├── app.js            # 시간표, 과제 D-Day, 집중 타이머, 노트, 날씨
│   └── auth.js           # 회원가입, 로그인, 로그아웃
├── server.js             # Express 서버 및 API
├── database.js           # SQLite / PostgreSQL 데이터 접근
├── tests/                # 서버 및 UI 테스트
├── render.yaml           # Render 배포 설정
└── docs/DEPLOY_RENDER.md # 배포 안내
```

## 데이터 저장

프론트엔드는 `fetch`로 Express API를 호출합니다. 서버는 로그인 세션을 확인한 뒤 해당 사용자의 시간표·과제·학습 기록·노트를 읽거나 저장합니다. 기존 계정 데이터에 `notes`가 없는 경우에는 빈 목록으로 처리합니다.

- **로컬:** `data/studenthub.sqlite`에 저장
- **클라우드:** Render에서 `DATABASE_URL`로 연결한 Neon PostgreSQL에 저장
- **테이블:** `users`, `sessions`, `student_data`
- **인증:** salt와 scrypt를 이용한 비밀번호 해시, `HttpOnly` 세션 쿠키

로컬 SQLite와 클라우드 PostgreSQL은 별개의 데이터베이스이며, 계정과 학습 기록이 자동으로 동기화되지는 않습니다. 데이터베이스 연결 문자열과 SQLite 파일은 GitHub에 올리지 않습니다.

### API

| Method | Endpoint | 설명 |
| --- | --- | --- |
| `POST` | `/api/auth/register` | 회원가입 |
| `POST` | `/api/auth/login` | 로그인 |
| `GET` | `/api/auth/me` | 로그인 사용자 확인 |
| `POST` | `/api/auth/logout` | 로그아웃 |
| `GET` | `/api/data` | 학습 데이터 조회 |
| `PUT` | `/api/data` | 학습 데이터 저장 |
| `GET` | `/api/health` | 서버 상태 확인 |

## 배포 및 현재 상태

Render Free에서 웹 서비스가 **Live** 상태로 배포되었으며, Neon PostgreSQL의 `users` 테이블에 클라우드에서 생성한 계정이 저장된 것을 확인했습니다.

현재 추가 검증이 필요한 항목은 서버 재시작·재배포 후 데이터 유지 여부와 여러 계정 간 데이터 분리 동작입니다. Render Free는 사용하지 않을 때 서버가 휴면 상태로 전환되어 첫 접속이 느릴 수 있습니다.

배포 설정 및 절차는 [Render 배포 가이드](docs/DEPLOY_RENDER.md)에 정리했습니다.

## 알려진 제한 사항

- 상세 분석, 기존 항목 수정 기능은 미구현
- 강의 노트는 짧은 텍스트 또는 외부 링크만 저장하며 파일 업로드는 지원하지 않음
- 서울 날씨는 고정 좌표 기준이며 사용자 위치를 사용하지 않음
- 이메일 소유 확인, 비밀번호 재설정 및 계정 삭제 기능은 미구현

수업 과제의 AI 활용 내역과 구현·검증 과정은 최종 프로젝트 보고서에 별도로 정리합니다.
