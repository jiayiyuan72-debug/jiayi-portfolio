const questions = [
  {
    tag: '友情突发事件',
    question: '朋友的「我到楼下了」像一颗小爆竹，突然炸进平静下午。小葵最可能：',
    short: '朋友突然到楼下',
    options: ['先回「三分钟！」再把三分钟轻轻揉成十五分钟', '拖鞋一蹬就冲下去，发型明天再处理', '先发一张菜单：人来可以，饭也得到', '嘴上说好突然，心里已经噼里啪啦放烟花'],
    answer: 0
  },
  {
    tag: '像素关卡',
    question: '星期一变成像素 Boss，堵住周末出口，血条上还写着「还有五天」。小葵会：',
    short: '像素游戏大战星期一',
    options: ['抡起枕头直接开打，早点通关早点放假', '满地找 Bug，能逃课就绝不硬拼', '先和朋友摆好阵形，组队必须有仪式感', '躲进存档点睡一觉，赌醒来就是周五'],
    answer: 0
  },
  {
    tag: '梦境商店',
    question: '小葵在梦里开了一家不收钱的小店，货架上最可能摆着：',
    short: '梦里的神秘商店',
    options: ['坏心情回收罐，投进去就咕噜咕噜变成糖', '不同颜色和日期的日落，一瓶一瓶排好', '口袋装勇气，出门前喝一口就能抬头', '朋友废话寄存柜，免费保管到天荒地老'],
    answer: 2
  },
  {
    tag: '向日葵频道',
    question: '向日葵偷偷开通深夜电台，小葵抢到一分钟通话，最想问：',
    short: '向日葵深夜电台',
    options: ['「每天追太阳，你的脖子不会酸吗？」', '「太阳下班以后，你都会想些什么？」', '「你觉得我今年，算不算也开了一点花？」', '「教我一下，怎样才能一直朝着亮的地方？」'],
    answer: 3
  },
  {
    tag: '宇宙颁奖礼',
    question: '宇宙快递送来一座友情奖杯，小葵最想在上面刻：',
    short: '宇宙友情奖杯',
    options: ['年度最佳饭搭子，见面先问吃什么', '终身废话接收站，二十四小时营业', '指定旅行同路人，下一站也一起', '人生联机队友，掉线也会等彼此'],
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
  publishQuizScore(score);
}
function renderQuizBoard(listId, rows, mineId) {
  const list = document.getElementById(listId);
  list.textContent = '';
  if (!rows || !rows.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = '还没有人上榜，来当第一个';
    list.appendChild(li);
    return;
  }
  rows.slice(0, 5).forEach((row, index) => {
    const li = document.createElement('li');
    if (mineId && row.id === mineId) li.className = 'is-mine';
    const rank = document.createElement('span');
    rank.className = 'rank';
    rank.textContent = String(index + 1).padStart(2, '0');
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = row.nickname;
    const score = document.createElement('span');
    score.className = 'score';
    score.textContent = row.score + '%';
    li.append(rank, name, score);
    list.appendChild(li);
  });
}
async function loadQuizBoard() {
  try {
    const response = await fetch('/api/friend-quiz/leaderboard', { cache: 'no-store' });
    if (!response.ok) return null;
    const json = await response.json();
    return json.data || [];
  } catch (_) {
    return null;
  }
}
async function publishQuizScore(score) {
  const board = document.getElementById('resultBoard');
  const note = document.getElementById('boardNote');
  board.hidden = false;
  if (!playerName) {
    note.textContent = '这次没有留代号，成绩没有上榜';
    renderQuizBoard('resultBoardList', await loadQuizBoard());
    return;
  }
  note.textContent = '正在把成绩写上默契榜…';
  renderQuizBoard('resultBoardList', []);
  try {
    const response = await fetch('/api/friend-quiz/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: playerName, score })
    });
    const json = await response.json();
    if (!response.ok) throw new Error(json.error || '榜单暂时没连上');
    renderQuizBoard('resultBoardList', json.data, json.mine && json.mine.id);
    if (json.first) {
      note.textContent = json.rank ? `第一次成绩已收录 · 当前第 ${json.rank} 名` : '第一次成绩已收录';
    } else {
      note.textContent = `你之前已经测过了，只记录第一次的 ${json.mine.score}%`;
    }
    document.getElementById('startBoard').hidden = false;
    renderQuizBoard('startBoardList', json.data);
  } catch (error) {
    renderQuizBoard('resultBoardList', await loadQuizBoard());
    note.textContent = `${error.message}，这次成绩没有写入`;
  }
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
loadQuizBoard().then(rows => {
  if (!rows) return;
  document.getElementById('startBoard').hidden = false;
  renderQuizBoard('startBoardList', rows);
});
