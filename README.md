# SeoulTech Student Hub

시간표는 따로 확인하고, 과제 마감일은 메모해 두고, 공부한 시간은 다시 계산해야 하는 불편함에서 출발한 학업 관리 웹 애플리케이션입니다. **SeoulTech Student Hub**는 수업 일정과 과제, 학습 기록, 강의 노트를 한곳에서 관리할 수 있도록 만든 프로젝트입니다.

서울과학기술대학교 웹프로그래밍 개인 과제로 개발했으며, 초기 정적 웹페이지에 Node.js 서버와 계정별 데이터 저장 기능을 더하고 클라우드에 배포했습니다. **학교에서 공식 운영하는 서비스가 아닌 학생 개인 프로젝트**입니다.

**서비스:** https://seoultech-student-hub.onrender.com/  
**소스 코드:** https://github.com/Lohannn03/seoultech-student-hub

## 주요 기능

### 1. 대시보드와 계정 관리

회원가입과 로그인 후 자신의 시간표, 미완료 과제 수, 이번 주 학습 시간, 저장한 노트 수를 확인할 수 있습니다. 실제 데이터가 없을 때와 있을 때의 안내 문구를 구분했습니다. 데스크톱에서는 사이드바를 접어 학습 영역을 넓힐 수 있으며, 접기 상태는 현재 브라우저에 저장됩니다.

회원가입 시 비밀번호 확인 값을 검사하며, 서로 다른 계정의 학습 데이터는 별도로 저장됩니다.

### 2. 시간표와 과제

수업은 과목·요일·시작 시간·종료 시간으로 등록합니다. 같은 요일에 겹치는 시간이 있는지 검사하고, 등록한 수업은 요일과 시간 순으로 표시합니다.

과제는 제목·과목·마감일을 입력합니다. 미완료 과제는 마감일이 가까운 순서로 정렬하며 `D-3`, `D-1`, `오늘 마감`, `기한 초과` 등의 상태를 보여 줍니다. 과제를 완료하거나 완료를 취소할 수 있고, 필요 없어진 항목은 삭제할 수 있습니다.

### 3. 학습 기록과 전체화면 집중 타이머

공부한 과목, 날짜, 시간을 분 단위로 직접 기록할 수 있습니다. 이번 주 기록을 합산해 총 학습 시간과 요일별 학습량을 표시합니다.

집중 타이머는 25분·45분·60분 중 선택하거나 원하는 시간을 입력해 시작합니다. 전체화면에서는 남은 시간, 진행률, 일시정지·완료·취소 버튼만 보여 줍니다. 대시보드로 축소하면 오른쪽 아래의 미니 타이머에서 계속 확인할 수 있고, 다시 전체화면으로 돌아갈 수도 있습니다.

완료 버튼을 누르거나 시간이 끝나면 실제 경과 시간을 학습 기록에 저장합니다. 저장 시간은 최소 1분 단위로 올림 처리합니다. 실행 중인 타이머 자체는 서버에 보관하지 않으므로 **페이지를 새로고침하면 진행 중인 타이머는 복원되지 않습니다**.

### 4. 강의 노트와 캠퍼스 정보

짧은 메모나 학습 자료의 URL을 제목과 함께 저장합니다. HTTP(S) 주소는 새 탭에서 열 수 있는 링크로 표시합니다. 노트는 계정별로 조회·삭제할 수 있으며 파일 자체를 업로드하지는 않습니다.

캠퍼스 정보에는 Open-Meteo에서 가져온 서울 날씨와 학교 공지, 학사 일정, 캠퍼스 안내, e-Class, 통합정보시스템 링크를 배치했습니다. 날씨는 사용자 위치가 아닌 **서울 고정 좌표**를 사용합니다.

## 실제로 사용해 보기

1. [서비스 페이지](https://seoultech-student-hub.onrender.com/)에 접속합니다.
2. `회원가입`으로 계정을 만들거나 기존 계정으로 로그인합니다.
3. 시간표와 과제를 등록하고, 새로고침 후에도 목록이 남아 있는지 확인합니다.
4. `학습 기록`에서 집중 타이머를 시작해 전체화면과 미니 타이머를 전환해 봅니다.
5. 학습을 완료하면 기록과 주간 통계에 결과가 반영됩니다.
6. `강의 노트`에 메모나 링크를 추가하고, 다시 로그인해 저장된 내용을 확인합니다.

Render 무료 인스턴스는 유휴 상태에서 대기 모드로 전환될 수 있어 첫 접속에 시간이 걸릴 수 있습니다.

### 시연용 계정

수업 평가 시 기능을 바로 확인할 수 있도록 초기 데이터가 있는 데모 계정을 준비했습니다.

| 항목 | 내용 |
| --- | --- |
| 이메일 | `demo@seoultech-student-hub.test` |
| 비밀번호 | 교수님께 별도 비공개 경로로 전달 |
| 계정 유형 | 일반 사용자. 관리자 권한 없음 |
| 최초 기본 데이터 | 시간표 3개 · 과제 4개 · 학습 기록 3개 · 노트 2개 |

이 이메일은 실제 메일을 수신하는 주소가 아니라 시연을 위한 로그인 식별자입니다. 데모 계정의 데이터도 변경할 수 있으므로 현재 화면의 숫자는 초기값과 다를 수 있습니다. **공개 README에 비밀번호를 기록하지 않습니다.**

## 기술 스택과 설계

| 구성 | 기술 | 담당 역할 |
| --- | --- | --- |
| 화면 | HTML, CSS, Vanilla JavaScript | 화면 표시, 폼 처리, DOM 변경, 타이머 |
| 웹 서버 | Node.js 24, Express 5 | 정적 파일 제공, 인증, 데이터 API |
| 로컬 DB | Node.js 내장 SQLite (`node:sqlite`) | 로컬 개발 및 테스트 |
| 클라우드 DB | Neon PostgreSQL, `pg` | 사용자·세션·학습 데이터 저장 |
| 배포·검증 | GitHub, Render, GitHub Actions | 버전 관리, 서버 배포, 테스트 |
| 날씨 | Open-Meteo | 서울 기상 정보 조회 |

프론트엔드는 별도 UI 프레임워크 없이 작성했습니다. Express가 HTML·CSS·JavaScript 파일을 제공하고, 브라우저에서는 `fetch`를 통해 인증 및 학습 데이터를 요청합니다.

### 데이터 흐름

```mermaid
flowchart TD
    A["브라우저<br/>HTML · CSS · JavaScript"] -->|"로그인 · 학습 데이터 API"| B["Node.js · Express<br/>server.js"]
    B --> C["인증 확인 및 입력값 검증"]
    C --> D["데이터 접근 계층<br/>database.js"]
    D -->|"로컬: DATABASE_URL 없음"| E["SQLite"]
    D -->|"클라우드: DATABASE_URL 설정"| F["Neon PostgreSQL"]
    B -->|"JSON 응답"| A
    A -->|"서울 날씨 조회"| G["Open-Meteo"]
```

사용자 학습 데이터는 브라우저 `localStorage`가 아닌 서버 데이터베이스에 저장합니다. `localStorage`에는 사이드바처럼 화면 구성에 관한 설정만 저장합니다.

## 로컬에서 실행하기

**필요한 환경:** Node.js 24.x (`package.json` 기준: `>=24.15.0 <25`), npm, Git.

```bash
git clone https://github.com/Lohannn03/seoultech-student-hub.git
cd seoultech-student-hub
npm install
npm start
```

브라우저에서 **http://localhost:3000**을 열면 됩니다. 별도의 데이터베이스 설정이 없으면 `data/studenthub.sqlite` 파일이 자동 생성됩니다. 해당 파일은 Git 추적 대상에서 제외했습니다.

개발 중 서버 파일 변경을 반영하려면 `npm run dev`를 사용합니다. Windows PowerShell에서 npm 실행 스크립트가 차단되면 `npm.cmd install`, `npm.cmd start`를 실행할 수 있습니다.

테스트 명령:

```bash
npm test
```

### 환경 변수

| 변수 | 의미 | 사용 환경 |
| --- | --- | --- |
| `PORT` | 웹 서버 포트. 기본값 `3000` | 선택 |
| `NODE_ENV` | 운영 환경에서는 `production` | 클라우드 |
| `DATABASE_URL` | PostgreSQL 연결 문자열 | 클라우드 필수 |
| `DB_PATH` | SQLite 파일 경로 변경 | 로컬 선택 |
| `DEMO_EMAIL` | 데모 계정 이메일 | 데모 생성 시 필요 |
| `DEMO_PASSWORD` | 데모 계정 비밀번호(12~128자) | 데모 생성 시 필요 |
| `DEMO_NAME` | 데모 사용자 이름, 기본값 `데모 학생` | 선택 |

로컬에서는 환경 변수 없이 시작할 수 있습니다. Render 배포 환경에서는 `DATABASE_URL`을 Neon 연결 문자열로 설정해야 데이터가 영속적으로 보관됩니다. 연결 문자열과 비밀번호는 **Render Environment** 등 서버 전용 비밀 설정에 입력하고 소스 코드에 넣지 않습니다.

서버는 데모 이메일과 비밀번호가 설정되어 있고 해당 이메일의 계정이 아직 없을 때 **한 번만** 샘플 계정과 데이터를 생성합니다. 이후 재시작·재배포로 기존 데이터를 덮어쓰지 않습니다. 계정을 만든 다음 `DEMO_PASSWORD`만 변경해도 이미 저장된 비밀번호가 변경되지는 않습니다.

## 데이터베이스와 API

### 데이터 모델

| 테이블 | 주요 컬럼 | 역할 |
| --- | --- | --- |
| `users` | `id`, `name`, `email`, `salt`, `password_hash`, `created_at` | 사용자 계정 |
| `sessions` | `token_hash`, `user_id`, `expires_at` | 로그인 세션 |
| `student_data` | `user_id`, `body`, `updated_at` | 계정별 학습 데이터 |

`student_data.body`에는 네 종류의 학습 데이터를 JSON으로 저장합니다. 다음은 구조를 보여 주기 위한 예시입니다.

```json
{
  "classes": [
    { "id": 1, "subject": "웹프로그래밍", "day": 1, "start": "09:00", "end": "10:50" }
  ],
  "tasks": [
    { "id": 2, "title": "JavaScript 과제", "subject": "웹프로그래밍", "due": "2026-12-20", "done": false }
  ],
  "sessions": [
    { "id": 3, "subject": "웹프로그래밍", "date": "2026-12-13", "minutes": 45 }
  ],
  "notes": [
    { "id": 4, "title": "6주차 정리", "content": "DOM과 이벤트 처리 요약" }
  ]
}
```

학습 자료를 변경하면 프론트엔드가 네 배열의 최신 내용을 `PUT /api/data`로 전달합니다. 서버는 로그인 세션과 데이터 형식을 확인하고 사용자별로 저장합니다. 여러 저장 요청이 빠르게 발생하는 경우 프론트엔드는 전송 순서를 관리해 이전 요청이 나중 데이터를 덮어쓰는 문제를 줄입니다.

**로컬 SQLite와 클라우드 PostgreSQL은 서로 다른 데이터베이스입니다.** 로컬 계정이나 학습 자료는 Neon으로 자동 이전되지 않습니다.

### API 목록

| Method | Endpoint | 기능 | 로그인 필요 |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | 회원가입 및 세션 발급 | 아니요 |
| `POST` | `/api/auth/login` | 로그인 및 세션 발급 | 아니요 |
| `GET` | `/api/auth/me` | 현재 로그인 사용자 확인 | 예 |
| `POST` | `/api/auth/logout` | 로그아웃 | 세션 종료용 |
| `GET` | `/api/data` | 사용자 학습 데이터 읽기 | 예 |
| `PUT` | `/api/data` | 사용자 학습 데이터 저장 | 예 |
| `GET` | `/api/health` | 서버 상태 확인 | 아니요 |

회원가입 요청 예시(실제 비밀번호가 아닌 예시 값):

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "홍길동",
  "email": "student@example.com",
  "password": "sample-password-123"
}
```

`GET /api/data`는 `classes`, `tasks`, `sessions`, `notes` 배열을 반환합니다. 로그인하지 않은 상태에서 학습 데이터 API를 호출하면 HTTP `401`을 반환합니다.

비밀번호는 salt와 scrypt를 사용해 해시하고, 로그인 세션 토큰 역시 해시 값으로 DB에 저장합니다. 브라우저 세션 쿠키에는 `HttpOnly`와 `SameSite=Strict`가 적용되며, 운영 환경에서는 `Secure` 속성이 추가됩니다. 세션 만료 시간은 7일입니다.

새로운 탭에서는 로그인 화면부터 표시합니다. 이전에 직접 로그인한 같은 탭은 서버의 `/api/auth/me` 확인을 통해 유효한 세션을 복원할 수 있습니다.

## 클라우드 배포와 검증

운영 환경은 **Render Free 웹 서버 + Neon PostgreSQL**입니다. `render.yaml`에서 빌드와 시작 명령을 관리합니다.

1. GitHub `main` 브랜치의 코드를 Render가 가져옵니다.
2. `npm install --no-audit --no-fund && npm test`로 설치와 테스트를 진행합니다.
3. 테스트가 통과하면 `npm start`로 Express를 실행합니다.
4. 서버가 Neon에 연결해 테이블을 준비하고, 설정된 경우 데모 계정과 기본 데이터를 생성합니다.
5. `/api/health`를 통해 서비스의 실행 상태를 확인합니다.

브라우저에서 데모 계정과 기본 데이터를 확인했으며, Neon SQL Editor에서 초기 `classes 3 / tasks 4 / sessions 3 / notes 2` 항목을 조회했습니다. 사용자 테스트에서는 노트 추가 후 Render 재배포가 이루어져도 데이터가 남는 것을 확인했습니다.

자세한 배포 방법은 [Render·Neon 배포 가이드](docs/DEPLOY_RENDER.md)를 참고하세요.

### 테스트

`npm test`는 Node.js 내장 테스트 러너(`node --test`)를 사용합니다. API 인증, 계정별 데이터 분리, SQLite 데이터 처리, 데모 초기화, D-Day, 집중 타이머, HTML 레이아웃 및 주요 UI 동작을 검사합니다.

확인된 CI 실행: [GitHub Actions — 42 tests passed](https://github.com/Lohannn03/seoultech-student-hub/actions/runs/48991720141)

자동 테스트 결과와 실제 브라우저/클라우드에서 확인한 동작은 구분해 기록합니다. 최신 배포가 정상인지 확인하려면 [서비스](https://seoultech-student-hub.onrender.com/)와 GitHub Actions의 최근 실행 결과를 함께 확인할 수 있습니다.

## 프로젝트 구조

```text
seoultech-student-hub/
├── index.html                 # 로그인 및 대시보드 화면
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── layout.css
│   ├── components.css
│   ├── dashboard.css
│   ├── auth.css
│   └── responsive.css
├── js/
│   ├── app.js                 # 학습 기능, 타이머, 통계, 날씨, UI 상태
│   └── auth.js                # 인증 화면 및 세션 처리
├── server.js                  # Express 서버와 API
├── database.js                # SQLite/PostgreSQL 공통 접근 계층
├── demo-data.js               # 최초 시연용 데이터
├── tests/                     # 서버·UI 회귀 테스트
├── docs/
│   ├── DEPLOY_RENDER.md
│   ├── AI_USAGE.md
│   └── FINAL_SUBMISSION_CHECKLIST.md
├── .github/workflows/
│   └── node-tests.yml         # GitHub Actions 테스트
├── .node-version
├── package.json
└── render.yaml
```

## 현재 범위와 향후 보완점

이 프로젝트는 계정별 학습 데이터 관리와 클라우드 저장을 구현한 학업 관리 프로토타입입니다. 주요 등록·조회·완료·삭제 기능은 제공하지만, 다음 기능은 아직 포함하지 않았습니다.

- 기존 시간표·노트의 직접 수정, 파일 업로드, 고급 학습 분석
- 학교 시간표 자동 연동 및 공식 포털 계정 연동
- 이메일 소유 확인, 비밀번호 재설정, 계정 삭제
- 새로고침 이후의 진행 중인 집중 타이머 복원
- 실제 개인정보를 다루는 운영 서비스 수준의 추가 보안 점검·백업·개인정보 처리 정책

Render Free의 유휴 정지와 무료 DB 사용량 제한도 운영 환경에서 고려해야 합니다.

## 개발 과정과 AI 활용

처음에는 HTML·CSS·JavaScript로 학습 관리 화면을 구성했습니다. 이후 Express와 SQLite로 계정별 저장 기능을 추가하고, Render 무료 환경의 파일 영속성 제약을 고려해 운영 데이터베이스를 Neon PostgreSQL로 구성했습니다. 마지막 단계에서는 전체화면 집중 타이머, 데모 데이터, 반응형 레이아웃 및 로그인 오류를 실제 동작에 맞춰 개선했습니다.

이 과정에서 **ChatGPT를 코드 생성·수정, 문제 분석, 테스트 및 문서 작성에 활용**했습니다. 일부 변경 사항은 AI가 GitHub 저장소에 직접 반영했습니다. 반면 프로젝트 요구사항과 기능 개선 방향 설정, Render/Neon 환경 구성, 실제 화면과 오류 확인, 재배포 후 데이터 유지 검증 등은 사용자가 수행한 작업으로 구분했습니다.

자세한 내용과 실제 요청 발췌는 [AI 활용 기록](docs/AI_USAGE.md)에 정리했습니다. 개발 과정의 화면 캡처와 주차별 수행 결과는 수업 제출 보고서에 별도로 포함했습니다.

---

**관련 문서:** [클라우드 배포](docs/DEPLOY_RENDER.md) · [AI 활용 내역](docs/AI_USAGE.md) · [최종 제출 점검표](docs/FINAL_SUBMISSION_CHECKLIST.md)

**보안:** 비밀번호, `DATABASE_URL`, 세션 쿠키, 개인정보 및 DB 파일은 공개 저장소에 포함하지 않습니다.
