try {
 const value=localStorage.getItem('motion');
 document.documentElement.dataset.motion=['cinematic','minimal'].includes(value)?value:'balanced';
}catch{}
