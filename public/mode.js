try {
 const theme=localStorage.getItem('adrija-theme');
 if(theme==='light'||theme==='dark') document.documentElement.dataset.theme=theme;
 const value=localStorage.getItem('motion');
 document.documentElement.dataset.motion=['cinematic','minimal'].includes(value)?value:'balanced';
}catch{}
