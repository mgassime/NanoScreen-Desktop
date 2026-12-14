'use strict';

// Fictional practice data. Decisions last only until this page is reloaded.
const papers = [
  {
    code: 'D01',
    topic: 'Fasting glucose',
    title: 'Vitamin D and fasting glucose in adults with prediabetes',
    abstract: 'Adults with prediabetes were randomly assigned to daily vitamin D or placebo. Investigators measured fasting glucose at baseline and after 12 weeks.',
    suggested: 'Include',
    reason: 'Random allocation and a glucose outcome meet the criteria.'
  },
  {
    code: 'D02',
    topic: 'Workplace survey',
    title: 'Vitamin D status and blood pressure in working adults',
    abstract: 'A workplace survey measured vitamin D levels and blood pressure at a single visit. Researchers compared employees with different vitamin D levels.',
    suggested: 'Exclude',
    reason: 'This survey measured exposure without assigning treatment.'
  },
  {
    code: 'D04',
    topic: 'Nutrition program',
    title: 'Vitamin D in a nutrition program for adults at risk of diabetes',
    abstract: 'Adults joined a nutrition program or received usual care. The report mentions vitamin D and changes in blood glucose but does not describe allocation or the other components of the program.',
    suggested: 'Maybe',
    reason: 'Check how groups were assigned and whether the effect of vitamin D can be isolated.'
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
    get('position').textContent = 'Training case ' + papers[index].code;
    get('paper').textContent = papers[index].title;
    get('abstract').textContent = papers[index].abstract;
    return;
  }

  get('position').textContent = 'Practice complete';
  get('paper').textContent = 'Compare your decisions';
  get('abstract').textContent = 'Check the reasons below. Use Undo to change your last decision.';
  const rows = answers.map((decision, i) => {
    const row = document.createElement('li');
    const paper = papers[i];
    const label = document.createElement('strong');
    label.textContent = paper.code + ' · ' + paper.topic + ' · ' + decision;
    const feedback = document.createElement('span');
    feedback.textContent = (decision === paper.suggested ? 'Matches the guide. ' :
      'The guide suggests ' + paper.suggested + '. ') + paper.reason;
    row.append(label, feedback);
    return row;
  });
  get('decisions').replaceChildren(...rows);
}

function decide(choice) {
  if (answers.length === papers.length) return;
  answers.push(choice);
  render();
  if (answers.length === papers.length) get('paper').focus();
}

function back() {
  if (!answers.length) return;
  answers.pop();
  render();
  get('include').focus();
}

choices.forEach(choice => {
  get(choice.toLowerCase()).addEventListener('click', () => decide(choice));
});
get('undo').addEventListener('click', back);
get('restart').addEventListener('click', () => {
  answers.length = 0;
  render();
  get('include').focus();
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
