'use strict';

// Fictional practice data. Decisions last only until this page is reloaded.
const papers = [
  {
    topic: 'Screening in Sana’a',
    title: 'Breast cancer screening among women in Sana’a',
    abstract: 'A household survey asked adult women in Yemen about breast cancer awareness, previous screening and barriers to mammography.'
  },
  {
    topic: 'Blood pressure',
    title: 'Cardiovascular risk factors in a hospital population',
    abstract: 'Researchers surveyed adults in Yemen about hypertension and diabetes. The survey collected blood pressure measurements and medication histories.'
  },
  {
    topic: 'Student survey',
    title: 'Knowledge of mammography among university students',
    abstract: 'A university survey assessed female students’ knowledge of mammography. The abstract gives no information about the country where the study took place.'
  }
];

const get = id => document.getElementById(id);
const answers = [];
const choices = ['Include', 'Exclude', 'Maybe'];

function render() {
  const index = answers.length;
  const complete = index === papers.length;
  get('counter').textContent = index + ' of ' + papers.length + ' reviewed';
  get('undo').disabled = index === 0;
  get('choices').hidden = complete;
  get('results').hidden = !complete;
  if (!complete) {
    get('position').textContent = 'Fictional record ' + (index + 1) + ' of ' + papers.length;
    get('paper').textContent = papers[index].title;
    get('abstract').textContent = papers[index].abstract;
    return;
  }

  get('position').textContent = 'Practice complete';
  get('paper').textContent = 'Your screening decisions';
  get('abstract').textContent = 'In NanoScreen, included records advance to full-text review. You can return to uncertain records before finalizing the list.';
  const rows = answers.map((decision, i) => {
    const row = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = decision;
    row.append(papers[i].topic, label);
    return row;
  });
  get('decisions').replaceChildren(...rows);
}

function decide(choice) {
  if (answers.length === papers.length) return;
  answers.push(choice);
  render();
  if (answers.length === papers.length) get('restart').focus({ preventScroll: true });
}

function back() {
  if (!answers.length) return;
  answers.pop();
  render();
  get('include').focus({ preventScroll: true });
}

choices.forEach(choice => {
  get(choice.toLowerCase()).addEventListener('click', () => decide(choice));
});
get('undo').addEventListener('click', back);
get('restart').addEventListener('click', () => {
  answers.length = 0;
  render();
  get('include').focus({ preventScroll: true });
});

// Keyboard shortcuts apply only while the practice panel has focus.
get('practice').addEventListener('keydown', event => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  const choice = choices.find(label => label[0].toLowerCase() === key);
  if (!choice && key !== 'u') return;
  event.preventDefault();
  if (choice) decide(choice);
  else back();
});
render();
get('review').hidden = false;

const views = {
  projects: {
    image: './images/dashboard.png',
    alt: 'Project dashboard with three example reviews and progress for each stage',
    width: 1440, height: 830
  },
  screening: {
    image: './images/screening.png',
    alt: 'Title and abstract review with highlighted keywords, eligibility criteria and decision buttons',
    width: 1520, height: 1340
  }
};
for (const [id, view] of Object.entries(views)) {
  get(id).addEventListener('click', () => {
    for (const name of Object.keys(views)) get(name).setAttribute('aria-pressed', String(name === id));
    const shot = get('shot');
    shot.alt = view.alt;
    shot.width = view.width;
    shot.height = view.height;
    shot.src = view.image;
    get('full').href = get('zoom').href = view.image;
  });
}
get('selector').hidden = false;
