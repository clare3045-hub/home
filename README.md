# 2º의 방 – 생활 자원 방탈출 (기술·가정 1)

학생은 로그인 없이 링크만으로 참여하고, 선생님만 순위와 탈출 알림을 볼 수 있는 방탈출 게임입니다.

## 구성
- `server.js` : 외부 패키지가 없는 Node.js 서버 (상태는 메모리에 저장)
- `public/index.html` : 게임 화면
- `package.json`

## 로컬 실행
    TEACHER_PASSWORD=원하는비밀번호 npm start   # http://localhost:3000

## Render 배포
1. 이 폴더를 GitHub 저장소에 올립니다.
2. Render > New > Web Service > 저장소 선택
3. Runtime: Node / Build Command: npm install / Start Command: npm start
4. Environment에 TEACHER_PASSWORD 를 추가합니다. (설정하지 않으면 teacher1234)
5. 배포 후 나온 주소를 학생에게 공유합니다.

## 수업 진행
- 선생님: 페이지 하단 "교사 로그인" > 비밀번호 > "새 라운드 준비" > 학생 입장 확인 > "게임 시작"
- 학생: 링크 접속 > 이름 입력 > 입장
- 무료 플랜은 15분 이상 접속이 없으면 잠들어 첫 접속이 느릴 수 있으니 수업 전에 한 번 열어 두세요.
- 서버가 재시작되면 진행 중인 기록이 사라집니다.
