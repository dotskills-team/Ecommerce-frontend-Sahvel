export const LANG_KEY = 'sahvel-lang';
/** Runs before anything is drawn: puts back the language chosen last time and keeps the page hidden until its Bangla texts are in. */
export const langScript = `try{if(localStorage.getItem('${LANG_KEY}')==='bn'){var d=document.documentElement;d.lang='bn';d.dataset.wait='';setTimeout(function(){delete d.dataset.wait},3000)}}catch(e){}`;
