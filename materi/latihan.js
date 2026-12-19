(function(){
var akar=document.documentElement;
var t=document.querySelector('.tema');
if(t)t.addEventListener('click',function(){var g=akar.getAttribute('data-tema')==='gelap';if(g)akar.removeAttribute('data-tema');else akar.setAttribute('data-tema','gelap');try{localStorage.setItem('pasti-asn:tema',g?'terang':'gelap')}catch(e){}});
var m=document.querySelector('.menu-materi');
if(m&&window.matchMedia('(min-width:1000px)').matches)m.open=true;
var huruf='ABCDE';
document.querySelectorAll('.latihan').forEach(function(l){
  var kunci=l.getAttribute('data-kunci');
  var skor={};
  (l.getAttribute('data-skor')||'').split(',').forEach(function(p){var a=p.split(':');if(a.length===2)skor[a[0].trim()]=+a[1]});
  var adaSkor=Object.keys(skor).length>0;
  var pj=l.querySelector('.penjelasan');
  var hasil=document.createElement('p');hasil.className='hasil';hasil.setAttribute('role','status');
  if(pj)pj.parentNode.insertBefore(hasil,pj);else l.appendChild(hasil);
  var tombol=[];
  l.querySelectorAll('ol.opsi > li').forEach(function(li,i){
    var h=huruf[i];
    var b=document.createElement('button');b.type='button';b.className='pilih';
    b.innerHTML='<span class="huruf">'+h+'</span><span class="teks-opsi">'+li.innerHTML+'</span>';
    li.innerHTML='';li.appendChild(b);tombol.push({b:b,h:h});
    b.addEventListener('click',function(){
      if(l.classList.contains('terjawab'))return;
      l.classList.add('terjawab');
      tombol.forEach(function(x){
        x.b.disabled=true;
        if(adaSkor){var s=document.createElement('span');s.className='skor';s.textContent=skor[x.h];x.b.appendChild(s);if(skor[x.h]===5)x.b.classList.add('benar');}
        else if(x.h===kunci)x.b.classList.add('benar');
      });
      if(adaSkor){var s5=skor[h]===5;b.classList.add(s5?'benar':'dipilih');hasil.textContent=s5?'Tepat, skor 5. Itu pilihan terbaik.':'Pilihanmu bernilai '+skor[h]+'. Pilihan skor 5 ditandai hijau.';hasil.className='hasil '+(s5?'ok':'kurang');}
      else{var ok=h===kunci;if(!ok)b.classList.add('salah');hasil.textContent=ok?'Benar! Jawabannya '+kunci+'.':'Belum tepat. Jawaban benar: '+kunci+'.';hasil.className='hasil '+(ok?'ok':'kurang');}
      if(pj)pj.classList.add('tampil');
    });
  });
  var ulang=document.createElement('button');ulang.type='button';ulang.className='ulang';ulang.textContent='Coba lagi';
  ulang.addEventListener('click',function(){l.classList.remove('terjawab');hasil.textContent='';hasil.className='hasil';if(pj)pj.classList.remove('tampil');tombol.forEach(function(x){x.b.disabled=false;x.b.classList.remove('benar','salah','dipilih');var s=x.b.querySelector('.skor');if(s)s.remove();});});
  l.appendChild(ulang);
});
})();
