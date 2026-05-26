// =====================
// CUSTOM MIFFY CURSOR
// =====================
(function () {
  const cursorEl  = document.getElementById('custom-cursor');
  const cursorImg = document.getElementById('cursor-img');
  if (!cursorEl || !cursorImg) return;

  const BASE = 'Miffy GIFs/';
  const CURSORS = {
    default:    BASE + 'Normal.gif',
    pointer:    BASE + 'Link.gif',
    text:       BASE + 'TextSelect.gif',
    move:       BASE + 'Move.gif',
    busy:       BASE + 'Busy.gif',
    progress:   BASE + 'WorkingInBackground.gif',
    unavailable:BASE + 'Unavailable.gif',
    help:       BASE + 'HelpSelect.gif',
    precision:  BASE + 'Precision.gif',
    resizeH:    BASE + 'Horizontal.gif',
    resizeV:    BASE + 'Vertical.gif',
    resizeD1:   BASE + 'Diagonal1.gif',
    resizeD2:   BASE + 'Diagonal2.gif',
    write:      BASE + 'Handwriting.gif',
    person:     BASE + 'PersonSelect.gif',
    location:   BASE + 'LocationSelect.gif',
    alternate:  BASE + 'Alternate.gif',
  };

  // Preload all cursors so swapping is instant
  Object.values(CURSORS).forEach(src => { new Image().src = src; });

  // Track mouse position
  document.addEventListener('mousemove', (e) => {
    cursorEl.style.left = e.clientX + 'px';
    cursorEl.style.top  = e.clientY + 'px';
  });

  // Show/hide when entering/leaving the window
  document.addEventListener('mouseleave', () => { cursorEl.style.display = 'none'; });
  document.addEventListener('mouseenter', () => { cursorEl.style.display = 'block'; });

  function setCursor(src) {
    if (cursorImg.getAttribute('src') !== src) cursorImg.src = src;
  }

  // Swap cursor based on what's underneath
  document.addEventListener('mouseover', (e) => {
    const el  = e.target;
    const tag = el.tagName.toLowerCase();
    const inputType = (el.type || '').toLowerCase();

    const isClickable =
      tag === 'a' ||
      tag === 'button' ||
      tag === 'select' ||
      (tag === 'input' && (inputType === 'button' || inputType === 'submit' ||
                           inputType === 'checkbox' || inputType === 'radio')) ||
      el.closest('a, button') ||
      el.classList.contains('dot-collapse') ||
      el.classList.contains('dot-expand') ||
      el.classList.contains('browser-dot') ||
      el.classList.contains('cal-nav') ||
      el.classList.contains('filter-tab') ||
      el.classList.contains('color-dot') ||
      el.classList.contains('notebook-sticker') ||
      el.classList.contains('dbt-bubble') ||
      el.classList.contains('top-btn') ||
      el.classList.contains('todo-add-btn') ||
      el.classList.contains('submit-note-btn') ||
      el.classList.contains('popup-save') ||
      el.classList.contains('popup-close') ||
      el.classList.contains('sticker-open-btn') ||
      el.classList.contains('restart-btn') ||
      el.classList.contains('event-card-delete') ||
      el.classList.contains('cal-day');

    const isText =
      (tag === 'input' && (inputType === 'text' || inputType === 'email' ||
                           inputType === 'time' || inputType === 'date' || inputType === '')) ||
      tag === 'textarea';

    if (isText)      { setCursor(CURSORS.text);    }
    else if (isClickable) { setCursor(CURSORS.pointer); }
    else             { setCursor(CURSORS.default);  }
  });
})();

// =====================
// SIDEBAR ACCORDION (yellow = collapse, green = expand)
// =====================
document.querySelectorAll('.sidebar-block').forEach(block => {
  const yellow = block.querySelector('.dot-collapse');
  const green  = block.querySelector('.dot-expand');
  if (yellow) {
    yellow.addEventListener('click', () => block.classList.add('collapsed'));
  }
  if (green) {
    green.addEventListener('click', () => block.classList.remove('collapsed'));
  }
});

// =====================
// DATE IN TOPBAR
// =====================
function updateDate() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
}
updateDate();

// =====================
// ANNIVERSARY COUNTDOWN
// =====================
function updateAnniversary() {
  const today = new Date();
  const thisYear = today.getFullYear();
  let anniversary = new Date(thisYear, 11, 30);
  if (today > anniversary) {
    anniversary = new Date(thisYear + 1, 11, 30);
  }
  const diff = Math.ceil((anniversary - today) / (1000 * 60 * 60 * 24));
  document.getElementById('stat-anniversary').textContent = diff;
}
updateAnniversary();

// =====================
// SOBRIETY TRACKER
// =====================
function updateSobriety() {
  const stored = localStorage.getItem('sobrietyStart');
  const start = stored ? new Date(stored) : new Date('2026-02-21');
  if (!stored) localStorage.setItem('sobrietyStart', '2026-02-21');
  const today = new Date();
  const diff = Math.floor((today - start) / (1000 * 60 * 60 * 24));
  document.getElementById('stat-sobriety').textContent = diff;
}
updateSobriety();

document.getElementById('restart-sobriety').addEventListener('click', () => {
  if (confirm('restart sobriety tracker from today?')) {
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem('sobrietyStart', today);
    updateSobriety();
  }
});

// =====================
// HABIT TRACKING
// =====================
const today = new Date().toDateString();
let habitData = JSON.parse(localStorage.getItem('habitData')) || {};

// Current date being viewed in the habits panel
let habitViewDate = new Date();

function getHabitKey(date) {
  return date.toDateString();
}

function ensureDayExists(key) {
  if (!habitData[key]) {
    habitData[key] = { vitamins: false, water: false, exercise: false, reading: false, arabic: false, skin: false };
  }
}
ensureDayExists(today);

function saveHabits() {
  localStorage.setItem('habitData', JSON.stringify(habitData));
}

function updateStreak() {
  let streak = 0;
  const dateCheck = new Date();
  while (true) {
    const key = dateCheck.toDateString();
    const day = habitData[key];
    if (!day) break;
    const allDone = day.vitamins && day.water && day.exercise && day.reading && day.arabic && day.skin;
    if (!allDone) break;
    streak++;
    dateCheck.setDate(dateCheck.getDate() - 1);
  }
  document.getElementById('stat-streak').textContent = streak;
}

// Load habits for any given date into the checkboxes
function loadHabitsForDate(date) {
  const key = getHabitKey(date);
  ensureDayExists(key);
  const data = habitData[key];
  document.getElementById('habit-vitamins').checked = !!data.vitamins;
  document.getElementById('habit-water').checked    = !!data.water;
  document.getElementById('habit-exercise').checked = !!data.exercise;
  document.getElementById('habit-reading').checked  = !!data.reading;
  document.getElementById('habit-arabic').checked   = !!data.arabic;
  document.getElementById('habit-skin').checked     = !!data.skin;

  const isToday = key === today;
  const lbl = document.getElementById('habit-date-label');
  if (lbl) lbl.textContent = isToday ? 'today' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const nextBtn = document.getElementById('habit-next-day');
  if (nextBtn) nextBtn.disabled = isToday;
}

// Pool of stickers: stickers/H1.png → stickers/H42.png
const STICKER_COUNT = 42;
const HABIT_KEYS = ['vitamins', 'water', 'exercise', 'reading', 'arabic', 'skin'];

function randomSticker() {
  const n = Math.floor(Math.random() * STICKER_COUNT) + 1;
  return `stickers/H${n}.png`;
}

function uniqueSticker(dateKey) {
  const dayData = habitData[dateKey] || {};
  const usedNumbers = new Set(
    HABIT_KEYS
      .map(k => dayData[k + 'Sticker'])
      .filter(Boolean)
      .map(src => { const m = src.match(/H(\d+)\.png$/); return m ? parseInt(m[1]) : null; })
      .filter(n => n !== null)
  );
  const available = [];
  for (let i = 1; i <= STICKER_COUNT; i++) { if (!usedNumbers.has(i)) available.push(i); }
  const pool = available.length > 0 ? available : Array.from({length: STICKER_COUNT}, (_, i) => i + 1);
  return `stickers/H${pool[Math.floor(Math.random() * pool.length)]}.png`;
}

// Render stickers on ALL calendar cells that have habit data
function refreshHabitIcons() {
  document.querySelectorAll('.habit-icon').forEach(i => i.remove());

  const positions = [
    { left: '8%',  top: '36%' }, { left: '55%', top: '48%' },
    { left: '18%', top: '64%' }, { left: '68%', top: '28%' },
    { left: '36%', top: '72%' }, { left: '74%', top: '62%' },
  ];

  document.querySelectorAll('.cal-day[data-date]').forEach(cell => {
    const [y, m, d] = cell.dataset.date.split('-').map(Number);
    const key = new Date(y, m - 1, d).toDateString();
    const dayData = habitData[key];
    if (!dayData) return;

    let posIndex = 0;
    HABIT_KEYS.forEach(hkey => {
      if (dayData[hkey] && dayData[hkey + 'Sticker']) {
        const pos = positions[posIndex] || { left: '50%', top: '50%' };
        const img = document.createElement('img');
        img.src = dayData[hkey + 'Sticker'];
        img.className = 'habit-icon';
        img.style.cssText = `position:absolute;width:26px;height:26px;left:${pos.left};top:${pos.top};z-index:3;pointer-events:none;`;
        cell.appendChild(img);
        posIndex++;
      }
    });
  });
}

// Habit checkbox changes — always save to currently viewed date
document.querySelectorAll('.habit-item input[type="checkbox"]').forEach(checkbox => {
  checkbox.addEventListener('change', () => {
    const id = checkbox.id.replace('habit-', '');
    const key = getHabitKey(habitViewDate);
    ensureDayExists(key);

    habitData[key][id] = checkbox.checked;
    if (checkbox.checked) {
      habitData[key][id + 'Sticker'] = uniqueSticker(key);
    } else {
      delete habitData[key][id + 'Sticker'];
    }

    saveHabits();
    updateStreak();
    refreshHabitIcons();
  });
});

// Date navigation buttons
document.getElementById('habit-prev-day').addEventListener('click', () => {
  habitViewDate.setDate(habitViewDate.getDate() - 1);
  loadHabitsForDate(habitViewDate);
});
document.getElementById('habit-next-day').addEventListener('click', () => {
  const tomorrow = new Date(); tomorrow.setHours(0,0,0,0);
  if (habitViewDate < tomorrow) {
    habitViewDate.setDate(habitViewDate.getDate() + 1);
    loadHabitsForDate(habitViewDate);
  }
});

loadHabitsForDate(habitViewDate);
updateStreak();

// =====================
// LOVE NOTE + STICKY NOTES
// =====================
const stickyNotes = ['SN1.jpg','SN2.jpg','SN3.jpg','SN4.jpg','SN5.jpg','SN6.jpg','SN7.jpg','SN8.jpg','SN9.jpg'];
let placedNotes = JSON.parse(localStorage.getItem('placedNotes')) || [];

function savePlacedNotes() {
  localStorage.setItem('placedNotes', JSON.stringify(placedNotes));
}

function renderPlacedNotes() {
  const calendarBox = document.querySelector('.calendar-box');
  document.querySelectorAll('.sticky-note-container').forEach(n => n.remove());
  placedNotes.forEach((note, index) => {
    const container = document.createElement('div');
    container.classList.add('sticky-note-container');
    container.style.left = note.x + 'px';
    container.style.top = note.y + 'px';

    const img = document.createElement('img');
    img.src = note.src;
    img.classList.add('sticky-note');

    const text = document.createElement('div');
    text.classList.add('sticky-note-text');
    text.textContent = note.text;

    container.appendChild(img);
    container.appendChild(text);
    makeDraggable(container, index);
    calendarBox.appendChild(container);
  });
}

function makeDraggable(el, index) {
  let startX, startY, startLeft, startTop;

  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    placedNotes.splice(index, 1);
    savePlacedNotes();
    renderPlacedNotes();
  });

  el.addEventListener('mousedown', (e) => {
    e.preventDefault();
    startX = e.clientX;
    startY = e.clientY;
    startLeft = parseInt(el.style.left) || 0;
    startTop = parseInt(el.style.top) || 0;

    function onMove(e) {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      el.style.left = (startLeft + dx) + 'px';
      el.style.top = (startTop + dy) + 'px';
    }

    function onUp() {
      placedNotes[index].x = parseInt(el.style.left);
      placedNotes[index].y = parseInt(el.style.top);
      savePlacedNotes();
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    }

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });
}

document.getElementById('submit-note').addEventListener('click', () => {
  const text = document.getElementById('love-note').value.trim();
  if (!text) return;
  const randomSN = stickyNotes[Math.floor(Math.random() * stickyNotes.length)];
  placedNotes.push({ src: randomSN, x: 20, y: 20, text });
  savePlacedNotes();
  renderPlacedNotes();
  document.getElementById('love-note').value = '';
});

renderPlacedNotes();

// =====================
// EVENTS
// =====================
let events = JSON.parse(localStorage.getItem('events')) || [];

function saveEvents() {
  localStorage.setItem('events', JSON.stringify(events));
}

function renderEvents(filter = 'all') {
  const list = document.getElementById('events-list');
  list.innerHTML = '';
  const filtered = filter === 'all' ? events : events.filter(e => e.type === filter);

  if (filtered.length === 0) {
    list.innerHTML = '<div class="empty-state">no plans yet! click "+ add date" to start ♡</div>';
    return;
  }

  filtered.sort((a, b) => new Date(a.date) - new Date(b.date));

  filtered.forEach((event, index) => {
    const card = document.createElement('div');
    card.classList.add('event-card');
    const typeLabel = event.type === 'date' ? '♡ date night' : event.type === 'travel' ? '✈ travel' : '✦ other';
    const color = event.color || '#ffb7c5';
    const endDisplay = event.endDate && event.endDate !== event.date ? ` → ${event.endDate}` : '';
    card.innerHTML = `
      <div class="event-card-color-bar" style="background: ${color};"></div>
      <div class="event-card-name">${event.name}</div>
      <div class="event-card-detail">${event.date}${endDisplay} ${event.time ? '· ' + event.time : ''} · ${typeLabel}</div>
      ${event.notes ? `<div class="event-card-notes">${event.notes}</div>` : ''}
      <button class="event-card-delete" data-index="${index}">✕</button>
    `;
    list.appendChild(card);
  });

  document.querySelectorAll('.event-card-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.index);
      events.splice(i, 1);
      saveEvents();
      buildCalendar(currentYear, currentMonth);
      renderEvents(document.querySelector('.filter-tab.active').dataset.filter);
    });
  });
}

document.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    renderEvents(tab.dataset.filter);
  });
});

// =====================
// CALENDAR
// =====================
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth();

function dateToStr(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function strToDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function buildCalendar(year, month) {
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  document.getElementById('cal-month-label').textContent = `${monthNames[month]} ${year}`;

  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const todayDate = new Date();

  let cells = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ day: daysInPrevMonth - i, muted: true, dateStr: null });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, muted: false, dateStr });
  }

  const remaining = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
  for (let i = 1; i <= remaining; i++) {
    cells.push({ day: i, muted: true, dateStr: null });
  }

  cells.forEach(cell => {
    const dayEl = document.createElement('div');
    dayEl.classList.add('cal-day');
    if (cell.muted) dayEl.classList.add('muted');
    if (cell.dateStr) dayEl.dataset.date = cell.dateStr;

    const numEl = document.createElement('div');
    numEl.classList.add('day-number');
    numEl.textContent = cell.day;
    dayEl.appendChild(numEl);

    if (!cell.muted && cell.day === todayDate.getDate() && month === todayDate.getMonth() && year === todayDate.getFullYear()) {
      dayEl.classList.add('today');
    }

    if (cell.dateStr) {
      dayEl.addEventListener('click', () => {
        document.getElementById('event-date').value = cell.dateStr;
        document.getElementById('event-end-date').value = cell.dateStr;
        openPopup();
      });
    }

    grid.appendChild(dayEl);
  });

  // Render stickers on all days after cells are built
  setTimeout(() => refreshHabitIcons(), 50);

  // Track which vertical slot each day has used (for stacking)
  const daySlots = {}; // dateStr -> next available slot index

  events.forEach(event => {
    if (!event.date) return;
    const color = event.color || '#ffb7c5';
    const startDate = strToDate(event.date);
    const endDate = event.endDate ? strToDate(event.endDate) : startDate;

    const allCells = grid.querySelectorAll('.cal-day:not(.muted)');
    let visibleCells = [];

    allCells.forEach((cell, idx) => {
      const cellDateStr = cells.filter(c => !c.muted)[idx]?.dateStr;
      if (!cellDateStr) return;
      const cellDate = strToDate(cellDateStr);
      if (cellDate >= startDate && cellDate <= endDate) {
        visibleCells.push({ el: cell, dateStr: cellDateStr, cellDate });
      }
    });

    // Find the first free slot across all days this event spans
    let slot = 0;
    visibleCells.forEach(item => {
      slot = Math.max(slot, daySlots[item.dateStr] || 0);
    });
    // Reserve that slot for all days
    visibleCells.forEach(item => {
      daySlots[item.dateStr] = slot + 1;
    });

    const topOffset = 24 + slot * 20;

    visibleCells.forEach((item, idx) => {
      const bar = document.createElement('div');
      bar.classList.add('cal-event-bar');
      bar.style.top = topOffset + 'px';

      if (visibleCells.length === 1) {
        bar.classList.add('bar-single');
      } else if (idx === 0) {
        bar.classList.add('bar-start');
      } else if (idx === visibleCells.length - 1) {
        bar.classList.add('bar-end');
      } else {
        bar.classList.add('bar-middle');
      }

      if (idx === 0) bar.textContent = event.name;

      const cellIndex = Array.from(grid.children).indexOf(item.el);
      if (idx > 0 && cellIndex % 7 === 0) {
        bar.classList.remove('bar-middle', 'bar-end');
        bar.classList.add('bar-start');
        bar.textContent = event.name;
      }

      if (idx < visibleCells.length - 1) {
        const nextCellIndex = Array.from(grid.children).indexOf(visibleCells[idx + 1].el);
        if (nextCellIndex % 7 === 0) {
          bar.classList.remove('bar-middle', 'bar-start');
          bar.classList.add('bar-end');
        }
      }

      bar.style.background = color;
      bar.style.cursor = 'pointer';
      bar.addEventListener('click', (e) => {
        e.stopPropagation();
        openEditPopup(event, events.indexOf(event));
      });
      item.el.appendChild(bar);
    });
  });
}

buildCalendar(currentYear, currentMonth);

document.getElementById('cal-prev').addEventListener('click', () => {
  currentMonth--;
  if (currentMonth < 0) { currentMonth = 11; currentYear--; }
  buildCalendar(currentYear, currentMonth);
});

document.getElementById('cal-next').addEventListener('click', () => {
  currentMonth++;
  if (currentMonth > 11) { currentMonth = 0; currentYear++; }
  buildCalendar(currentYear, currentMonth);
});

// =====================
// POPUP
// =====================
let selectedColor = '#ffb7c5';

document.querySelectorAll('.color-dot').forEach(dot => {
  dot.addEventListener('click', () => {
    document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
    dot.classList.add('active');
    selectedColor = dot.dataset.color;
  });
});

function openPopup() {
  document.getElementById('popup-overlay').classList.add('active');
}

function openEditPopup(event, index) {
  document.getElementById('event-name').value = event.name;
  document.getElementById('event-date').value = event.date;
  document.getElementById('event-end-date').value = event.endDate || event.date;
  document.getElementById('event-time').value = event.time || '';
  document.getElementById('event-type').value = event.type || 'date';
  document.getElementById('event-notes').value = event.notes || '';
  selectedColor = event.color || '#ffb7c5';
  document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
  const activeDot = document.querySelector(`.color-dot[data-color="${selectedColor}"]`);
  if (activeDot) activeDot.classList.add('active');

  const saveBtn = document.getElementById('popup-save');
  saveBtn.textContent = 'update ♡';
  saveBtn.dataset.editIndex = index;

  let deleteBtn = document.getElementById('popup-delete');
  if (!deleteBtn) {
    deleteBtn = document.createElement('button');
    deleteBtn.id = 'popup-delete';
    deleteBtn.textContent = 'delete';
    deleteBtn.style.cssText = `
      width: 100%;
      background: #ffb7c5;
      color: white;
      border: none;
      border-radius: 20px;
      padding: 10px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      font-family: 'Nunito', sans-serif;
      margin-top: 8px;
    `;
    saveBtn.parentNode.appendChild(deleteBtn);
  }

  deleteBtn.onclick = () => {
    events.splice(index, 1);
    saveEvents();
    buildCalendar(currentYear, currentMonth);
    renderEvents();
    closePopup();
  };

  openPopup();
}

function closePopup() {
  document.getElementById('popup-overlay').classList.remove('active');
  document.getElementById('event-name').value = '';
  document.getElementById('event-date').value = '';
  document.getElementById('event-end-date').value = '';
  document.getElementById('event-time').value = '';
  document.getElementById('event-type').value = 'date';
  document.getElementById('event-notes').value = '';
  selectedColor = '#ffb7c5';
  document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
  document.querySelector('.color-dot[data-color="#ffb7c5"]').classList.add('active');
  const saveBtn = document.getElementById('popup-save');
  saveBtn.textContent = 'save ♡';
  delete saveBtn.dataset.editIndex;
  const deleteBtn = document.getElementById('popup-delete');
  if (deleteBtn) deleteBtn.remove();
}

document.getElementById('btn-add').addEventListener('click', openPopup);
document.getElementById('popup-close').addEventListener('click', closePopup);
document.getElementById('popup-overlay').addEventListener('click', (e) => {
  if (e.target === document.getElementById('popup-overlay')) closePopup();
});

document.getElementById('popup-save').addEventListener('click', () => {
  const name = document.getElementById('event-name').value.trim();
  const date = document.getElementById('event-date').value;
  const endDate = document.getElementById('event-end-date').value;
  const time = document.getElementById('event-time').value;
  const type = document.getElementById('event-type').value;
  const notes = document.getElementById('event-notes').value.trim();
  const saveBtn = document.getElementById('popup-save');

  if (!name || !date) {
    alert('please add a name and date! ♡');
    return;
  }

  const editIndex = saveBtn.dataset.editIndex;
  if (editIndex !== undefined && editIndex !== '') {
    events[editIndex] = { name, date, endDate: endDate || date, time, type, notes, color: selectedColor };
  } else {
    events.push({ name, date, endDate: endDate || date, time, type, notes, color: selectedColor });
  }

  saveEvents();
  buildCalendar(currentYear, currentMonth);
  renderEvents();
  closePopup();
});

renderEvents();

// =====================
// WATER TRACKER
// =====================
let waterCups = JSON.parse(localStorage.getItem('waterCups')) || 0;

function saveWater() {
  localStorage.setItem('waterCups', JSON.stringify(waterCups));
}

function updateWaterGif() {
  const gif = document.getElementById('water-gif');
  gif.src = waterCups * 16 >= 32 ? 'sylveon.gif' : 'eevee.gif';
}

function renderWaterCups() {
  const container = document.getElementById('water-cups');
  const ozDisplay = document.getElementById('water-oz');
  container.innerHTML = '';
  ozDisplay.textContent = (waterCups * 16) + ' fl oz';

  for (let i = 0; i < waterCups; i++) {
    const cup = document.createElement('div');
    cup.classList.add('water-cup');
    cup.innerHTML = `
      <svg viewBox="0 0 36 42" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 4 L6 38 Q6 40 9 40 L27 40 Q30 40 30 38 L32 4 Z" fill="#ffb7c5" stroke="#ff8fab" stroke-width="1.5"/>
        <path d="M6.5 10 L8 38 Q8 39 9 39 L27 39 Q28 39 28 38 L29.5 10 Z" fill="#ff8fab"/>
        <rect x="8" y="6" width="3" height="10" rx="1.5" fill="rgba(255,255,255,0.5)"/>
      </svg>`;
    cup.addEventListener('click', () => {
      waterCups = i;
      saveWater();
      renderWaterCups();
      updateWaterGif();
    });
    container.appendChild(cup);
  }

  const plusCup = document.createElement('div');
  plusCup.classList.add('water-cup');
  plusCup.innerHTML = `
    <svg viewBox="0 0 36 42" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 4 L6 38 Q6 40 9 40 L27 40 Q30 40 30 38 L32 4 Z" fill="white" stroke="#ffd6e0" stroke-width="1.5"/>
      <line x1="18" y1="14" x2="18" y2="30" stroke="#ffb7c5" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="10" y1="22" x2="26" y2="22" stroke="#ffb7c5" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  plusCup.addEventListener('click', () => {
    waterCups++;
    saveWater();
    renderWaterCups();
    updateWaterGif();
  });
  container.appendChild(plusCup);

  if (waterCups + 1 < 4) {
    for (let i = 0; i < 4 - (waterCups + 1); i++) {
      const empty = document.createElement('div');
      empty.classList.add('water-cup');
      empty.innerHTML = `
        <svg viewBox="0 0 36 42" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 4 L6 38 Q6 40 9 40 L27 40 Q30 40 30 38 L32 4 Z" fill="white" stroke="#ffd6e0" stroke-width="1.5"/>
        </svg>`;
      container.appendChild(empty);
    }
  }

  updateWaterGif();
}

renderWaterCups();

// =====================
// DAILY TO-DO LIST
// =====================
const todoKey = 'todoData_' + new Date().toDateString();
let todoItems = JSON.parse(localStorage.getItem(todoKey)) || [
  { text: '', done: false },
  { text: '', done: false },
  { text: '', done: false },
];

function saveTodos() {
  localStorage.setItem(todoKey, JSON.stringify(todoItems));
}

function renderTodos() {
  const list = document.getElementById('todo-list');
  if (!list) return;
  list.innerHTML = '';

  todoItems.forEach((item, index) => {
    const row = document.createElement('div');
    row.classList.add('todo-item');

    const circle = document.createElement('div');
    circle.classList.add('todo-circle');
    if (item.done) circle.classList.add('done');

    const text = document.createElement('input');
    text.type = 'text';
    text.classList.add('todo-text');
    if (item.done) text.classList.add('done');
    text.value = item.text;
    text.placeholder = 'add a task...';

    circle.addEventListener('click', () => {
      todoItems[index].done = !todoItems[index].done;
      saveTodos();
      renderTodos();
    });

    text.addEventListener('input', () => {
      todoItems[index].text = text.value;
      saveTodos();
    });

    text.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        todoItems.splice(index + 1, 0, { text: '', done: false });
        saveTodos();
        renderTodos();
        setTimeout(() => {
          const inputs = document.querySelectorAll('.todo-text');
          if (inputs[index + 1]) inputs[index + 1].focus();
        }, 50);
      }
      if (e.key === 'Backspace' && text.value === '' && todoItems.length > 1) {
        todoItems.splice(index, 1);
        saveTodos();
        renderTodos();
        setTimeout(() => {
          const inputs = document.querySelectorAll('.todo-text');
          if (inputs[index - 1]) inputs[index - 1].focus();
        }, 50);
      }
    });

    row.appendChild(circle);
    row.appendChild(text);
    list.appendChild(row);
  });

  const addBtn = document.getElementById('todo-add');
  if (addBtn) {
    addBtn.onclick = () => {
      todoItems.push({ text: '', done: false });
      saveTodos();
      renderTodos();
      setTimeout(() => {
        const inputs = document.querySelectorAll('.todo-text');
        inputs[inputs.length - 1].focus();
      }, 50);
    };
  }
}

renderTodos();

// =====================
// MIDORI TRACKER
// =====================
(function initMidori() {
  const HABITS = [
    { key: 'eatHome',    label: 'eat at home',        color: [233, 149, 185] }, // banner hot pink #e995b9
    { key: 'steps',      label: '10k steps',           color: [100, 190, 180] }, // banner teal ribbon
    { key: 'dbtSkills',  label: 'dbt skills',          color: [160, 150, 205] }, // banner soft lavender
    { key: 'noCaffeine', label: 'no caffeine',         color: [220, 185, 140] }, // banner warm peach #f1e4d4
    { key: 'guaSha',     label: 'gua sha',             color: [130, 200, 218] }, // banner blue-teal #c6e4e6
  ];

  const DOW_COLORS  = ['#b07830','#7080d0','#50a070','#c04850','#a84080','#888888','#d09030'];
  const DOW_LETTERS = ['S','M','T','W','T','F','S'];
  const MONTH_NAMES = ['January','February','March','April','May','June',
                       'July','August','September','October','November','December'];

  const now         = new Date();
  const year        = now.getFullYear();
  const month       = now.getMonth();
  const today       = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDOW    = new Date(year, month, 1).getDay();

  const storageKey = `midori_${year}_${month}`;
  let data = JSON.parse(localStorage.getItem(storageKey) || '{}');

  const lbl = document.getElementById('midori-month-label');
  if (lbl) lbl.textContent = MONTH_NAMES[month] + ' ' + year;

  const grid = document.getElementById('midori-grid');
  if (!grid) return;

  // Corner spacer
  const corner = document.createElement('div');
  corner.className = 'midori-corner';
  grid.appendChild(corner);

  // Header row: numbered + day letter
  for (let d = 1; d <= daysInMonth; d++) {
    const dow  = (firstDOW + d - 1) % 7;
    const cell = document.createElement('div');
    cell.className = 'midori-header-cell';

    const num = document.createElement('span');
    num.className = 'midori-day-num';
    num.textContent = d;
    num.style.color = DOW_COLORS[dow];

    const letter = document.createElement('span');
    letter.className = 'midori-day-letter';
    letter.textContent = DOW_LETTERS[dow];

    cell.appendChild(num);
    cell.appendChild(letter);
    grid.appendChild(cell);
  }

  // Habit rows
  HABITS.forEach(h => {
    const rowLabel = document.createElement('div');
    rowLabel.className = 'midori-label';
    rowLabel.textContent = h.label;
    grid.appendChild(rowLabel);

    for (let d = 1; d <= daysInMonth; d++) {
      const key  = `${h.key}_${d}`;
      const cell = document.createElement('div');
      cell.className = 'midori-cell';
      if (d > today) cell.classList.add('future');
      if (data[key]) cell.appendChild(makeDot(h.color));

      cell.addEventListener('click', () => {
        if (data[key]) {
          delete data[key];
          cell.innerHTML = '';
        } else {
          data[key] = true;
          cell.appendChild(makeDot(h.color));
        }
        localStorage.setItem(storageKey, JSON.stringify(data));
      });

      grid.appendChild(cell);
    }
  });

  function makeDot([r, g, b]) {
    const dot = document.createElement('div');
    dot.className = 'midori-dot';
    dot.style.background = `radial-gradient(circle,
      rgba(${r},${g},${b},0.95) 10%,
      rgba(${r},${g},${b},0.55) 50%,
      rgba(${r},${g},${b},0.1) 100%)`;
    return dot;
  }
})();

// =====================
// STATS MODAL
// =====================
const MIDORI_HABITS = [
  { key: 'eatHome',    label: 'eat at home',       color: [233, 149, 185] }, // banner hot pink
  { key: 'steps',      label: '10k steps',          color: [100, 190, 180] }, // banner teal
  { key: 'dbtSkills',  label: 'dbt skills',         color: [160, 150, 205] }, // banner lavender
  { key: 'noCaffeine', label: 'no caffeine',        color: [220, 185, 140] }, // banner peach
  { key: 'guaSha',     label: 'gua sha',            color: [130, 200, 218] }, // banner blue-teal
];

function openStatsModal() {
  const now      = new Date();
  const year     = now.getFullYear();
  const month    = now.getMonth();
  const todayD   = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // ── Sobriety savings ──
  const stored    = localStorage.getItem('sobrietyStart');
  const sobStart  = stored ? new Date(stored) : new Date('2026-02-21');
  const sobDays   = Math.max(0, Math.floor((now - sobStart) / (1000 * 60 * 60 * 24)));
  const savings   = sobDays * 10;
  document.getElementById('stats-savings-amount').textContent = `$${savings.toLocaleString()}`;
  document.getElementById('stats-savings-days').textContent   = `${sobDays} days sober`;

  // ── Midori data ──
  const storageKey = `midori_${year}_${month}`;
  const midoriData = JSON.parse(localStorage.getItem(storageKey) || '{}');

  // Week boundaries (Mon–Sun containing today)
  const dayOfWeek = now.getDay(); // 0=Sun
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() + mondayOffset);
  weekStart.setHours(0,0,0,0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  function buildHabitRows(containerId, countFn) {
    const el = document.getElementById(containerId);
    el.innerHTML = '';
    MIDORI_HABITS.forEach(h => {
      const count = countFn(h);
      const [r,g,b] = h.color;
      const row = document.createElement('div');
      row.className = 'stats-habit-row';
      row.innerHTML = `
        <div class="stats-habit-dot" style="background:rgb(${r},${g},${b})"></div>
        <div class="stats-habit-name">${h.label}</div>
        <div class="stats-habit-counts">
          <div class="stats-count-badge"><span>${count}</span> days</div>
        </div>`;
      el.appendChild(row);
    });
  }

  // Week count: check days in current week that fall in current month
  buildHabitRows('stats-midori-week', h => {
    let count = 0;
    for (let d = 1; d <= todayD; d++) {
      const date = new Date(year, month, d);
      if (date >= weekStart && date <= weekEnd && midoriData[`${h.key}_${d}`]) count++;
    }
    return count;
  });

  // Month count: all days so far this month
  buildHabitRows('stats-midori-month', h => {
    let count = 0;
    for (let d = 1; d <= todayD; d++) {
      if (midoriData[`${h.key}_${d}`]) count++;
    }
    return count;
  });

  document.getElementById('stats-overlay').classList.add('active');
}

document.getElementById('btn-stats').addEventListener('click', openStatsModal);
document.getElementById('stats-close').addEventListener('click', () => {
  document.getElementById('stats-overlay').classList.remove('active');
});
document.getElementById('stats-overlay').addEventListener('click', e => {
  if (e.target === document.getElementById('stats-overlay'))
    document.getElementById('stats-overlay').classList.remove('active');
});
