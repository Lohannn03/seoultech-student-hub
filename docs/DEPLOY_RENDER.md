# Render 클라우드 배포 가이드

프로젝트: **SeoulTech Student Hub**  
배포 환경: **Node.js 24 + Express + SQLite (Persistent Disk)**  
상태: GitHub에 배포 설정만 추가한 단계. Render 서비스 생성 및 공개 URL 확인은 별도 진행이 필요합니다.

## 1. 중요한 주의사항

- Render의 **Free Web Service는 Persistent Disk를 지원하지 않습니다.** 이 프로젝트는 SQLite로 사용자 계정과 학습 기록을 저장하므로 **유료 웹 서비스 및 디스크**를 사용합니다.
- 저장소의 `render.yaml`에는 `plan: starter` 및 `disk.sizeGB: 1`이 설정되어 있습니다. **Render에서 실제 서비스 생성/유료 결제 승인 전에 비용을 확인하세요.**
- GitHub Pages URL은 기존 정적 호스팅 주소입니다. Express 회원가입과 로그인 기능은 **Render의 HTTPS 웹 서비스 URL**에서 확인해야 합니다.
- 로컬 컴퓨터의 `data/studenthub.sqlite`는 Render에 자동 업로드되지 않습니다. 첫 클라우드 배포는 기본적으로 **새 데이터베이스**를 생성합니다.
- 학습용 프로젝트입니다. 이메일 소유 확인, 비밀번호 복구, 계정 삭제 등의 운영 서비스 기능은 아직 없습니다. 실제 개인 정보나 다른 서비스에서 쓰는 비밀번호를 테스트 계정에 사용하지 마세요.

## 2. GitHub 준비

Repository: https://github.com/Lohannn03/seoultech-student-hub

다음 파일을 확인하세요.

- `render.yaml` — Web Service, Node.js, 배포 명령어 및 Persistent Disk
- `.node-version` — Node.js 24.22.1
- `server.js` — Express 서버, API, SQLite
- `package.json` — `npm start`, `npm test`
- `tests/server.test.js` — 서버/계정 기능의 자동 테스트

로컬에 변경 사항이 있다면 먼저 `git status`로 확인합니다. `package-lock.json`은 Git에 추가하는 것이 권장되지만 `node_modules`, `data/*.sqlite`는 커밋하면 안 됩니다.

## 3. Render Dashboard에서 배포

1. https://dashboard.render.com 에 로그인합니다.
2. GitHub와 Render를 연결합니다. 저장소 `Lohannn03/seoultech-student-hub` 접근 권한을 부여합니다.
3. **New → Blueprint**를 선택합니다.
4. 해당 GitHub 저장소를 선택합니다. Render가 저장소 루트의 `render.yaml`을 읽습니다.
5. Blueprint 미리 보기에서 아래 값을 확인합니다.
   - Service Type: Web Service
   - Name: `seoultech-student-hub`
   - Runtime: Node
   - Region: Singapore
   - Plan: Starter (**유료**)
   - Build: `npm install --no-audit --no-fund && npm test`
   - Start: `npm start`
   - Health Check: `/api/health`
   - Env `NODE_ENV=production`
   - Env `DB_PATH=/var/data/studenthub.sqlite`
   - Disk Mount Path: `/var/data`
   - Disk Size: `1 GB`
6. 가격 및 결제 조건을 확인하고, 본인 의사에 따라 배포를 확정합니다.
7. Render의 Deploys 및 Logs에서 build/test/server 시작 상태를 확인합니다.
8. Render가 제공하는 **실제 `https://...onrender.com` 주소**를 기록합니다. 주소는 서비스가 생성된 뒤에만 확인할 수 있습니다.

> 참고: 유료 배포를 원하지 않는 경우, 지속 가능한 SQLite 저장소가 없는 무료 서비스에서 계정 데이터를 저장하도록 변경하지 마세요. 서비스는 동작해도 데이터가 재시작 시 사라질 수 있습니다.

## 4. 배포 후 HTTP/API 확인

아래의 `<실제 Render URL>`에는 본인이 확인한 HTTPS 도메인을 사용합니다.

| 테스트 | 요청 | 기대 결과 |
| --- | --- | --- |
| 웹페이지 | `GET /` | 200, HTML 로그인 화면 |
| 상태 확인 | `GET /api/health` | 200, `{"status":"ok", ...}` |
| 로그인 전 사용자 조회 | `GET /api/auth/me` | 401, `{"error":"로그인이 필요합니다."}` |
| 잘못된 API | `GET /api/unknown` | 404, JSON |
| 정적 파일 | `GET /css/auth.css` | 200, CSS |
| 서버 소스 | `GET /server.js` | 404 |

### 사용자 계정 테스트

1. 테스트용 이메일과 **다른 사이트에서 쓰지 않는 비밀번호**로 A 계정 생성
2. A 계정의 시간표 및 과제 저장, 새로고침 후 복원 확인
3. 로그아웃 → B 계정 생성 → A의 데이터가 표시되지 않는지 확인
4. B 로그아웃 → A 재로그인 → 기존 데이터 유지 확인
5. Render 서비스 재배포 또는 재시작 후 A 로그인 → 데이터 유지 확인

## 5. 데이터 저장 위치와 마이그레이션

### 로컬 환경

기본 경로: `./data/studenthub.sqlite`

### Render 클라우드

`DB_PATH=/var/data/studenthub.sqlite`

Render 서비스의 영구 디스크가 `/var/data`에 마운트되어 있어야 SQLite 데이터가 재시작 이후에도 유지됩니다. `DB_PATH`만 설정하고 디스크를 추가하지 않으면 데이터 보존을 기대할 수 없습니다.

**로컬 계정은 클라우드에 자동으로 복사되지 않습니다.** 기존 계정을 반드시 이전해야 한다면 SQLite 파일을 별도로 안전하게 백업/전송/복원해야 합니다. 인증 정보가 포함되어 있으므로 SQLite 파일을 GitHub에 커밋하거나 공개 업로드하지 마세요.

또한 정기 백업을 계획하고, 해당 서비스를 필요 이상으로 여러 인스턴스에 확장하지 마세요. 단일 SQLite 파일을 여러 인스턴스가 공유하는 구조가 아닙니다.

## 6. 장애 상황

- **Build 실패:** `npm test` 결과, Node.js 버전, dependency 설치 로그 확인
- **Server 실행 실패:** `NODE_ENV`, `DB_PATH`, 디스크 mount 및 시작 로그 확인
- **로그인/저장 실패:** 브라우저 개발자 도구 Network에서 `/api/auth/*`, `/api/data` 응답 상태 확인
- **데이터 유실:** DB_PATH가 반드시 영구 디스크 내부인지 확인. 백업 절차 확인
- **GitHub Pages에서 로그인 실패:** 정상적인 제한입니다. Express 서버가 없으므로 Render URL을 사용하세요.

## 7. 최종 보고서에 남길 증빙

- Render 서비스 대시보드 및 실제 공개 URL
- 성공한 build와 `npm test` 로그
- `/api/health`의 HTTP 200 / JSON 응답
- HTTPS 로그인/대시보드 화면
- A/B 계정 데이터 분리 및 재시작 후 데이터 유지 테스트
- 서버 구조, API, SQLite, `DB_PATH`·Persistent Disk 구성 설명
- AI 활용 내역과 본인이 직접 수행한 테스트·검증 기록

공식 참고 자료:
- https://render.com/docs/infrastructure-as-code
- https://render.com/docs/blueprint-spec
- https://render.com/docs/disks
- https://render.com/docs/deploy-node-express-app
- https://render.com/pricing
