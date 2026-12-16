const questions = [
  {
    tag: '友情突发事件',
    question: '朋友突然发来一句：「下楼，我到你家楼下了！」小葵最可能：',
    short: '朋友突然到楼下',
    options: ['「等我三分钟！」然后十五分钟后出现', '穿着拖鞋就冲下去，形象明天再说', '先问：「带吃的了吗？没带我不去」', '嘴上说着好突然，心里已经开心到转圈'],
    answer: 0
  },
  {
    tag: '像素关卡',
    question: '小葵和朋友误入像素游戏，最终 Boss 竟然是「星期一」。小葵会选择：',
    short: '像素游戏大战星期一',
    options: ['直接硬打，早点打完早点放假', '满地图找 Bug，能逃课就绝不硬拼', '先和朋友研究阵容，组队必须有仪式感', '在存档点睡一觉，说不定醒来就是周五'],
    answer: 0
  },
  {
    tag: '梦境商店',
    question: '如果小葵在梦里开了一家店，店里最可能卖：',
    short: '梦里的神秘商店',
    options: ['没地方存放的坏心情，回收后换成糖果', '各种颜色和日期的日落', '一小瓶勇气，出门前喝一口', '朋友的废话，可以免费寄存，永久保管'],
    answer: 2
  },
  {
    tag: '向日葵频道',
    question: '如果小葵能和一株向日葵聊一分钟，最想问：',
    short: '和向日葵聊一分钟',
    options: ['「每天追着太阳跑，你会累吗？」', '「太阳落山以后，你都在想什么？」', '「你觉得我今年开花了吗？」', '「怎样才能像你一样，一直朝着亮的地方？」'],
    answer: 3
  },
  {
    tag: '宇宙颁奖礼',
    question: '宇宙决定给小葵和朋友颁一个友情奖杯。小葵最想要上面写着：',
    short: '宇宙友情奖杯',
    options: ['年度最佳饭搭子', '终身废话接收站', '指定旅行同路人', '人生联机队友，掉线也会等彼此'],
    answer: 3
  }
];
const results = [
  ['恭喜你解锁全新小葵', '没关系，重新认识一次也很浪漫。'],
  ['友情很好，答案随缘', '至少朋友没有选错，答案下次再努力。'],
  ['正在连接小葵频道', '你懂一部分小葵，还有一部分等你联机探索。'],
  ['是很合拍的朋友', '基础默契已连接，再多约几次就能满格。'],
  ['默契快满格啦', '只差一道题，可以罚自己请小葵喝奶茶。'],
  ['脑电波完全同频', '建议立刻组队，连星期一都拦不住你们。']
];
const letters = ['A', 'B', 'C', 'D'];
const startScreen = document.getElementById('startScreen');
const quizScreen = document.getElementById('quizScreen');
const resultScreen = document.getElementById('resultScreen');
const nameInput = document.getElementById('playerName');
let current = 0;
let answers = [];
let locked = false;
let playerName = '';
try { nameInput.value = localStorage.getItem('xk-friend-quiz-name') || ''; } catch (_) {}

function showScreen(screen) {
  startScreen.hidden = screen !== 'start';
  quizScreen.hidden = screen !== 'quiz';
  resultScreen.hidden = screen !== 'result';
  document.querySelector('.machine').scrollTop = 0;
  window.scrollTo(0, 0);
}
function renderQuestion() {
  locked = false;
  const q = questions[current];
  document.getElementById('questionCount').textContent = `QUESTION ${String(current + 1).padStart(2, '0')} / 05`;
  document.getElementById('questionTag').textContent = q.tag;
  document.getElementById('progressFill').style.width = `${current / questions.length * 100}%`;
  document.getElementById('questionText').textContent = q.question;
  const options = document.getElementById('options');
  options.textContent = '';
  q.options.forEach((text, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option';
    button.innerHTML = `<span class="option-key">${letters[index]}</span><span class="option-text"></span>`;
    button.querySelector('.option-text').textContent = text;
    button.addEventListener('click', () => chooseAnswer(index, button));
    options.appendChild(button);
  });
}
function chooseAnswer(index, button) {
  if (locked) return;
  locked = true;
  answers[current] = index;
  button.classList.add('chosen');
  document.querySelectorAll('.option').forEach(option => { option.disabled = true; });
  setTimeout(() => {
    if (current < questions.length - 1) {
      current++;
      renderQuestion();
    } else {
      document.getElementById('progressFill').style.width = '100%';
      showResult();
    }
  }, 230);
}
function showResult() {
  const correct = answers.filter((answer, index) => answer === questions[index].answer).length;
  const score = correct * 20;
  document.getElementById('resultName').textContent = `${playerName || '这位朋友'} × 小葵`;
  document.getElementById('scoreNumber').textContent = score;
  document.getElementById('resultTitle').textContent = results[correct][0];
  document.getElementById('resultCopy').textContent = results[correct][1];
  const blocks = document.getElementById('scoreBlocks');
  blocks.textContent = '';
  for (let i = 0; i < 5; i++) {
    const block = document.createElement('i');
    if (i < correct) block.className = 'on';
    blocks.appendChild(block);
  }
  const review = document.getElementById('answerReview');
  review.textContent = '';
  questions.forEach((q, index) => {
    const isCorrect = answers[index] === q.answer;
    const item = document.createElement('div');
    item.className = `review-item${isCorrect ? '' : ' is-wrong'}`;
    const yourAnswer = isCorrect ? '' : `<p class="your-answer">你选：${letters[answers[index]]} · ${q.options[answers[index]]}</p>`;
    item.innerHTML = `<span class="mark">0${index + 1}</span><div><strong>${q.short} · ${isCorrect ? '同频' : '错频'}</strong><p>小葵：${letters[q.answer]} · ${q.options[q.answer]}</p>${yourAnswer}</div>`;
    review.appendChild(item);
  });
  showScreen('result');
}
let toastTimer;
function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}
async function shareText(text) {
  const url = `${location.origin}/2025/friend-quiz/`;
  if (navigator.share) {
    try { await navigator.share({ title: '小葵朋友默契测评', text, url }); return; }
    catch (error) { if (error.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast('成绩和链接复制好啦，去喊朋友吧');
  } catch (_) {
    const input = document.createElement('textarea');
    input.value = `${text} ${url}`;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    input.remove();
    toast('链接复制好啦，去喊朋友吧');
  }
}
document.getElementById('startBtn').addEventListener('click', () => {
  playerName = nameInput.value.trim().slice(0, 12);
  try { localStorage.setItem('xk-friend-quiz-name', playerName); } catch (_) {}
  current = 0;
  answers = [];
  showScreen('quiz');
  renderQuestion();
});
document.getElementById('retryBtn').addEventListener('click', () => showScreen('start'));
document.getElementById('shareBtn').addEventListener('click', () => {
  const score = document.getElementById('scoreNumber').textContent;
  const title = document.getElementById('resultTitle').textContent;
  shareText(`${playerName || '我'}在小葵默契测评拿到 ${score}%：${title}！你能超过我吗？`);
});
document.getElementById('inviteBtn').addEventListener('click', () => shareText('来测测你有多懂小葵！五道脑洞题，看看你们的默契能到多少。'));
