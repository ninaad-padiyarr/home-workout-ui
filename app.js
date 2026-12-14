const screen = document.querySelector('#screen');
const navigation = document.querySelector('#navigation');
const tabs = { training: 'Training', explore: 'Explore', plans: 'Plans', reports: 'Reports', settings: 'Settings' };
const plans = [];
const history = [];
const settings = { rest: 20, auto: false, sound: false, reminder: '' };
let filter = 'All';
let session;
let clock;

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const link = (label, route, style = '') => `<a class="button ${style}" href="#${route}">${label}</a>`;
const button = (label, action, style = '') => `<button type="button" class="${style}" data-action="${action}">${label}</button>`;
const rows = items => `<ul class="rows">${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
const row = (label, subtitle, route) => `<a class="row-link" href="#${route}"><span><strong>${escape(label)}</strong><small>${escape(subtitle)}</small></span><span aria-hidden="true">&rsaquo;</span></a>`;
const allWorkouts = () => [...workouts, ...plans];
const open = route => { location.hash = route; };
const workoutList = items => rows(items.map(item => row(item.name, `${item.group} · ${item.moves.length} exercises`, `workout/${item.id}`)));

function render(focus = true) {
  clearInterval(clock);
  const [page, id, detail] = location.hash.slice(1).split('/');
  const workout = allWorkouts().find(item => item.id === id);
  const activeTab = tabs[page] ? page : ({
    plan: 'plans', history: 'reports', workout: workout?.custom ? 'plans' : 'training',
    exercise: workout?.custom ? 'plans' : 'training'
  })[page] ?? 'training';
  navigation.innerHTML = Object.entries(tabs).map(([route, label]) =>
    `<a href="#${route}" ${activeTab === route ? 'aria-current="page"' : ''}>${label}</a>`).join('');
  navigation.hidden = ['session', 'result'].includes(page);
  let markup;

  switch (page) {
    case 'explore':
      markup = `<h1>Explore workouts</h1><label>Body area
        <select id="filter">${['All', ...new Set(workouts.map(item => item.group))].map(group =>
          `<option ${filter === group ? 'selected' : ''}>${group}</option>`).join('')}</select></label>
        <h2>Workouts</h2>${workoutList(workouts.filter(item => filter === 'All' || filter === item.group))}`;
      break;
    case 'plans':
      markup = `<h1>Your plans</h1>${link('Create a plan', 'plan')}
        <h2>Saved workouts</h2>${plans.length ? workoutList(plans) : '<p>Choose exercises to build your first routine.</p>'}`;
      break;
    case 'plan':
      markup = `${link('Back to plans', 'plans', 'secondary')}<h1>${workout ? 'Edit plan' : 'Create a plan'}</h1>
        <form id="plan-form" data-id="${workout?.id ?? ''}">
          <label>Plan name<input name="name" required maxlength="55" value="${escape(workout?.name ?? '')}"></label>
          <fieldset><legend>Exercises</legend>${Object.entries(exercises).map(([key, move]) =>
            `<label><input type="checkbox" name="move" value="${key}" ${workout?.moves.includes(key) ? 'checked' : ''}> ${move.name}</label>`).join('')}</fieldset>
          <div id="plan-error" role="alert"></div><button type="submit">Save plan</button>
        </form>`;
      break;
    case 'workout':
      if (!workout) break;
      markup = `${link('Back to ' + (workout.custom ? 'plans' : 'training'), workout.custom ? 'plans' : 'training', 'secondary')}
        <p class="eyebrow">${workout.group} · ${workout.level}</p><h1>${escape(workout.name)}</h1>
        <p>${workout.description}</p><div class="actions">${button('Start workout', `start/${id}`)}
        ${workout.custom ? link('Edit plan', `plan/${id}`, 'secondary') : ''}</div>
        <h2>Exercise sequence</h2>${rows(workout.moves.map((key, index) =>
          row(exercises[key].name, exercises[key].dose, `exercise/${id}/${index}`)))}`;
      break;
    case 'exercise': {
      const move = exercises[workout?.moves[Number(detail)]];
      if (!move) break;
      markup = `${link('Back to workout', `workout/${id}`, 'secondary')}<p class="eyebrow">Exercise ${Number(detail) + 1}</p>
        <h1>${move.name}</h1><p>${move.dose}</p><h2>Movement cue</h2><p>${move.cue}</p>`;
      break;
    }
    case 'session':
      if (!session || session.done) break;
      markup = sessionMarkup();
      break;
    case 'result':
      if (!session?.done) break;
      markup = `<section class="hero"><p class="eyebrow">Session complete</p><h1>${escape(session.name)}</h1>
        <p>${session.moves.length} exercises completed in ${formatTime(session.elapsed)}.</p>${link('View reports', 'reports')}</section>
        <div class="actions">${link('Back to training', 'training', 'secondary')}</div>`;
      break;
    case 'reports':
      markup = `<h1>Reports</h1><section class="hero"><p class="eyebrow">This visit</p>
        <strong class="timer">${history.length}</strong><p>Completed workouts</p></section>
        <h2>Activity</h2>${history.length ? `<p>Latest session: ${escape(history[0].name)}</p>` : '<p>Complete a workout to see it here.</p>'}
        ${link('Workout history', 'history', 'secondary')}`;
      break;
    case 'history':
      markup = `${link('Back to reports', 'reports', 'secondary')}<h1>Workout history</h1>
        ${history.length ? rows(history.map(item => `<span><strong>${escape(item.name)}</strong>
          <small>${item.date.toLocaleString()} · ${formatTime(item.elapsed)}</small></span>`)) : '<p>Your completed workouts will appear here.</p>'}`;
      break;
    case 'settings':
      markup = `<h1>Settings</h1><form id="settings-form">
        <label>Rest duration<select name="rest">${[10, 20, 30, 45].map(seconds =>
          `<option value="${seconds}" ${seconds === settings.rest ? 'selected' : ''}>${seconds} seconds</option>`).join('')}</select></label>
        <label><input type="checkbox" name="auto" ${settings.auto ? 'checked' : ''}> Auto-advance after rest</label>
        <label><input type="checkbox" name="sound" ${settings.sound ? 'checked' : ''}> Announce timers with device speech</label>
        <label>Reminder time<input type="time" name="reminder" value="${settings.reminder}"><small>Preview only. Device reminders are disabled.</small></label>
        <button type="submit">Save settings</button><div id="settings-status" role="status"></div></form>`;
      break;
    default:
      markup = `<section class="hero"><p class="eyebrow">Bodyweight training</p><h1>Make room<br>to move.</h1>
        <p>A short full-body session to get you moving at home.</p>${link('View full-body workout', 'workout/foundation')}</section>
        <h2>Choose a workout</h2>${workoutList(workouts.slice(1))}`;
  }

  screen.innerHTML = markup ?? `<h1>Screen unavailable</h1>${link('Back to training', 'training')}`;
  if (focus) screen.focus({ preventScroll: true });
  if (page === 'session' && session && !session.done) {
    updateClock();
    clock = setInterval(updateClock, 200);
  }
}

function sessionMarkup() {
  const move = exercises[session.moves[session.index]];
  const title = session.rest ? 'Rest' : move.name;
  const next = session.rest ? move : exercises[session.moves[session.index + 1]];
  return `<p class="eyebrow">Exercise ${session.index + 1} of ${session.moves.length}</p>
    <progress class="progress" aria-label="Workout progress" value="${session.index}" max="${session.moves.length}"></progress>
    <section class="hero"><h1>${title}</h1>
      ${session.duration ? '<span id="clock" class="timer" aria-label="Time remaining"></span>' : `<p class="timer">${move.dose}</p>`}
      <p>${session.rest ? 'Take a breath before the next exercise.' : move.cue}</p></section>
    ${next ? `<p>Up next: <strong>${next.name}</strong></p>` : ''}
    <div class="actions">
      ${button(session.rest ? 'Skip rest' : 'Complete exercise', 'advance')}
      ${session.duration ? button(session.running ? 'Pause timer' : 'Resume timer', 'pause', 'secondary') : ''}
      ${session.rest ? '' : button('Replace exercise', 'replace', 'secondary')}
      ${button('Exit workout', 'exit', 'secondary')}
    </div>
    <dialog id="session-dialog"></dialog>`;
}

function formatTime(total) {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function remaining() {
  return session.running ? Math.max(0, session.deadline - Date.now()) : session.remaining;
}

function updateClock() {
  const display = document.querySelector('#clock');
  if (!display) return;
  const left = remaining();
  display.textContent = formatTime(Math.ceil(left / 1000));
  if (!left && session.running) {
    session.running = false;
    session.remaining = 0;
    if (settings.sound && 'speechSynthesis' in window) {
      speechSynthesis.speak(new SpeechSynthesisUtterance(session.rest ? 'Rest finished' : 'Time is up'));
    }
    if (session.rest && settings.auto && !document.querySelector('dialog')?.open) advance();
    else {
      const pause = document.querySelector('[data-action=pause]');
      if (pause) { pause.textContent = 'Timer finished'; pause.disabled = true; }
    }
  }
}

function setTimer(seconds = 0) {
  session.duration = seconds;
  session.remaining = seconds * 1000;
  session.deadline = Date.now() + session.remaining;
  session.running = seconds > 0;
}

function advance() {
  if (session.rest) {
    session.rest = false;
    setTimer(exercises[session.moves[session.index]].seconds);
    render();
  } else if (session.index + 1 < session.moves.length) {
    session.index += 1;
    session.rest = true;
    setTimer(settings.rest);
    render();
  } else {
    session.done = true;
    session.elapsed = Math.round((Date.now() - session.started) / 1000);
    history.unshift({ name: session.name, elapsed: session.elapsed, date: new Date() });
    open('result');
  }
}

screen.addEventListener('click', event => {
  const [action, id] = (event.target.closest('button[data-action]')?.dataset.action ?? '').split('/');
  if (action === 'start') {
    const workout = allWorkouts().find(item => item.id === id);
    session = { ...workout, moves: [...workout.moves], index: 0, rest: false, started: Date.now() };
    setTimer(exercises[session.moves[0]].seconds);
    open('session');
    return;
  }
  if (!session || session.done) return;
  const dialog = document.querySelector('#session-dialog');
  switch (action) {
    case 'advance':
      advance();
      break;
    case 'pause':
      if (session.running) {
        session.remaining = remaining();
        session.running = false;
      } else {
        session.deadline = Date.now() + session.remaining;
        session.running = true;
      }
      event.target.textContent = session.running ? 'Pause timer' : 'Resume timer';
      break;
    case 'replace':
      dialog.innerHTML = `<form id="replace-form"><h2 id="dialog-title">Replace exercise</h2>
        <label>Choose a movement<select name="replacement">${Object.entries(exercises)
          .filter(([key]) => key !== session.moves[session.index])
          .map(([key, move]) => `<option value="${key}">${move.name}</option>`).join('')}</select></label>
        <div class="actions"><button type="submit">Use exercise</button>${button('Cancel', 'cancel', 'secondary')}</div></form>`;
      dialog.setAttribute('aria-labelledby', 'dialog-title');
      dialog.showModal();
      break;
    case 'exit':
      dialog.innerHTML = `<h2 id="dialog-title">Exit this workout?</h2><p>This session will be discarded.</p>
        <div class="actions">${button('Keep training', 'cancel', 'secondary')}${button('Discard workout', 'discard')}</div>`;
      dialog.setAttribute('aria-labelledby', 'dialog-title');
      dialog.showModal();
      break;
    case 'cancel':
      dialog.close();
      break;
    case 'discard':
      open(`workout/${session.id}`);
      session = undefined;
      break;
  }
});

screen.addEventListener('change', event => {
  if (event.target.id === 'filter') {
    filter = event.target.value;
    render(false);
    document.querySelector('#filter').focus();
  }
});

screen.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  if (form.id === 'plan-form') {
    const moves = data.getAll('move');
    const name = data.get('name').trim();
    if (!name || !moves.length) {
      document.querySelector('#plan-error').textContent = 'Enter a name and choose at least one exercise.';
      return;
    }
    const existing = plans.find(item => item.id === form.dataset.id);
    if (existing) Object.assign(existing, { name, moves });
    else plans.push({ id: `custom-${plans.length + 1}`, name, moves, custom: true, group: 'Custom plan', level: 'Your sequence', description: 'A workout you built from the Groundwork exercise library.' });
    open(`workout/${existing?.id ?? plans.at(-1).id}`);
  }
  if (form.id === 'settings-form') {
    Object.assign(settings, { rest: Number(data.get('rest')), auto: data.has('auto'), sound: data.has('sound'), reminder: data.get('reminder') });
    document.querySelector('#settings-status').textContent = 'Settings saved for this visit.';
  }
  if (form.id === 'replace-form') {
    session.moves[session.index] = data.get('replacement');
    setTimer(exercises[session.moves[session.index]].seconds);
    render();
  }
});

window.addEventListener('hashchange', () => {
  window.scrollTo(0, 0);
  render();
});
render(false);

