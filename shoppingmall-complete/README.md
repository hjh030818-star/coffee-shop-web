# Coffee Mall MVP

HTML/CSS/JavaScript로 만든 비회원 주문형 쇼핑몰 MVP입니다.

## 실행

```powershell
cd C:\Users\user\shoppingmall-complete
node server.js 8001
```

브라우저에서 아래 주소를 엽니다.

```text
http://localhost:8001
```

## 포함 기능

- 메인 페이지 및 상품 목록
- 상품 상세 페이지
- 장바구니 수량 변경 및 삭제
- 주문서 작성
- 결제 전 주문 저장
- 관리자 상품 등록, 수정, 삭제
- 관리자 주문 목록 확인
- 주문 상태 변경

## 데이터 저장

기본 상태에서는 `localStorage`에 상품, 장바구니, 주문을 저장합니다.

Firebase Firestore를 쓰려면 `js/firebase-config.js`의 placeholder 값을 실제 Firebase 프로젝트 설정값으로 바꾸세요. 설정이 입력되면 `products`와 `orders` 컬렉션을 사용합니다.

설정값을 넣은 뒤 관리자 페이지의 `현재 데이터를 Firebase에 저장` 버튼을 누르면 브라우저에 저장되어 있던 상품과 주문을 Firestore로 업로드합니다.

## MVP 주문 구조

주문은 회원가입 없이 아래 데이터를 저장합니다.

- 이름
- 연락처
- 주소
- 배송 요청사항
- 상품과 수량
- 총 금액
- 결제상태: 결제전
- 주문상태: 주문접수
