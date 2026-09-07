import { supabase } from "./supabase/supabase.js";
import { setupGoogleAuthButton, getCurrentPlayer } from "./supabase/google-auth-ui.js";
import { loadRanking } from "./supabase/ranking-ui.js";
import { saveGameResult } from "./supabase/game-sync.js";

'use strict';
const QUESTIONS=[
 {a:'cpu',q:'Qual componente é conhecido como o “cérebro” do computador?',c:'Hardware',d:'FÁCIL'},
 {a:'ram',q:'Qual memória temporária guarda dados enquanto os programas estão em execução?',c:'Hardware',d:'FÁCIL'},
 {a:'ssd',q:'Qual dispositivo de armazenamento costuma ser mais rápido que um HD?',c:'Hardware',d:'FÁCIL'},
 {a:'wifi',q:'Qual tecnologia permite conexão de rede sem fio?',c:'Redes',d:'FÁCIL'},
 {a:'linux',q:'Qual sistema operacional é conhecido por ser open source e ter o pinguim Tux?',c:'Sistemas',d:'FÁCIL'},
 {a:'python',q:'Qual linguagem tem sintaxe simples e é muito usada em dados e IA?',c:'Programação',d:'MÉDIO'},
 {a:'javascript',q:'Qual linguagem é essencial para tornar páginas web interativas?',c:'Web',d:'MÉDIO'},
 {a:'html',q:'Qual tecnologia define a estrutura de uma página web?',c:'Web',d:'FÁCIL'},
 {a:'css',q:'Qual tecnologia controla estilos, cores e layout de uma página?',c:'Web',d:'FÁCIL'},
 {a:'git',q:'Qual ferramenta é usada para controlar versões do código?',c:'DevTools',d:'MÉDIO'},
 {a:'api',q:'Qual sigla representa uma interface usada para comunicação entre sistemas?',c:'Backend',d:'MÉDIO'},
 {a:'cloud',q:'Como chamamos a infraestrutura de serviços e recursos computacionais acessados pela internet?',c:'Cloud',d:'MÉDIO'}
];
const ACH=[['first','Primeiro passo','Complete uma pergunta'],['five','Sequência','Acerte 5 seguidas'],['ten','Mestre','Acerte 10 seguidas'],['perfect','Perfeccionista','Finalize sem errar'],['speed','Relâmpago','Finalize no modo Velocidade'],['study','Estudioso','Use o modo Estudo'],['score','Pontuador','Faça 500 pontos em uma partida'],['daily','Desafio diário','Complete o desafio diário']];
const MODES={classic:{time:60,mult:1},speed:{time:30,mult:1.8},study:{time:0,mult:.8}};
const KEY='cruzadinha-tech-v2';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let state=JSON.parse(localStorage.getItem(KEY)||'null')||{xp:0,level:1,games:0,best:0,bestCombo:0,totalAnswers:0,totalCorrect:0,unlocked:[],sound:true,theme:'dark'};
let game={mode:'classic',index:0,points:0,lives:3,combo:0,bestCombo:0,correct:0,answered:0,time:60,timer:null,usedHint:false,daily:false,finished:false};
function save(){localStorage.setItem(KEY,JSON.stringify(state));renderProfile();}
function norm(v){return v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');}
function beep(freq=520,dur=.07){if(!state.sound)return;try{const C=window.AudioContext||window.webkitAudioContext,ctx=new C(),o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;o.type='sine';g.gain.value=.035;o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+dur)}catch{}}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),2200)}
function renderProfile(){const lvl=Math.max(1,state.level),base=(lvl-1)*100,cur=state.xp-base;$('#level').textContent=lvl;$('#xp').textContent=state.xp;$('#xpNext').textContent=100-cur;$('#xpBar').style.width=Math.min(100,cur)+'%';$('#rankName').textContent=lvl<3?'Novato Tech':lvl<6?'Explorador Tech':lvl<10?'Dev em Evolução':lvl<20?'Mestre do Código':'Lenda Tech';$('#gamesPlayed').textContent=state.games;$('#bestScore').textContent=state.best;$('#bestCombo').textContent=state.bestCombo+'x';$('#accuracy').textContent=(state.totalAnswers?Math.round(state.totalCorrect/state.totalAnswers*100):0)+'%';$('#achievementCount').textContent=state.unlocked.length+'/8';
 const box=$('#achievements');box.innerHTML=ACH.map(([id,n,d])=>`<div class="achievement ${state.unlocked.includes(id)?'unlocked':''}"><span>${state.unlocked.includes(id)?'🏆':'🔒'}</span><div><b>${n}</b><small>${d}</small></div></div>`).join('');}
function unlock(id){if(!state.unlocked.includes(id)){state.unlocked.push(id);save();toast('🏅 Conquista desbloqueada!');beep(760,.12)}}
function addXP(n){state.xp+=n;while(state.xp>=state.level*100){state.level++;toast('⬆️ Você subiu de nível!');beep(880,.12)}save()}
function setMode(mode){game.mode=mode;$$('.mode').forEach(x=>x.classList.toggle('active',x.dataset.mode===mode));startGame(false)}
function buildBoard(){const e=$('#crossword');e.innerHTML='';QUESTIONS.forEach((q,i)=>{const row=document.createElement('div');row.className='word-row';row.dataset.i=i;for(let j=0;j<q.a.length;j++){const cell=document.createElement('span');cell.className='cell';cell.textContent='•';row.appendChild(cell)}e.appendChild(row)})}
function reveal(i,answer){const row=$(`.word-row[data-i="${i}"]`);if(!row)return;[...row.children].forEach((c,j)=>{c.textContent=answer[j]?.toUpperCase()||'';c.classList.add('revealed')});row.classList.add('done')}
function renderGame(){const q=QUESTIONS[game.index];$('#points').textContent=game.points;$('#combo').textContent=game.combo+'x';$('#lives').textContent=game.lives;$('#correct').textContent=game.correct;$('#timer').textContent=MODES[game.mode].time?game.time+'s':'∞';$('#questionNumber').textContent=`${game.index+1}/${QUESTIONS.length}`;$('#category').textContent=q.c;$('#difficulty').textContent=q.d;$('#clueNumber').textContent=String(game.index+1).padStart(2,'0');$('#question').textContent=q.q;const p=Math.round(game.index/QUESTIONS.length*100);$('#progressText').textContent=p+'%';$('#progressBar').style.width=p+'%';$('#answer').value='';$('#answer').focus();$('#feedback').textContent='';$('#hintCost').textContent=game.mode==='study'?'0':'-15'}
function startTimer(){clearInterval(game.timer);if(!MODES[game.mode].time){return}game.time=MODES[game.mode].time;game.timer=setInterval(()=>{game.time--;$('#timer').textContent=game.time+'s';if(game.time<=0){clearInterval(game.timer);toast('⏱️ Tempo esgotado!');endGame(false)}},1000)}
function startGame(daily=false){game={...game,index:0,points:0,lives:3,combo:0,bestCombo:0,correct:0,answered:0,time:MODES[game.mode].time,usedHint:false, daily,finished:false};if(daily){game.mode='classic';game.index=new Date().getDate()%QUESTIONS.length}buildBoard();renderGame();startTimer();$('#game').scrollIntoView({behavior:'smooth',block:'start'})}
function answer(){if(game.finished)return;const input=norm($('#answer').value);if(!input){toast('Digite uma resposta.');return}const q=QUESTIONS[game.index];game.answered++;state.totalAnswers++;if(input===norm(q.a)){game.correct++;state.totalCorrect++;game.combo++;game.bestCombo=Math.max(game.bestCombo,game.combo);const mult=MODES[game.mode].mult;const earned=Math.round((50+game.combo*10)*mult)+(game.usedHint?0:10);game.points+=earned;reveal(game.index,q.a);$('#feedback').textContent=`✅ Correto! +${earned} pontos`;$('#feedback').className='feedback ok';addXP(Math.round(earned*.45));if(game.combo>=5)unlock('five');if(game.combo>=10)unlock('ten');beep(760,.1);game.index++;game.usedHint=false;if(game.index>=QUESTIONS.length){endGame(true);return}renderGame();}else{game.lives--;game.combo=0;$('#feedback').textContent='❌ Não foi dessa vez. Tente novamente.';$('#feedback').className='feedback bad';$('#answer').classList.remove('shake');void $('#answer').offsetWidth;$('#answer').classList.add('shake');beep(180,.1);if(game.lives<=0){endGame(false)}}}
function hint(){if(game.finished)return;const q=QUESTIONS[game.index],cells=[...document.querySelectorAll(`.word-row[data-i="${game.index}"] .cell`)];const hidden=cells.findIndex(c=>c.textContent==='•');if(hidden<0)return;if(game.mode!=='study'&&game.points<15){toast('Você precisa de 15 pontos para usar a dica.');return}if(game.mode!=='study')game.points-=15;cells[hidden].textContent=q.a[hidden].toUpperCase();cells[hidden].classList.add('hint');game.usedHint=true;$('#points').textContent=game.points;toast(`💡 Letra revelada: ${q.a[hidden].toUpperCase()}`);beep(620,.06)}
function skip(){if(game.finished)return;game.lives--;game.combo=0;toast('⏭️ Palavra pulada.');if(game.lives<=0)endGame(false);else{game.index++;if(game.index>=QUESTIONS.length)endGame(true);else renderGame()}}
function endGame(win){clearInterval(game.timer);game.finished=true;state.games++;state.best=Math.max(state.best,game.points);state.bestCombo=Math.max(state.bestCombo,game.bestCombo);if(win&&game.correct===QUESTIONS.length)unlock('perfect');if(game.mode==='speed'&&win)unlock('speed');if(game.mode==='study')unlock('study');if(game.points>=500)unlock('score');if(game.daily)unlock('daily');const xp=Math.round(game.points*.25)+(win?40:10);addXP(xp);save();saveGameResult({mode:game.mode,score:game.points,xpEarned:xp,correctAnswers:game.correct,totalAnswers:game.answered,bestCombo:game.bestCombo,won:win,daily:game.daily}).then(()=>{const list=document.querySelector("#ranking-list");if(list){getCurrentPlayer().then(p=>p&&loadRanking(list,p.user.id)).catch(()=>{});}}).catch(error=>console.warn("Resultado online não salvo:",error));$('#resultIcon').textContent=win?'🏆':'💀';$('#resultTitle').textContent=win?'Missão concluída!':'Fim de jogo';$('#resultDescription').textContent=win?'Você completou o desafio e ganhou XP.':'Suas vidas acabaram. Treine e tente novamente!';$('#resultPoints').textContent=game.points;$('#resultXp').textContent=xp;$('#resultAccuracy').textContent=Math.round((game.correct/Math.max(1,game.answered))*100)+'%';$('#resultModal').showModal()}
function reset(){if(!confirm('Apagar todo o progresso salvo?'))return;localStorage.removeItem(KEY);location.reload()}
function init(){renderProfile();buildBoard();renderGame();document.body.dataset.theme=state.theme;$('#themeBtn').textContent=state.theme==='light'?'☀️':'🌙';$('#soundBtn').textContent=state.sound?'🔊':'🔇';$('#startBtn').onclick=()=>startGame(false);$('#dailyBtn').onclick=()=>startGame(true);$('#submitBtn').onclick=answer;$('#answer').addEventListener('keydown',e=>{if(e.key==='Enter')answer()});$('#hintBtn').onclick=hint;$('#skipBtn').onclick=skip;$('#helpBtn').onclick=()=>$('#helpModal').showModal();$('#playAgainBtn').onclick=()=>{$('#resultModal').close();startGame(false)};$('#resetBtn').onclick=reset;$('#soundBtn').onclick=()=>{state.sound=!state.sound;$('#soundBtn').textContent=state.sound?'🔊':'🔇';save()};$('#themeBtn').onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';document.body.dataset.theme=state.theme;$('#themeBtn').textContent=state.theme==='light'?'☀️':'🌙';save()};$$('.mode').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));$('#modeBtn').onclick=()=>document.querySelector('.mode-list').classList.toggle('open');$$('[data-close]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.close).close());document.addEventListener('keydown',e=>{if(e.key==='h'||e.key==='H')hint();if(e.key==='Escape')$$('dialog[open]').forEach(d=>d.close())});const p=$('#particles');for(let i=0;i<24;i++){const s=document.createElement('i');s.style.setProperty('--x',Math.random()*100+'%');s.style.setProperty('--d',(5+Math.random()*8)+'s');s.style.setProperty('--delay',(-Math.random()*8)+'s');p.appendChild(s)}if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});}

async function bootOnline() {
  const authScreen = document.querySelector("#auth-screen");
  const appShell = document.querySelector(".app-shell");
  const googleButton = document.querySelector("#google-login");
  const rankingList = document.querySelector("#ranking-list");

  appShell.style.display = "none";
  setupGoogleAuthButton(googleButton);

  const renderOnline = async () => {
    try {
      const player = await getCurrentPlayer();
      if (!player) {
        authScreen.hidden = false;
        appShell.style.display = "none";
        return;
      }

      authScreen.hidden = true;
      appShell.style.display = "block";

      document.querySelector("#profile-name").textContent = player.profile.display_name || player.profile.username;
      document.querySelector("#profile-username").textContent = "@" + player.profile.username;
      document.querySelector("#profile-level").textContent = "Nível " + player.profile.level;
      document.querySelector("#profile-xp").textContent = player.profile.xp.toLocaleString("pt-BR") + " XP";

      const avatar = document.querySelector("#profile-avatar");
      avatar.src = player.profile.avatar_url || "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="100%" height="100%" rx="32" fill="#161c31"/><text x="50%" y="55%" text-anchor="middle" fill="#00e5ff" font-size="28">⚡</text></svg>`);

      await loadRanking(rankingList, player.user.id);
    } catch (error) {
      console.error("Erro ao carregar modo online:", error);
      toast("⚠️ Não foi possível carregar o perfil online.");
    }
  };

  document.querySelector("#logoutBtn")?.addEventListener("click", async () => {
    await supabase.auth.signOut();
    location.reload();
  });

  supabase.auth.onAuthStateChange(() => {
    setTimeout(renderOnline, 0);
  });

  await renderOnline();
}

init();
bootOnline();
