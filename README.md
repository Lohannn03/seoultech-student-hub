# SeoulTech Student Hub

서울과학기술대학교 **웹프로그래밍 개인 프로젝트**로 개발한 학업 관리 웹사이트입니다. 시간표, 과제, 학습 기록과 강의 노트를 한 화면에서 관리하고, 로그인한 사용자별로 데이터를 저장합니다.

**서비스:** https://seoultech-student-hub.onrender.com

## 주요 기능

- **계정 관리:** 이메일 회원가입, 비밀번호 확인, 로그인, 로그아웃 및 세션 유지
- **시간표:** 과목·요일·수업 시간 등록 및 삭제, 시간 중복 검사
- **과제 관리:** 과제 등록·완료·삭제, 마감일까지 남은 일수(D-Day) 표시
- **학습 기록:** 공부 시간 직접 입력, 전체화면 집중 타이머(25·45·60분/직접 설정), 일시정지·완료·취소 및 주간 합계/요일별 그래프
- **강의 노트:** 제목과 짧은 메모 또는 자료 링크 등록·삭제, 계정별 저장
- **대시보드:** 로그인 사용자 이름과 학습 현황에 따른 안내 문구, 접기·펼치기가 가능한 사이드바(브라우저에 상태 저장)
- **집중 모드:** 공부 시작 시 어두운 전체화면 집중 화면 제공, 대시보드로 축소하면 학습 중인 타이머를 미니 창으로 표시하고 다시 확대 가능. 학습 완료 시 기존 학습 기록 API로 저장
- **캠퍼스 정보:** Open-Meteo API로 서울 날씨 조회, 학교 공지·학사 일정·캠퍼스 안내·e-Class·통합정보시스템 바로가기

## 화면 구성

- 기본 글자 크기 16px, 읽기 쉬운 한국어 설명과 입력 필드
- 데스크톱에서 사이드바를 약 72px로 접고 다시 펼칠 수 있으며, 상태는 해당 브라우저의 `localStorage`에 저장
- 작은 화면에서는 사이드바를 아이콘 중심으로 표시
- 로그인 이름이 `님`으로 끝나면 인사말에 `님`을 중복으로 붙이지 않음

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
│   ├── app.js            # 시간표, D-Day, 집중 타이머, 노트, 날씨 및 사이드바 상태
│   └── auth.js           # 회원가입, 로그인, 로그아웃
├── server.js             # Express 서버 및 API
├── demo-data.js          # 최초 생성 데모 학습 데이터
├── database.js           # SQLite / PostgreSQL 데이터 접근
├── tests/                # 서버 및 UI 테스트
├── render.yaml           # Render 배포 설정
└── docs/DEPLOY_RENDER.md # 배포 안내
```

## 시연용 기본 계정과 데이터

교수님 시연을 위해 서버 시작 시 데모 계정과 기본 학습 데이터를 생성할 수 있습니다. 배포 환경에 `DEMO_EMAIL`과 `DEMO_PASSWORD`를 설정하면 첫 실행 시 해당 계정에 시간표 3개, 과제 4개, 학습 기록 3개, 노트 2개가 저장됩니다.

- 비밀번호는 **12자 이상**이어야 하며 GitHub에 기록하지 않습니다.
- 계정과 데이터는 **처음 한 번만** 생성하며, 이후 서버 재시작·배포 시 수정된 내용은 유지합니다.
- 기존 학생 계정에는 영향을 주지 않으며, 별도 관리자 권한은 부여하지 않습니다.
- 데모 로그인 이메일·비밀번호는 보고서 제출 또는 교수님께 **비공개로 전달**합니다.
- 날짜가 필요한 샘플 데이터는 첫 생성 당시의 서울 날짜를 기준으로 작성합니다.

설정 방법과 확인용 SQL: [배포 가이드](docs/DEPLOY_RENDER.md).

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

클라우드 데모 계정의 초기 데이터 생성과 재배포 후 저장 데이터 유지를 확인했습니다. 계정 간 데이터 분리 기능은 자동화된 API 테스트로 확인했습니다. Render Free는 사용하지 않을 때 서버가 휴면 상태로 전환되어 첫 접속이 느릴 수 있습니다.

배포 설정 및 절차는 [Render 배포 가이드](docs/DEPLOY_RENDER.md)에 정리했습니다.

## 알려진 제한 사항

- 상세 분석, 기존 항목 수정 기능은 미구현
- 강의 노트는 짧은 텍스트 또는 외부 링크만 저장하며 파일 업로드는 지원하지 않음
- 서울 날씨는 고정 좌표 기준이며 사용자 위치를 사용하지 않음
- 이메일 소유 확인, 비밀번호 재설정 및 계정 삭제 기능은 미구현

수업 과제의 AI 활용 내역과 구현·검증 과정은 최종 프로젝트 보고서에 별도로 정리합니다.
