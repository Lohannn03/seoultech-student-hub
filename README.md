# SeoulTech Student Hub

> 서울과학기술대학교 학생들을 위한 스마트 대학생활 통합 관리 웹 플랫폼

**개발 상태:** 로컬 Express 인증/대시보드 동작 확인. Render Free + Neon PostgreSQL 연동 코드 및 Blueprint 추가 (실제 클라우드 배포·실행은 미완료).
**프로젝트 유형:** 웹프로그래밍 개인 프로젝트  
**웹사이트:** Express 서버 로컬 `http://localhost:3000` 또는 변경된 로컬 포트 (클라우드 URL은 Render 배포 후 추가)
**GitHub:** https://github.com/Lohannn03/seoultech-student-hub

---

## 1. 프로젝트 소개

**SeoulTech Student Hub**는 학생들이 시간표, 과제와 제출 기한, 학습 기록 등을 하나의 웹페이지에서 관리할 수 있도록 기획한 통합 학습 관리 프로젝트입니다.

서로 다른 곳에 흩어져 있는 학업 정보를 한 화면에서 확인할 수 있는 대시보드를 제공하고, HTML5, CSS3, JavaScript 및 DOM API를 활용해 웹프로그래밍 수업에서 학습한 내용을 실제 서비스 형태로 구현하는 것을 목표로 합니다.

현재는 **시간표·과제 관리, 학습 시간 기록, 학생별 계정 및 서버 DB 저장, 서울 날씨 API 연동** 기능의 코드를 구현한 상태입니다. 로컬에서는 SQLite, 클라우드에서는 PostgreSQL을 사용하도록 구성했습니다. 그 외 일부 기능은 화면 구성만 완료되었거나 향후 개발 예정입니다.

## 2. 프로젝트 목표

- 대시보드에서 주요 학업 정보를 한눈에 확인할 수 있는 UI 구성
- 사용자가 시간표와 과제를 직접 등록하고 관리하는 기능 구현
- JavaScript의 DOM 조작과 이벤트 처리 기법 적용
- 반응형 레이아웃을 이용하여 다양한 화면 크기에 대응
- 계정별 로그인 및 서버 데이터베이스(SQLite / PostgreSQL)를 이용한 개인 학습 데이터 분리
- 공개 API를 활용한 외부 정보 연동

## 3. 주요 기능 및 개발 현황

| 기능 | 세부 내용 | 상태 |
| --- | --- | --- |
| 대시보드 | 요약 카드 및 주요 콘텐츠 영역 표시 | 기본 UI 구현 |
| 메뉴 내비게이션 | 사이드바 메뉴 선택 시 해당 영역 이동 및 활성 메뉴 표시 | 구현 |
| 시간표 관리 | 과목명, 요일, 시작·종료 시간 입력 및 목록 표시 | 구현 |
| 시간표 검증 | 시간 입력 유효성 및 동일 요일의 수업 시간 중복 검사 | 구현 |
| 수업 삭제 | 등록한 수업을 목록에서 삭제 | 구현 |
| 과제 관리 | 과제명, 과목명, 제출 마감일 입력 및 목록 표시 | 구현 |
| 과제 상태 관리 | 완료/미완료 변경 및 과제 삭제 | 구현 |
| 대시보드 수치 갱신 | 등록된 수업 수 및 미완료 과제 수 갱신 | 구현 |
| 반응형 디자인 | 미디어 쿼리를 활용한 화면 크기별 레이아웃 | CSS 적용 |
| 학습 시간 기록 | 과목·날짜·학습 분 입력, 목록 표시·삭제, 주간 합계 | 구현 |
| 학습 자료 관리 | 노트 및 자료 등록·관리 | 개발 예정 |
| 통계 시각화 | 이번 주 요일별 학습 시간 막대 표시 | 기본 구현 |
| 데이터 저장 | 로컬 SQLite, 클라우드 Neon PostgreSQL에 사용자별 데이터 저장/조회 | 코드 구현, 클라우드 검증 필요 |
| 공개 API 연동 | Open-Meteo의 서울 기온·습도·날씨 데이터 조회 | 구현 |
| Node.js + Express 웹 서버 | 정적 HTML/CSS/JS 파일 제공 | 코드 구현, 실행 검증 필요 |
| 서버 상태 확인 API | `GET /api/health` (HTTP 200 + JSON) | 코드 구현, 실행 검증 필요 |
| HTTP 동작 테스트 | `node --test` 기반 서버 응답 테스트 | 테스트 코드 작성, 실행 검증 필요 |
| 클라우드 Express 배포 | Render Free + Neon Free 연결 | 배포 설정 완료, 실제 배포 필요 |
| 로그인/계정 관리 | 이메일 회원가입·로그인·로그아웃, 서버 세션 쿠키 | 코드 구현, 실제 검증 필요 |

> **주의:** 로그인 버전은 **Node.js/Express 서버가 필요합니다.** GitHub Pages는 정적 호스팅이므로 인증 및 저장 API를 실행하지 않습니다. 로컬 데이터는 SQLite에, 실제 클라우드 데이터는 Neon PostgreSQL에 저장하도록 설계되었습니다. 로컬 SQLite와 Neon 사이의 데이터는 자동 이전되지 않습니다.

## 4. 사용 기술

### 현재 적용 기술

- **HTML5:** 시맨틱 태그를 이용한 웹페이지 구조 작성
- **CSS3:** 레이아웃, 컴포넌트 스타일 및 반응형 디자인
- **JavaScript (Vanilla JS):** 입력 데이터 및 사용자 이벤트 처리
- **DOM API:** 요소 생성, 내용 갱신, 이벤트 리스너 등록
- **SQLite (Node.js 내장 node:sqlite):** 로컬 사용자 계정, 세션 및 학습 데이터 저장
- **PostgreSQL (Neon) + pg:** 클라우드 사용자 계정, 세션 및 학습 데이터 저장
- **JSON:** 브라우저와 Express 서버 사이의 데이터 요청/응답
- **Fetch API:** Open-Meteo의 서울 현재 날씨 JSON 응답 조회
- **Git / GitHub:** 소스 코드 버전 관리
- **GitHub Pages:** 기존 정적 웹사이트 배포
- **Node.js 24 / Express:** 웹 서버, REST API, 계정별 인증 및 데이터 저장

### 향후 도입 검토 기술

- **노트 관리 기능:** 강의별 텍스트 노트의 입력·조회·삭제
- **기능별 테스트 및 개선:** 주요 사용 시나리오 및 접근성 점검
- **선택적 추가 기능:** 데이터 내보내기, 상세 통계 등

## 5. 프로젝트 구조

```text
seoultech-student-hub/
├── index.html
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── layout.css
│   ├── components.css
│   ├── dashboard.css
│   └── responsive.css
├── js/
│   ├── app.js
│   └── auth.js
├── tests/
│   └── server.test.js
├── server.js
├── database.js
├── data/                   # 서버 실행 시 생성 (Git 추적 제외)
│   └── studenthub.sqlite
├── package.json
├── .gitignore
├── .node-version
├── render.yaml
├── docs/
│   └── DEPLOY_RENDER.md
└── README.md
```

| 파일 | 역할 |
| --- | --- |
| `index.html` | 대시보드 화면 및 입력 폼 구성 |
| `css/reset.css` | 기본 브라우저 스타일 초기화 |
| `css/variables.css` | 색상, 글꼴, 크기 등 공통 CSS 변수 |
| `css/layout.css` | 사이드바 및 메인 화면 레이아웃 |
| `css/components.css` | 공통 UI 컴포넌트 스타일 |
| `css/dashboard.css` | 대시보드 카드, 입력 폼 및 목록 스타일 |
| `css/responsive.css` | 화면 크기별 반응형 스타일 |
| `js/app.js` | 시간표·과제·학습 기록, 계정별 API 동기화 및 날씨 API 로직 |
| `js/auth.js` | 로그인/회원가입 화면 및 로그인 세션 상태 관리 |
| `css/auth.css` | 계정 화면과 로그아웃 버튼 스타일 |
| `server.js` | Express 서버, 계정 생성/로그인, 세션 검증, REST API 및 404 처리 |
| `database.js` | SQLite(로컬) / PostgreSQL(클라우드) 데이터베이스 선택 및 데이터 접근 |
| `package.json` | Node.js 실행 명령, Express 및 pg 의존성 설정 |
| `tests/server.test.js` | 정적 파일, JSON API, 오류 상태의 HTTP 자동 테스트 |
| `.gitignore` | node_modules 및 로컬 환경 파일의 Git 추적 제외 |
| `.node-version` | 클라우드용 Node.js 버전 지정 (24.22.1) |
| `render.yaml` | Render **Free** Web Service 및 비밀 `DATABASE_URL` 설정 |
| `docs/DEPLOY_RENDER.md` | Render Free + Neon Free 연동, 검증 및 제한 사항 |

## 6. 실행 방법

### 온라인 실행

다음 주소에서 웹사이트를 확인할 수 있습니다.

**https://lohannn03.github.io/seoultech-student-hub/**

### 로컬 실행 — Node.js + Express (5주차)

**사전 준비:** **Node.js 24.15 이상(24.x)** 및 npm 설치. `node:sqlite` 내장 모듈을 사용하므로 현재 개발한 서버 코드는 Node.js 20에서 실행하지 않도록 설정했습니다.

1. 프로젝트를 복제합니다.

   ```bash
   git clone https://github.com/Lohannn03/seoultech-student-hub.git
   ```

2. 프로젝트 디렉터리로 이동합니다.

   ```bash
   cd seoultech-student-hub
   ```

3. 의존성을 설치합니다.

   ```bash
   npm install
   ```

4. Express 웹 서버를 실행합니다.

   ```bash
   npm start
   ```

5. 브라우저에서 `http://localhost:3000`에 접속합니다. **회원가입** 후 로그인하면 개인 대시보드가 열립니다. 상태 확인 API는 `http://localhost:3000/api/health`입니다.

6. 테스트 코드를 실행하려면 다음 명령어를 사용합니다.

   ```bash
   npm test
   ```

포트를 변경하려면 서버 실행 시 `PORT` 환경 변수를 설정할 수 있습니다.

**검증 상태:** 사용자가 로컬 웹페이지의 회원가입 후 대시보드 접근 화면과 `npm test` 결과 `6 passed / 0 failed`를 확인했습니다. 계정 A/B 간 데이터 분리, 서버 재시작 후 보존 등의 모든 사용자 시나리오는 아직 실제 브라우저에서 검증되지 않았습니다.

기존 GitHub Pages 주소는 프론트엔드 정적 배포 주소이며 **로그인 기능이 작동하지 않습니다.** 인증 기능은 Express 서버 주소를 사용해야 합니다. 클라우드 Express 배포는 별도로 진행해야 합니다.

## 7. 기본 사용 방법

### 시간표 관리

1. **시간표 관리** 영역에서 과목명을 입력합니다.
2. 수업 요일, 시작 시간 및 종료 시간을 선택합니다.
3. **수업 추가** 버튼을 클릭합니다.
4. 등록된 시간표를 확인하고 필요하면 **삭제** 버튼을 사용합니다.

같은 요일에 수업 시간이 중복되거나 종료 시간이 시작 시간보다 빠르거나 같은 경우에는 등록할 수 없도록 입력값 검증 로직을 적용하였습니다.

### 과제 관리

1. **과제 관리** 영역에서 과제명과 과목명을 입력합니다.
2. 제출 마감일을 선택합니다.
3. **과제 추가** 버튼을 클릭합니다.
4. 등록된 과제에 대해 **완료**, **취소** 또는 **삭제** 기능을 사용할 수 있습니다.

완료하지 않은 과제의 개수는 대시보드에 반영됩니다.

### 학습 기록 관리

1. **학습 기록** 영역에서 과목명, 학습 날짜 및 학습 시간(분)을 입력합니다.
2. **학습 기록 추가**를 선택하면 목록과 주간 학습 시간에 반영됩니다.
3. 기록을 삭제하면 주간 합계와 막대 표시가 갱신됩니다.
4. 날짜 기준 주간 합산 범위는 월요일부터 일요일까지입니다.

### 서울 날씨 정보

캠퍼스 정보 영역에서 Open-Meteo 공개 API를 활용하여 서울 좌표 기준의 현재 기온, 습도, 날씨 코드를 조회합니다. **날씨 새로고침** 버튼으로 다시 요청할 수 있습니다. 네트워크나 API 오류가 발생할 경우 오류 안내 문구가 표시됩니다.

### 계정별 서버 데이터 저장 (현재 버전)

시간표, 과제, 학습 기록을 변경하면 브라우저에서 `PUT /api/data`로 JSON을 전송하며, Express 서버가 현재 로그인 세션의 `user_id`에 해당하는 데이터를 로컬 SQLite 또는 클라우드 PostgreSQL에 저장합니다. 페이지를 다시 열면 `GET /api/data`를 요청하여 데이터가 복원됩니다. 이전 4주차 버전에서는 `localStorage`를 사용했지만, 현재 로그인 버전은 서버 SQLite를 사용하며 기존 `localStorage` 자료가 자동 이전되지는 않습니다.

## 8. 학생 계정 및 데이터 처리

### 가입 및 로그인

1. 이메일, 이름, 10자 이상의 비밀번호를 입력하여 계정을 생성합니다.
2. 서버가 사용자 비밀번호를 salt + scrypt 해시로 처리하고 서버 데이터베이스에 저장합니다. 평문 비밀번호는 저장하지 않습니다.
3. 로그인 성공 시 서버가 무작위 세션 토큰을 발급하고, 브라우저에는 `HttpOnly`, `SameSite=Strict` 쿠키를 설정합니다. HTTPS 운영 환경에서는 `Secure` 속성을 적용합니다.
4. 인증된 사용자만 `GET /api/data` 및 `PUT /api/data`를 통해 개인 데이터를 읽고 수정할 수 있습니다.
5. 로그아웃하면 서버의 세션 정보가 삭제되고 개인 대시보드는 로그인 화면으로 전환됩니다.

### 계정별 데이터 저장

- 로컬 데이터베이스: `data/studenthub.sqlite` (기본 위치), `DB_PATH`로 경로 변경 가능.
- 클라우드 데이터베이스: `DATABASE_URL`로 연결한 Neon PostgreSQL. 연결 문자열은 Render 환경 변수에서만 설정합니다.
- 주요 테이블: `users`, `sessions`, `student_data`.
- 개인 학습 데이터: `classes`, `tasks`, `sessions` JSON.
- 모든 개인 학습 데이터 요청은 **로그인 세션에 연결된 user_id**를 기준으로 처리합니다.
- 기존 브라우저 `localStorage` 자료는 개인 계정으로 자동 전송하지 않습니다.
- 계정 등록 기능은 일반 이메일 형식만 검사하며, **실제 SeoulTech 재학생 신원이나 이메일 소유 여부를 확인하지 않습니다.**

### 서버 API

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| POST | `/api/auth/register` | 학생 계정 생성 |
| POST | `/api/auth/login` | 계정 로그인 |
| GET | `/api/auth/me` | 현재 로그인한 사용자 조회 |
| POST | `/api/auth/logout` | 세션 종료 |
| GET | `/api/data` | 현재 사용자의 학습 데이터 불러오기 |
| PUT | `/api/data` | 현재 사용자의 학습 데이터 저장 |
| GET | `/api/health` | 서버 상태 확인 |

### 클라우드 배포 시 주의

배포 구조는 **Render Free + Neon PostgreSQL Free**로 변경했습니다. Render Free의 디스크는 임시 저장소이므로 SQLite 파일 보존에 사용하지 않습니다.

- `render.yaml`: `plan: free`, `NODE_ENV=production`, `DATABASE_URL`(secret).
- `database.js`: `DATABASE_URL`이 있으면 PostgreSQL, 없으면 로컬 SQLite 사용.
- Neon에서 발급한 연결 문자열은 비밀 정보이므로 GitHub 저장소에 기록하지 않습니다.
- 로컬 SQLite 계정과 학습 자료는 Neon으로 자동 이전되지 않습니다.
- 클라우드 서버 및 Neon 프로젝트는 아직 생성·검증되지 않았습니다.

**무료 배포 절차:** [Render + Neon 배포 가이드](docs/DEPLOY_RENDER.md)

## 9. 주차별 개발 진행 상황

| 주차 | 수행 내용 | 진행 상태 |
| --- | --- | --- |
| **1주차** | 프로젝트 주제 선정, 주요 기능 및 개발 일정 계획 | 완료 |
| **2주차** | 요구사항 분석, HTML5 구조 설계, CSS3 기본 대시보드 및 반응형 UI 구현 | 완료 |
| **3주차** | JavaScript 및 DOM API 기반 메뉴 이동, 시간표 관리, 과제 관리 기능 구현 | 코드 구현 완료 |
| **4주차** | localStorage 저장·복원, 학습 시간 기록·주간 합계, Open-Meteo 날씨 API 연동 | 코드 구현 완료 |
| **5주차** | Node.js/Express 서버 구성, 정적 파일 제공, JSON 상태 확인 API 및 HTTP 테스트 코드 작성 | 코드 작성 완료, 실행 검증 필요 |
| **6주차** | Render Free + Neon Free 설정 및 PostgreSQL 연동 코드 추가, 실제 서비스 생성/검증 예정 | 코드 및 설정 완료, 실배포 대기 |
| **추가 기능** | 회원가입/로그인/로그아웃, SQLite 계정별 저장 | 코드 구현, 실사용 테스트 필요 |

## 10. 향후 개발 계획

### 6주차 – 클라우드 배포, 통합 테스트 및 최종 개선

- 로컬 API 테스트 결과를 문서화하고 두 계정의 데이터 분리 및 로그인 유지 추가 검증
- Node.js/Express 서버의 클라우드 배포 및 공개 URL 검증
- 시간표·과제·학습 기록의 등록/삭제/새로고침 복원 테스트
- Open-Meteo API 통신 성공·실패 상태 확인
- 모바일·데스크톱 반응형 화면 및 접근성 점검
- 레이아웃, 안내 문구, 입력값 검증 및 오류 처리 개선
- README, AI 활용 내역, 모듈/데이터 처리 설명, 화면 캡처, 최종 보고서 및 발표/시연 자료 정리

## 11. 현재 한계

- 로컬에서는 SQLite, 클라우드에서는 Neon PostgreSQL에 계정별 데이터가 저장됩니다. 실제 무료 클라우드 배포 및 데이터 보존 테스트는 아직 미완료입니다.
- 시간표와 과제 기능은 기본적인 등록·조회·상태 변경·삭제 중심으로 구성되어 있습니다. 기존 항목을 직접 수정하는 기능은 구현하지 않았습니다.
- 학습 기록 및 주간 막대 표시는 기본 수준으로 구현하였으며, 강의 자료 관리와 상세 분석 기능은 미구현입니다.
- 날씨 API는 서울 고정 좌표를 이용하므로 사용자의 실제 위치 기반 날씨 정보는 아닙니다.
- 이메일 소유 확인, 비밀번호 찾기, 계정 삭제 기능은 아직 구현되지 않았습니다. 계정 기능의 실제 브라우저 테스트가 필요합니다.
- 브라우저별·기기별 실제 동작, Express 서버 구동 및 API 응답 테스트 결과는 아직 별도 확인이 필요합니다.
- Express 서버 클라우드 서비스를 아직 생성하지 않았습니다. Render + Neon 연동 코드와 설정만 GitHub에 반영했습니다. 현재 GitHub Pages에서는 계정 API가 작동하지 않습니다.

## 12. 프로젝트 정보

- **프로젝트명:** SeoulTech Student Hub
- **설명:** 스마트 대학생활 통합 관리 플랫폼
- **수업:** 웹프로그래밍
- **소속:** 서울과학기술대학교 컴퓨터공학과
- **개발 형태:** 개인 프로젝트
- **저장소:** [GitHub Repository](https://github.com/Lohannn03/seoultech-student-hub)

---

**SeoulTech Student Hub** — 대학생활을 더 체계적으로 관리하기 위한 웹프로그래밍 프로젝트.
