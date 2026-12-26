/* Page helpers that used to be inline <script> blocks in index.html.
 * netlify.toml sends `script-src 'self'`, which blocks inline scripts, so on the live
 * site none of these ever ran. Moved here verbatim; loaded with `defer` before every
 * other script, so they still run before royal.js exactly as the inline versions did. */

/* instant first view (royal.css v129): show the hero copy as soon as the page is parsed instead of waiting for every script */
(function(){var b=document.body;b.classList.add("loaded");[].forEach.call(document.querySelectorAll("[data-hero-title] .ln"),function(l){l.classList.add("in")});var h=document.querySelector("[data-hero]");if(h)h.classList.add("revealed");var L=document.querySelector("[data-loader]");if(L){L.classList.add("gone");setTimeout(function(){L.hidden=true},500)}})();

/* "24 h" work-hours ring: animate when it scrolls into view */
(function(){var w=document.querySelector('.wf2');if(!w)return;if(!('IntersectionObserver'in window)){w.classList.add('in');return}new IntersectionObserver(function(e,o){if(e[0].isIntersecting){w.classList.add('in');o.disconnect()}},{threshold:.3}).observe(w)})();

/* "Swipe for all 5 cities" cue under the city cards on narrow screens */
(function(){var r=document.querySelector('[data-cpc]');if(!r)return;var c=document.createElement('div');c.className='sw-cue dark';c.setAttribute('aria-hidden','true');
c.innerHTML='<span class="sw-ar"><svg viewBox="0 0 24 24"><path d="M5 12h14M14 7l5 5-5 5"/></svg></span><span class="sw-t">Swipe for all 5 cities</span><span class="sw-bar"><i></i></span>';r.insertAdjacentElement('afterend',c);
function u(){var m=r.scrollWidth-r.clientWidth;c.hidden=m<6;if(c.hidden)return;c.style.setProperty('--w',Math.max(.12,r.clientWidth/r.scrollWidth).toFixed(3));c.style.setProperty('--p',(r.scrollLeft/m).toFixed(3));c.classList.toggle('end',r.scrollLeft>m-6)}
r.addEventListener('scroll',function(){if(r.scrollLeft>6)c.classList.add('used');u()},{passive:true});addEventListener('resize',u);requestAnimationFrame(u);})();

/* v134: while typing on a phone, the Ask Tutee bar is pinned right on top of the keyboard.
   v170: not in the one-screen Questions card on phones (mobile.js #faq.m-fqA) — there the bar stays in the card and the browser scrolls it above the keyboard. */
(function(){var i=document.querySelector("[data-ask-input]");if(!i)return;var f=i.closest("form"),vv=window.visualViewport,h=document.documentElement,ph=null,raf=0;
if(!vv||!matchMedia("(max-width:760px)").matches&&!("ontouchend" in window))return;
function place(){raf=0;if(!f.classList.contains("kb-pin"))return;var top=vv.offsetTop+vv.height-f.offsetHeight-8;var T=Math.max(vv.offsetTop+8,top),L=vv.offsetLeft+10;f.style.width=(vv.width-20)+"px";f.style.top=T+"px";f.style.left=L+"px";var r=f.getBoundingClientRect();if(Math.abs(r.top-T)>1||Math.abs(r.left-L)>1){f.style.top=(2*T-r.top)+"px";f.style.left=(2*L-r.left)+"px";}}
function q(){if(!raf)raf=requestAnimationFrame(place);}
function pin(){if(f.classList.contains("kb-pin")||i.closest(".tai-panel")||i.closest("#faq.m-fqA"))return;f.classList.add("kb-pin");ph=document.createElement("div");ph.style.height=f.offsetHeight+"px";f.parentNode.insertBefore(ph,f);var had=document.activeElement===i;document.body.appendChild(f);if(had){try{i.focus({preventScroll:true});}catch(x){}}f.classList.add("kb-pin");h.classList.add("kb-open");place();}
function unpin(){f.classList.remove("kb-pin");h.classList.remove("kb-open");f.style.top=f.style.left=f.style.width="";if(ph){ph.parentNode.insertBefore(f,ph);ph.remove();ph=null;}}
i.addEventListener("touchend",function(e){if(document.activeElement===i||i.closest(".tai-panel")||i.closest("#faq.m-fqA"))return;e.preventDefault();pin();try{i.focus({preventScroll:true});}catch(x){i.focus();}},{passive:false});
i.addEventListener("focus",pin);
i.addEventListener("blur",function(){setTimeout(function(){if(document.activeElement!==i)unpin();},50);});
f.addEventListener("submit",function(){setTimeout(q,60);});
vv.addEventListener("resize",q);vv.addEventListener("scroll",q);addEventListener("scroll",q,{passive:true});})();

/* v135: floating "Your Canada plan" pill (desktop) — appears after the hero, hides at the form */
(function(){var p=document.querySelector("[data-cpill]");if(!p)return;var a=p.querySelector("a"),c=document.getElementById("contact"),q=0;
function u(){q=0;var r=c?c.getBoundingClientRect():null,on=scrollY>innerHeight*.7&&!(r&&r.top<innerHeight*.85&&r.bottom>80);p.classList.toggle("on",on);p.setAttribute("aria-hidden",on?"false":"true");a.tabIndex=on?0:-1;}
addEventListener("scroll",function(){if(!q)q=requestAnimationFrame(u);},{passive:true});addEventListener("resize",u);u();})();
