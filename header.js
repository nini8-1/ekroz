'use strict';
(() => {
  const header=document.querySelector('.header');
  if(!header)return;
  let last=Math.max(0,window.scrollY),down=0,up=0,scheduled=false;
  const show=()=>header.classList.remove('header-hidden');
  const check=()=>{
    const y=Math.max(0,window.scrollY);
    const dy=y-last;
    if(y<=16){show();down=up=0}
    else if(dy>0){down+=dy;up=0;if(down>=14&&y>header.offsetHeight&&!(header.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')))header.classList.add('header-hidden')}
    else if(dy<0){up-=dy;down=0;if(up>=8)show()}
    last=y;scheduled=false;
  };
  window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(check)}},{passive:true});
  window.addEventListener('pageshow',()=>{last=Math.max(0,window.scrollY);down=up=0;show()});
  header.addEventListener('focusin',show);
})();
