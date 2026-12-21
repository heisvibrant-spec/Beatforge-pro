// ════════════════════════════════════════════════════════
// NOTIFY
// ════════════════════════════════════════════════════════
function notify(msg){
  const n=document.getElementById('notif'); n.textContent=msg; n.classList.add('show');
  clearTimeout(window._nt); window._nt=setTimeout(()=>n.classList.remove('show'),2200);
}

