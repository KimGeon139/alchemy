// =========================
// 재료 요소
// =========================

const ingredients = document.querySelectorAll('.ingredient');
const shelfWrap = document.querySelector('.shelf-wrap');
const tooltip = document.getElementById('ingredientTooltip');


// =========================
// 직접 드래그 변수
// =========================

let draggedIngredient = null;
let dragGhost = null;
let isDragging = false;


// =========================
// 재료 이벤트
// =========================

ingredients.forEach((ingredient) => {

  /* -------------------------
     툴팁
  ------------------------- */

  ingredient.addEventListener('mouseenter', () => {

    const description = ingredient.dataset.description;

    // 설명이 없는 재료는 표시하지 않음
    if (!description) return;

    tooltip.textContent = description;

    tooltip.classList.add('show');

    const ingredientRect =
      ingredient.getBoundingClientRect();

    const wrapRect =
      shelfWrap.getBoundingClientRect();


    // 툴팁을 먼저 표시한 후 크기 계산
    const x =
      ingredientRect.left -
      wrapRect.left -
      tooltip.offsetWidth -
      8;

    const y =
      ingredientRect.top -
      wrapRect.top +
      (ingredientRect.height / 2) -
      (tooltip.offsetHeight / 2);


    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  });


  ingredient.addEventListener('mouseleave', () => {

    tooltip.classList.remove('show');
  });


  /* -------------------------
     드래그 시작
  ------------------------- */

  ingredient.addEventListener('pointerdown', (e) => {

    // 마우스 왼쪽 버튼만
    if (e.pointerType === 'mouse' && e.button !== 0) {
      return;
    }

    e.preventDefault();

    draggedIngredient = ingredient;
    isDragging = true;

    // 기존 툴팁 숨김
    tooltip.classList.remove('show');


    // 포인터를 계속 추적
    ingredient.setPointerCapture(e.pointerId);


    // 드래그 아이콘 생성
    const icon =
      ingredient.querySelector('.ingredient-icon');

    dragGhost = icon.cloneNode(true);

    dragGhost.className = 'drag-ghost';

    document.body.appendChild(dragGhost);


    moveGhost(e.clientX, e.clientY);
  });


  /* -------------------------
     드래그 중
  ------------------------- */

  ingredient.addEventListener('pointermove', (e) => {

    if (!isDragging || !dragGhost) {
      return;
    }

    moveGhost(
      e.clientX,
      e.clientY
    );
  });


  /* -------------------------
     드롭
  ------------------------- */

  ingredient.addEventListener('pointerup', (e) => {

    if (!isDragging) {
      return;
    }

    finishDrag(e);
  });


  /* -------------------------
     드래그 취소
  ------------------------- */

  ingredient.addEventListener('pointercancel', () => {

    cancelDrag();
  });

});


// =========================
// 드래그 아이콘 이동
// =========================

function moveGhost(x, y) {

  if (!dragGhost) {
    return;
  }

  dragGhost.style.left = `${x}px`;
  dragGhost.style.top = `${y}px`;
}


// =========================
// 드롭 처리
// =========================

// function finishDrag(e) {

//   const target = document.elementFromPoint(
//     e.clientX,
//     e.clientY
//   );


//   if (target) {

//     const dropZone =
//       target.closest('.drop-zone');


//     if (dropZone) {

//       const ingredientId =
//         draggedIngredient.dataset.id;

//       console.log(
//         '드롭된 재료:',
//         ingredientId
//       );

//       // =========================
//       // 여기에 실제 드롭 기능 작성
//       // =========================

//     }
//   }


//   cancelDrag();
// }
// function finishDrag(e) {
//   if (!isDragging || !draggedIngredient) return;

//   // 드롭 위치의 요소 확인 (dragGhost는 pointer-events: none 처리되어 있어 제외됨)
//   const target = document.elementFromPoint(e.clientX, e.clientY);

//   if (target) {
//     const jar = target.closest('#jarZone');

//     if (jar) {
//       const ingredientId = draggedIngredient.dataset.id;
//       const ingredientIcon = draggedIngredient.querySelector('.ingredient-icon').textContent;

//       console.log('항아리에 들어간 재료:', ingredientId);

//       // 항아리 내부에 재료 추가
//       addIngredientToJar(ingredientIcon, e.clientX, e.clientY);
      
//       // 조합 로직 호출 (필요시 사용)
//       // checkRecipe(ingredientId);
//     }
//   }

//   cancelDrag();
// }
// =========================
// 재료 담기 (최대 3개 제한)
// =========================

const MAX_INGREDIENTS = 3; // 최대 개수 설정

function finishDrag(e) {
  if (!isDragging || !draggedIngredient) return;

  const target = document.elementFromPoint(e.clientX, e.clientY);

  if (target) {
    const jar = target.closest('#jarZone');

    if (jar) {
      const jarInterior = document.getElementById('jarInterior');
      
      // 현재 항아리 안의 재료 개수 확인
      const currentCount = jarInterior.querySelectorAll('.ingredient-item').length;

      // 3개 이상이면 추가하지 않고 안내 메시지 출력
      if (currentCount >= MAX_INGREDIENTS) {
        alert('항아리가 가득 찼습니다! (최대 3개)');
        cancelDrag();
        return;
      }

      const ingredientId = draggedIngredient.dataset.id;
      const ingredientIcon = draggedIngredient.querySelector('.ingredient-icon').textContent;

      // 1. 항아리 내부에 재료 배치
      addIngredientToJar(ingredientIcon, e.clientX, e.clientY);

      // 2. 슬롯 UI에 재료 채우기
      fillSlot(ingredientIcon, currentCount);

      // 3개째 들어갔을 때 조합 실행 (필요 시)
      if (currentCount + 1 === MAX_INGREDIENTS) {
        console.log('재료 3개가 모두 차서 조합을 시작합니다!');
        // startBrewing(); // 조합 시작 함수 호출
      }
    }
  }

  cancelDrag();
}

// =========================
// 슬롯에 재료 아이콘 표시
// =========================
function fillSlot(iconText, index) {
  const slots = document.querySelectorAll('#slots .slot');
  if (slots[index]) {
    slots[index].textContent = iconText;
  }
}


// =========================
// 드래그 종료
// =========================

function cancelDrag() {

  if (dragGhost) {

    dragGhost.remove();

    dragGhost = null;
  }

  draggedIngredient = null;

  isDragging = false;
}

function addIngredientToJar(iconText, clientX, clientY) {
  const jarInterior = document.getElementById('jarInterior');
  const rect = jarInterior.getBoundingClientRect();

  // jarInterior 기준 상대 좌표 계산
  const localX = clientX - rect.left;
  const localY = clientY - rect.top;

  const item = document.createElement('div');
  item.className = 'ingredient-item';
  item.textContent = iconText;

  // CSS transform(-50%, -50%)를 통해 중앙 정렬되므로 그대로 좌표 지정
  item.style.left = `${localX}px`;
  item.style.top = `${localY}px`;

  jarInterior.appendChild(item);
}

// =========================
// 항아리 비우기 (초기화)
// =========================

const resetBtn = document.getElementById('resetBtn');

resetBtn.addEventListener('click', clearJar);

function clearJar() {
  // 1. 항아리 내부 비우기
  const jarInterior = document.getElementById('jarInterior');
  if (jarInterior) jarInterior.innerHTML = '';

  // 2. 슬롯 UI 비우기
  const slots = document.querySelectorAll('#slots .slot');
  slots.forEach(slot => {
    slot.textContent = '';
  });

  // 3. 물리 엔진 배열 비우기 (사용 중인 경우)
  if (typeof physItems !== 'undefined') {
    physItems = [];
  }

  console.log('항아리를 비웠습니다.');
}

function isOverJar(e){
  const r = jarZone.getBoundingClientRect();

  return e.clientX >= r.left &&
         e.clientX <= r.right &&
         e.clientY >= r.top &&
         e.clientY <= r.bottom;
}

function onPointerUp(e){
  // ...

  if(isOverJar(e) && !locked){
    addToJar(activeSource.dataset.id, e.clientX, e.clientY);
  }

  // ...
}
function addToJar(id, fromX, fromY){
  const target = mouthPoint();

  // ...
  
  setTimeout(()=>{
    fly.remove();

    // ...

    const ir = jarInterior.getBoundingClientRect();
    const dropX = target.x - ir.left;

    spawnPhysics(id, dropX);
    fillSlot(id);
  }, 430);
}

function spawnPhysics(id, dropX){
  measureInterior();

  const el = document.createElement('div');
  el.className = 'ingredient-item';
  el.innerHTML = `<svg viewBox="0 0 48 48">${ICONS[id]}</svg>`;

  jarInterior.appendChild(el);

  const x = Math.min(
    Math.max(dropX, RADIUS),
    W - RADIUS
  );

  physItems.push({
    x: x,
    y: H / 2,
    vx: 0,
    vy: 0,
    rot: 0,
    vrot: 0,
    squash: 1,
    el: el
  });

  el.style.transform =
    `translate(${x-RADIUS}px, ${H/2-RADIUS}px)`;
}

