(() => {
const tiles = [...document.querySelectorAll('[data-photo]')];
const dialog = document.querySelector('.photo-dialog');
if (!dialog || !tiles.length) return;
const image = document.getElementById('photoFull');
const count = document.getElementById('photoCount');
let active = 0, origin;
function show(index) { active = (index + tiles.length) % tiles.length; image.src = tiles[active].dataset.photo; image.alt = tiles[active].querySelector('img').alt; count.textContent = `${active + 1} / ${tiles.length}`; }
function close() { dialog.close(); document.body.classList.remove('modal-open'); if(origin) origin.focus(); }
tiles.forEach((tile,index) => tile.addEventListener('click', () => { origin=tile; show(index); dialog.showModal(); document.body.classList.add('modal-open'); }));
dialog.querySelector('[data-photo-close]').addEventListener('click',close);
dialog.querySelector('[data-photo-prev]').addEventListener('click',()=>show(active-1));
dialog.querySelector('[data-photo-next]').addEventListener('click',()=>show(active+1));
dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(active-1);}if(e.key==='ArrowRight'){e.preventDefault();show(active+1);}});
let startX=0;image.addEventListener('touchstart',e=>{startX=e.changedTouches[0].clientX;},{passive:true});image.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45)show(active+(dx<0?1:-1));},{passive:true});
})();