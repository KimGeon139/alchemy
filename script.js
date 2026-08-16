// =========================
// 재료 요소 및 전역 변수
// =========================
const ingredients = document.querySelectorAll('.ingredient');
const shelfWrap = document.querySelector('.shelf-wrap');
const tooltip = document.getElementById('ingredientTooltip');

let draggedIngredient = null;
let dragGhost = null;
let isDragging = false;
let activePointerId = null;

const MAX_INGREDIENTS = 3;

// =========================
// 레시피 데이터베이스 (재료 id 알파벳순 정렬 기준)
// =========================
const RECIPES = {
  "fire-herb-water": {
    name: "강화 체력 포션",
    desc: "모든 상처를 즉시 회복시키는 신비한 붉은 물약입니다.",
    icons: "🌿💧🔥"
  },
  "bone-mushroom-stardust": {
    name: "환상 환각제",
    desc: "밤하늘의 환영을 보게 만드는 보랏빛 물약입니다.",
    icons: "🍄🦴✨"
  },
  "herb-herb-herb": {
    name: "순수 허브 엑기스",
    desc: "진한 진록색의 농축 허브 액체입니다.",
    icons: "🌿🌿🌿"
  }
};

const UNKNOWN_RECIPE = {
  name: "알 수 없는 잿더미",
  desc: "재료의 비율이 맞지 않아 검은 연기와 함께 실패했습니다.",
  icons: "💨💥"
};

// =========================
// 재료 이벤트 (드래그 & 툴팁)
// =========================
ingredients.forEach((ingredient) => {
  // 툴팁
  ingredient.addEventListener('mouseenter', () => {
    const description = ingredient.dataset.description;
    if (!description || isDragging) return;

    tooltip.textContent = description;
    tooltip.classList.add('show');

    const ingredientRect = ingredient.getBoundingClientRect();
    const wrapRect = shelfWrap.getBoundingClientRect();

    const x = ingredientRect.left - wrapRect.left - tooltip.offsetWidth - 8;
    const y = ingredientRect.top - wrapRect.top + (ingredientRect.height / 2) - (tooltip.offsetHeight / 2);

    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  });

  ingredient.addEventListener('mouseleave', () => {
    tooltip.classList.remove('show');
  });

  // 드래그 시작
  ingredient.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();

    draggedIngredient = ingredient;
    isDragging = true;
    activePointerId = e.pointerId;

    tooltip.classList.remove('show');
    ingredient.setPointerCapture(e.pointerId);

    const icon = ingredient.querySelector('.ingredient-icon');
    dragGhost = icon.cloneNode(true);
    dragGhost.className = 'drag-ghost';

    document.body.appendChild(dragGhost);
    moveGhost(e.clientX, e.clientY);
  });

  // 드래그 중
  ingredient.addEventListener('pointermove', (e) => {
    if (!isDragging || !dragGhost) return;
    moveGhost(e.clientX, e.clientY);
  });

  // 드롭
  ingredient.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    finishDrag(e);
  });

  // 드래그 취소
  ingredient.addEventListener('pointercancel', () => {
    cancelDrag();
  });
});

function moveGhost(x, y) {
  if (!dragGhost) return;
  dragGhost.style.left = `${x}px`;
  dragGhost.style.top = `${y}px`;
}

function cancelDrag() {
  if (draggedIngredient && activePointerId !== null) {
    try {
      draggedIngredient.releasePointerCapture(activePointerId);
    } catch (err) {}
  }

  if (dragGhost) {
    dragGhost.remove();
    dragGhost = null;
  }

  draggedIngredient = null;
  isDragging = false;
  activePointerId = null;
}

// =========================
// 드롭 처리 및 항아리 추가
// =========================
function finishDrag(e) {
  if (!isDragging || !draggedIngredient) return;

  if (dragGhost) dragGhost.style.display = 'none';

  const target = document.elementFromPoint(e.clientX, e.clientY);

  if (target) {
    const jar = target.closest('#jarZone');

    if (jar) {
      const jarInterior = document.getElementById('jarInterior');
      const currentCount = jarInterior.querySelectorAll('.ingredient-item').length;

      if (currentCount >= MAX_INGREDIENTS) {
        showToast('⚠️ 항아리가 가득 찼습니다! (최대 3개)');
        cancelDrag();
        return;
      }

      const ingredientId = draggedIngredient.dataset.id;
      const ingredientIcon = draggedIngredient.querySelector('.ingredient-icon').textContent;

      addIngredientToJar(ingredientIcon, ingredientId, e.clientX, e.clientY);
    }
  }

  cancelDrag();
}

function addIngredientToJar(iconText, id, clientX, clientY) {
  const jarInterior = document.getElementById('jarInterior');
  const rect = jarInterior.getBoundingClientRect();

  const localX = clientX - rect.left;
  const localY = clientY - rect.top;

  const item = document.createElement('div');
  item.className = 'ingredient-item';
  item.textContent = iconText;
  item.dataset.id = id;

  item.style.left = `${localX}px`;
  item.style.top = `${localY}px`;

  jarInterior.appendChild(item);

  // 재료가 추가될 때마다 항아리 상태 업데이트 (조합 버튼 표시 여부)
  updateJarStatus();
}

// =========================
// 항아리 상태 관리 및 버튼 제어
// =========================
function updateJarStatus() {
  const jarInterior = document.getElementById('jarInterior');
  const craftBtnWrap = document.getElementById('craftBtnWrap');
  if (!jarInterior || !craftBtnWrap) return;

  const currentCount = jarInterior.querySelectorAll('.ingredient-item').length;

  if (currentCount >= MAX_INGREDIENTS) {
    craftBtnWrap.classList.add('show');
  } else {
    craftBtnWrap.classList.remove('show');
  }
}

function clearJar() {
  const jarInterior = document.getElementById('jarInterior');
  if (jarInterior) jarInterior.innerHTML = '';
  updateJarStatus();
}

// =========================
// 조합 실행 및 모달 출력
// =========================
function startBrewing() {
  const items = document.querySelectorAll('#jarInterior .ingredient-item');
  
  const currentIngredients = Array.from(items)
    .map(item => item.dataset.id)
    .sort()
    .join('-');

  const result = RECIPES[currentIngredients] || UNKNOWN_RECIPE;

  document.getElementById('resultName').textContent = result.name;
  document.getElementById('resultDesc').textContent = result.desc;
  document.getElementById('resultIcons').textContent = result.icons;

  const overlay = document.getElementById('overlay');
  const craftBtnWrap = document.getElementById('craftBtnWrap');

  if (craftBtnWrap) craftBtnWrap.classList.remove('show');
  if (overlay) overlay.classList.add('show');
}

// =========================
// 이벤트 리스너 연결
// =========================
document.addEventListener('DOMContentLoaded', () => {
  const resetBtn = document.getElementById('resetBtn');
  const craftBtn = document.getElementById('craftBtn');
  const againBtn = document.getElementById('againBtn');

  if (resetBtn) resetBtn.addEventListener('click', clearJar);
  if (craftBtn) craftBtn.addEventListener('click', startBrewing);
  if (againBtn) {
    againBtn.addEventListener('click', () => {
      const overlay = document.getElementById('overlay');
      if (overlay) overlay.classList.remove('show');
      clearJar();
    });
  }
});

// =========================
// 경고 토스트
// =========================
let toastTimeout = null;

function showToast(message) {
  const toast = document.getElementById('toastMessage');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  if (toastTimeout) clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}