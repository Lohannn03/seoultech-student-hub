# 무료 클라우드 배포: Render Free + Neon Free

프로젝트: **SeoulTech Student Hub**
상태: Render Web Service의 Live 화면, Neon의 데모 초기 데이터(시간표 3개·과제 4개·학습 기록 3개·노트 2개) 및 재배포 후 데이터 유지가 사용자 테스트로 확인되었습니다. 이 기록은 확인 당시의 결과이며, 이후 배포 상태는 Render 대시보드에서 다시 확인해야 합니다.

## 1. 무료 구성 선택 이유

- **Render Free:** Node.js + Express 서버 호스팅. 일정 시간 유휴 상태가 지속되면 서버가 잠들고 재시작될 수 있음.
- **Neon Free PostgreSQL:** 사용자 계정, 로그인 세션, 학생별 학습 데이터 저장.
- **GitHub:** 소스 코드 저장소 및 배포 소스.
- Render Free 파일 시스템은 임시 저장소이며 SQLite 파일을 장기 보존하는 용도로 적합하지 않음. **클라우드에서는 반드시 DATABASE_URL을 설정하여 Neon을 사용해야 합니다.**
- Render Free 및 Neon Free에는 사용량 제한이 있으므로 서비스를 만들기 전에 최신 무료 요금과 이용 조건을 확인하세요.

참고:
- https://render.com/docs/free
- https://neon.com/pricing

## 2. 코드 구조와 데이터베이스 선택

`database.js`는 다음과 같이 동작합니다.

| 환경 | 설정 | 데이터베이스 |
| --- | --- | --- |
| 로컬 Windows | `DATABASE_URL` 없음 | `./data/studenthub.sqlite` |
| Render Cloud | `DATABASE_URL` 환경 변수 존재 | Neon PostgreSQL |

공유 API는 `server.js`에 있으며 `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/data` 등이 사용됩니다.

로컬 SQLite의 기존 계정은 자동으로 Neon으로 이전되지 않습니다. 클라우드에서는 별도 계정을 생성합니다.

## 3. Neon에서 무료 PostgreSQL 프로젝트 생성

1. https://console.neon.tech 에 로그인하거나 가입합니다.
2. **Free** 플랜으로 프로젝트를 생성합니다. 예: `seoultech-student-hub`.
3. 프로젝트의 **Connect** 화면에서 PostgreSQL connection string을 복사합니다. 일반적으로 다음과 비슷합니다.

   ```text
   postgresql://USER:PASSWORD@HOST/neondb?sslmode=require
   ```

4. 이 전체 문자열은 **비밀 값**입니다. 채팅, GitHub 코드, README 또는 공개 캡처에 붙여넣지 마세요.
5. **Render의 DATABASE_URL 환경 변수에만** 붙여넣습니다.

서버는 처음 연결할 때 `users`, `sessions`, `student_data` 테이블을 자동 생성하도록 작성되어 있습니다.

Neon 연결 문서: https://neon.com/docs/get-started/connect-neon

## 4. Render에서 무료 Express 서버 배포

1. https://dashboard.render.com 에 가입하거나 로그인합니다.
2. GitHub를 연결하고 `Lohannn03/seoultech-student-hub` 저장소 접근을 허용합니다.
3. **New → Blueprint**를 선택하고 저장소를 지정합니다.
4. Render가 저장소 루트의 `render.yaml`을 읽습니다. 구성 값을 확인합니다.

   - `type: web`
   - `runtime: node`
   - `region: singapore`
   - **`plan: free`**
   - `buildCommand: npm install --no-audit --no-fund && npm test`
   - `startCommand: npm start`
   - `healthCheckPath: /api/health`
   - `NODE_ENV=production`
   - `DATABASE_URL`: Neon에서 복사한 비밀 connection string

5. 요금 안내에서 **Free ($0)** 서비스임을 확인하고, 유료 디스크 또는 유료 플랜이 추가되어 있지 않은지 확인합니다.
6. `DATABASE_URL`은 Render의 **secret environment variable** 설정에서 입력합니다.
7. Blueprint 생성 및 배포를 진행한 뒤 Render의 Deploy Logs를 확인합니다.
8. 실제로 생성된 HTTPS 주소 `https://<실제 서비스명>.onrender.com`을 기록합니다. 주소는 서비스 생성 이전에 확정할 수 없습니다.

Render 참고:
- https://render.com/docs/infrastructure-as-code
- https://render.com/docs/free
- https://render.com/docs/deploy-node-express-app

## 5. 교수님 시연용 계정과 기본 데이터 설정

데모 계정은 코드를 저장소에 올리는 대신 **Render → Web Service → Environment**에서 설정합니다.

| 환경 변수 | 입력 예시 | 공개 여부 |
| --- | --- | --- |
| `DEMO_EMAIL` | `demo@seoultech-student-hub.test` (현재 시연에 사용한 예시) | 개인 설정 |
| `DEMO_PASSWORD` | 직접 만든 12자 이상의 고유 비밀번호 | **비공개** |
| `DEMO_NAME` | `데모 학생` (선택 사항) | 개인 설정 |

1. 기존 `DATABASE_URL`이 Neon PostgreSQL을 가리키는지 먼저 확인합니다.
2. `DEMO_EMAIL`, `DEMO_PASSWORD`를 Render의 Environment에 추가하고 **Save, deploy**로 반영합니다.
3. 배포가 완료되면 Render Logs에서 `데모 계정 및 기본 데이터가 생성되었습니다.` 메시지를 확인합니다.
4. 데모 이메일로 로그인하고 시간표 3개, 과제 4개, 학습 기록 3개, 노트 2개가 표시되는지 확인합니다.
5. 기록을 일부 수정하거나 노트를 추가한 후 재배포하여 변경 사항이 유지되는지 확인합니다.

**중요:** `DEMO_PASSWORD`는 공개 README, 캡처, GitHub 코드에 기록하지 않습니다. 교수님께는 비공개 제출 경로로 공유합니다. 이 계정은 일반 학생 계정이며 별도의 관리자 권한은 없습니다.

초기화는 **한 계정에 대해 최초 1회**만 수행하며, 기존 데이터나 비밀번호를 재설정하지 않습니다. 기존 계정과 이메일이 같다면 덮어쓰지 않고 건너뜁니다. 두 변수가 모두 없으면 데모 계정은 자동 생성되지 않습니다. 둘 중 하나만 지정되었거나 비밀번호가 유효하지 않으면 서버 초기화가 실패하므로 설정을 정확히 입력하세요.

Neon SQL Editor에서 생성 결과 확인(이메일 주소는 실제 설정한 값으로 변경):

```sql
SELECT u.id, u.name, u.email,
       jsonb_array_length(d.body::jsonb -> 'classes') AS classes_count,
       jsonb_array_length(d.body::jsonb -> 'tasks') AS tasks_count,
       jsonb_array_length(d.body::jsonb -> 'sessions') AS sessions_count,
       jsonb_array_length(d.body::jsonb -> 'notes') AS notes_count
FROM users AS u
JOIN student_data AS d ON d.user_id = u.id
WHERE u.email = 'demo@seoultech-student-hub.test';
```

## 6. 배포 후 반드시 확인할 테스트

`<배포한 Render URL>`을 본인이 받은 실제 HTTPS URL로 바꾸어 진행합니다.

| 테스트 | 기대 결과 |
| --- | --- |
| `GET /` | 로그인/회원가입 화면 표시 |
| `GET /api/health` | HTTP 200 JSON |
| `GET /api/auth/me` (비로그인) | HTTP 401 로그인 필요 |
| 회원가입 → 로그인 | 개인 대시보드 표시 |
| 계정 A에서 시간표 추가 후 새로고침 | A의 데이터 복원 |
| 계정 B에서 접속 | A의 데이터가 보이지 않음 |
| 로그아웃 → 재로그인 | 기존 학습 데이터 복원 |
| Render 재배포 후 로그인 | Neon에 저장된 데이터 유지 |

Render Free가 휴면 상태일 때 첫 접속은 느릴 수 있습니다.

## 7. 중요 제한 사항

- **로컬 SQLite 사용자의 데이터는 클라우드에 자동 이관되지 않습니다.** 재등록이 필요하며 기존 DB 파일은 삭제하지 마세요.
- Neon의 무료 이용 한도를 초과하면 연결이 제한될 수 있으므로 사용량을 확인하세요.
- 테스트 계정에는 다른 서비스와 동일한 비밀번호를 사용하지 마세요.
- 현재 학생 신분/이메일 실제 소유 여부를 확인하지 않으며, 비밀번호 재설정과 계정 삭제 기능도 없습니다.
- 실제 개인정보를 받는 공개 서비스로 사용하려면 추가 보안 테스트, 백업, 개인정보 처리 및 운영 정책이 필요합니다.
- `DATABASE_URL`은 브라우저 JavaScript에 작성하거나 GitHub에 커밋하면 안 됩니다.
- 로컬 개발은 그대로 SQLite를 사용할 수 있습니다. 서버 측 `DATABASE_URL`을 사용하면 PostgreSQL로 전환됩니다.

## 8. 최종 보고서의 증빙 자료

- Render 서비스 설정: Free Web Service, Node.js, URL
- Neon 데이터베이스 연결 상태 및 테이블 목록 (**연결 문자열·비밀번호 숨김**)
- Deploy Log에 나타난 서버 실행 결과
- `npm test` 결과와 `/api/health` HTTP 200
- 회원가입/로그인/로그아웃 및 학생 A/B 데이터 분리
- Cloud 재배포 이후 저장 데이터 유지 확인
- AI 활용 내역, 직접 수행한 작업과 테스트 결과
