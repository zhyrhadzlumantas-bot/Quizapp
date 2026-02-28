// Simple quiz app implementing two tabs, settings CRUD, and timer with auto-submit

const $ = sel => document.querySelector(sel);
const main = $('#main');
const tabs = document.querySelectorAll('.tab');
let state = {
  quizItems: JSON.parse(localStorage.getItem('quizItems') || 'null') || [
    {
      id: Date.now(),
      title: 'Sample Question',
      question: 'What is 2 + 2?',
      options: ['3','4','5'],
      correct: 1
    }
  ],
  timerSeconds: Number(localStorage.getItem('quizTimer') || 30),
  runningTimer: null,
  timeLeft: 0,
  submitted: false
};

function saveState(){
  localStorage.setItem('quizItems', JSON.stringify(state.quizItems));
  localStorage.setItem('quizTimer', String(state.timerSeconds));
}

function switchTab(name){
  tabs.forEach(t=>t.classList.toggle('active', t.dataset.tab===name));
  if(name==='preview') renderPreview(); else renderSettings();
}

tabs.forEach(t=>t.addEventListener('click', ()=>switchTab(t.dataset.tab)));

// Exercise 2 functionality preserved here: a single-question multiple-choice attempt with feedback
function renderPreview(){
  state.submitted = false;
  clearTimer();
  main.innerHTML = '';
  const header = document.createElement('div');
  header.innerHTML = `<div class="field"><strong>Timer:</strong> <span class="timer" id="timerDisplay">--</span></div>`;
  main.appendChild(header);

  const form = document.createElement('div');
  form.id = 'quizForm';

  if(state.quizItems.length===0){
    form.innerHTML = '<p>No quiz items available. Add items in Quiz Settings.</p>';
    main.appendChild(form);
    return startTimer();
  }

  // For Exercise 2, show the first item (functionality preserved)
  const item = state.quizItems[0];
  const q = document.createElement('div');
  q.innerHTML = `<h3>${item.title}</h3><p>${item.question}</p>`;
  const opts = document.createElement('div');
  item.options.forEach((opt,i)=>{
    const label = document.createElement('label');
    label.className='field';
    label.innerHTML = `<input type="radio" name="choice" value="${i}" /> ${opt}`;
    opts.appendChild(label);
  });
  form.appendChild(q);
  form.appendChild(opts);

  const actions = document.createElement('div');
  actions.className='field';
  actions.innerHTML = `<button class="button" id="submitBtn">Submit</button> <button class="button" id="resetBtn" style="background:#666">Reset</button>`;
  form.appendChild(actions);

  const result = document.createElement('div');
  result.id='result';
  main.appendChild(form);
  main.appendChild(result);

  $('#submitBtn').addEventListener('click', ()=>{
    submitQuiz();
  });
  $('#resetBtn').addEventListener('click', ()=>{
    state.submitted=false;
    result.innerHTML='';
    const inputs = document.getElementsByName('choice');
    inputs.forEach(i=>i.checked=false);
  });

  startTimer();
}

function submitQuiz(){
  if(state.submitted) return;
  state.submitted=true;
  clearTimer();
  const inputs = document.getElementsByName('choice');
  let chosen = null;
  inputs.forEach(i=>{ if(i.checked) chosen = Number(i.value); });
  const item = state.quizItems[0];
  const result = $('#result');
  if(chosen===null){
    result.innerHTML = `<div class="submitted">No answer selected. Auto-submitting counted as blank.</div>`;
  } else if(chosen === item.correct){
    result.innerHTML = `<div class="submitted">Correct! (${item.options[chosen]})</div>`;
  } else {
    result.innerHTML = `<div class="submitted">Incorrect. Your answer: ${item.options[chosen]}. Correct: ${item.options[item.correct]}</div>`;
  }
}

function startTimer(){
  const display = document.getElementById('timerDisplay');
  state.timeLeft = state.timerSeconds;
  if(display) display.textContent = formatTime(state.timeLeft);
  if(state.timerSeconds<=0) return;
  clearTimer();
  state.runningTimer = setInterval(()=>{
    state.timeLeft -= 1;
    if(display) display.textContent = formatTime(state.timeLeft);
    if(state.timeLeft<=0){
      clearTimer();
      // auto-submit when timer ends
      submitQuiz();
    }
  },1000);
}
function clearTimer(){ if(state.runningTimer) {clearInterval(state.runningTimer); state.runningTimer=null;} }
function formatTime(s){ const m = Math.floor(s/60); const sec = s%60; return `${m}:${sec.toString().padStart(2,'0')}`; }

// Quiz Settings: CRUD list + timer
function renderSettings(){
  clearTimer();
  main.innerHTML = '';
  const wrap = document.createElement('div');

  const timerArea = document.createElement('div');
  timerArea.className='field';
  timerArea.innerHTML = `<label>Quiz Timer (seconds)</label><input id="timerInput" class="input" type="number" min="0" value="${state.timerSeconds}" />`;
  wrap.appendChild(timerArea);

  const listArea = document.createElement('div');
  listArea.innerHTML = '<h3>Quiz Items</h3>';

  const itemsDiv = document.createElement('div');
  function refreshList(){
    itemsDiv.innerHTML='';
    state.quizItems.forEach(item=>{
      const it = document.createElement('div');
      it.className='list-item';
      it.innerHTML = `<div><strong>${item.title}</strong><div class="small">${item.question}</div></div>`;
      const btns = document.createElement('div');
      btns.className='controls';
      const edit = document.createElement('button'); edit.textContent='Edit'; edit.className='button small';
      const del = document.createElement('button'); del.textContent='Delete'; del.className='button small'; del.style.background='#c62828';
      btns.appendChild(edit); btns.appendChild(del);
      it.appendChild(btns);
      itemsDiv.appendChild(it);

      edit.addEventListener('click', ()=>openEditor(item));
      del.addEventListener('click', ()=>{ state.quizItems = state.quizItems.filter(q=>q.id!==item.id); saveState(); refreshList(); });
    });
  }
  refreshList();

  const addBtn = document.createElement('button'); addBtn.textContent='Add Item'; addBtn.className='button';
  addBtn.addEventListener('click', ()=>openEditor());

  listArea.appendChild(itemsDiv);
  listArea.appendChild(addBtn);

  wrap.appendChild(listArea);

  // editor modal-like area
  const editor = document.createElement('div');
  editor.id='editor';
  wrap.appendChild(editor);

  main.appendChild(wrap);

  // timer saving
  $('#timerInput').addEventListener('change', (e)=>{
    const v = Number(e.target.value) || 0; state.timerSeconds = v; saveState();
  });

  function openEditor(item){
    editor.innerHTML = '';
    const isNew = !item;
    const cur = item ? Object.assign({},item) : { id: Date.now(), title:'', question:'', options:['',''], correct:0 };
    const html = document.createElement('div');
    html.innerHTML = `
      <div class="field"><label>Title</label><input id="eTitle" class="input" value="${escapeHtml(cur.title)}" /></div>
      <div class="field"><label>Question</label><textarea id="eQuestion" class="input">${escapeHtml(cur.question)}</textarea></div>
      <div id="optArea"></div>
      <div class="field"><button class="button" id="saveBtn">Save</button> <button class="button" id="cancelBtn" style="background:#666">Cancel</button></div>
    `;
    editor.appendChild(html);

    const optArea = document.getElementById('optArea');
    function renderOptions(){
      optArea.innerHTML = '<label>Options</label>';
      cur.options.forEach((o,i)=>{
        const row = document.createElement('div'); row.className='field';
        row.innerHTML = `<input class="input optInput" data-i="${i}" value="${escapeHtml(o)}" /> <select class="correctSel"><option value="0">0</option></select>`;
        optArea.appendChild(row);
      });
      // append controls
      const addOpt = document.createElement('button'); addOpt.textContent='Add option'; addOpt.className='button small';
      addOpt.addEventListener('click', ()=>{ cur.options.push(''); renderOptions(); });
      const removeOpt = document.createElement('button'); removeOpt.textContent='Remove last'; removeOpt.className='button small'; removeOpt.style.background='#c62828';
      removeOpt.addEventListener('click', ()=>{ if(cur.options.length>1) cur.options.pop(); renderOptions(); });
      optArea.appendChild(addOpt); optArea.appendChild(removeOpt);

      // correct select
      document.querySelectorAll('.correctSel').forEach(sel=>{
        sel.innerHTML = cur.options.map((_,i)=>`<option value="${i}">${i}</option>`).join('');
        sel.value = cur.correct;
        sel.addEventListener('change', ()=>{ cur.correct = Number(sel.value); });
      });
    }
    renderOptions();

    document.getElementById('cancelBtn').addEventListener('click', ()=>{ editor.innerHTML=''; });
    document.getElementById('saveBtn').addEventListener('click', ()=>{
      cur.title = document.getElementById('eTitle').value.trim();
      cur.question = document.getElementById('eQuestion').value.trim();
      document.querySelectorAll('.optInput').forEach(i=>{
        cur.options[Number(i.dataset.i)] = i.value;
      });
      if(isNew) state.quizItems.push(cur); else state.quizItems = state.quizItems.map(q=> q.id===cur.id?cur:q);
      saveState(); editor.innerHTML=''; refreshList();
    });
  }
}

function escapeHtml(s){ return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// init
switchTab('preview');

// expose for quick debugging
window.__quizState = state;
