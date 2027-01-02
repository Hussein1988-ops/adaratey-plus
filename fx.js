// تأثيرات إداراتي بلس: نار وبرق، أصوات، ساعة وطقس
(()=>{
const css=document.createElement('style');css.textContent=`
#fxc{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30}
section.on{animation:book .55s ease;transform-origin:right center}
@keyframes book{from{opacity:0;transform:perspective(900px) rotateY(-55deg) scale(.92)}}
select.tw{animation:tw .45s}@keyframes tw{50%{transform:scaleY(.15)}}
#home{display:flex;gap:10px;align-items:center;background:#ffffff12;border:1px solid #ffffff2b;border-radius:22px;padding:12px}
#clk{width:108px;flex:none}#wx{flex:1;text-align:center;line-height:1.7}#wi{font-size:44px;display:inline-block;animation:bob 2.5s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-7px) rotate(6deg)}}`;document.head.append(css);

const h=document.createElement('div');h.id='home';
h.innerHTML=`<svg id="clk" viewBox="-50 -50 100 100"><circle r="47" fill="#0b1030" stroke="#ffd166" stroke-width="3"/>${[...Array(12)].map((_,i)=>`<line y1="-42" y2="-${i%3?38:34}" stroke="#fff" stroke-width="${i%3?1:2.5}" transform="rotate(${i*30})"/>`).join('')}<line id="hh" y2="-22" stroke="#fff" stroke-width="4" stroke-linecap="round"/><line id="mm" y2="-32" stroke="#67e8f9" stroke-width="3" stroke-linecap="round"/><line id="ss" y1="8" y2="-36" stroke="#ff5c8a" stroke-width="1.5"/><circle r="3" fill="#ffd166"/></svg><div id="wx"><b id="dg"></b><br><span id="wi">⛅</span> <b id="tp">--°</b><div id="wd">جارٍ جلب الطقس…</div></div>`;
$('a').prepend(h);
const tick=()=>{const d=new Date,s=d.getSeconds(),m=d.getMinutes();$('ss').setAttribute('transform',`rotate(${s*6})`);$('mm').setAttribute('transform',`rotate(${m*6+s/10})`);$('hh').setAttribute('transform',`rotate(${d.getHours()%12*30+m/2})`);$('dg').textContent=d.toLocaleTimeString('ar-IQ',{hour:'2-digit',minute:'2-digit'})};tick();setInterval(tick,1000);

const cv=document.createElement('canvas');cv.id='fxc';document.body.append(cv);const c=cv.getContext('2d');let P=[],run=false,n=0;
function loop(){if(cv.width!=innerWidth||cv.height!=innerHeight){cv.width=innerWidth;cv.height=innerHeight}c.clearRect(0,0,cv.width,cv.height);
P=P.filter(p=>--p.l>0);for(const p of P){p.x+=p.vx;p.y+=p.vy;c.globalAlpha=Math.min(1,p.l/20);c.beginPath();
if(p.t=='f'){p.vy-=.12;c.fillStyle=`hsl(${p.l},100%,55%)`;c.arc(p.x,p.y,p.r*p.l/40,0,7);c.fill()}
else if(p.t=='b'){c.strokeStyle='#e0f2ff';c.lineWidth=4;c.shadowColor='#60a5fa';c.shadowBlur=20;p.pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();c.shadowBlur=0}
else{c.strokeStyle=p.t=='r'?'#93c5fd':'#e2e8f0';c.lineWidth=p.t=='r'?2:1.5;c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*p.r,p.y-p.vy*p.r);c.stroke()}}
c.globalAlpha=1;if(P.length)requestAnimationFrame(loop);else run=false}
const go=()=>{if(!run){run=true;loop()}};
const rnd=(a,b)=>a+Math.random()*(b-a);
function fire(x,y,k){for(let i=0;i<14*k;i++)P.push({t:'f',x,y,vx:rnd(-1.5,1.5)*k,vy:rnd(-3,1),r:rnd(4,9),l:rnd(20,45)});go()}
function bolt(x,y){const pts=[];for(let i=0;i<=10;i++)pts.push([i==10?x:x+rnd(-35,35),y*i/10]);P.push({t:'b',x:0,y:0,vx:0,vy:0,pts,l:18});fire(x,y,2)}
function rain(){for(let i=0;i<90;i++)P.push({t:'r',x:rnd(0,innerWidth),y:rnd(-innerHeight,0),vx:-1,vy:rnd(11,16),r:1.6,l:120});go()}
function wind(){for(let i=0;i<30;i++)P.push({t:'w',x:rnd(-innerWidth,0),y:rnd(0,innerHeight),vx:rnd(9,15),vy:rnd(-.5,.5),r:rnd(4,9),l:110});go()}

let ac;
function snd(type){if(S.mute)return;try{ac??=new AudioContext;ac.resume();const t=ac.currentTime,g=ac.createGain();g.connect(ac.destination);
const dur={click:.06,opt:.16,flip:.28,bolt:.5}[type];g.gain.setValueAtTime(type=='flip'?.35:.15,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
if(type=='click'||type=='opt'){const o=ac.createOscillator();o.frequency.setValueAtTime(type=='click'?900:520,t);if(type=='opt')o.frequency.setValueAtTime(780,t+.07);o.connect(g);o.start(t);o.stop(t+dur)}
else{const b=ac.createBuffer(1,ac.sampleRate*dur,ac.sampleRate),d=b.getChannelData(0);d.forEach((_,i)=>d[i]=Math.random()*2-1);const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=b;f.type=type=='flip'?'bandpass':'lowpass';f.frequency.setValueAtTime(type=='flip'?800:900,t);f.frequency.exponentialRampToValueAtTime(type=='flip'?4000:80,t+dur);s.connect(f);f.connect(g);s.start(t)}}catch{}}
addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!e.isTrusted)return;snd(b.closest('nav,#kinds')?'flip':'click');if(S.calm)return;n=n%4+1;
const x=e.clientX,y=e.clientY;if(n<4){fire(x,y,n)}else{bolt(x,y);snd('bolt');navigator.vibrate?.([30,40,60])}},true);
addEventListener('change',e=>{if(e.target.tagName!='SELECT')return;snd('opt');const s=e.target;s.classList.add('tw');setTimeout(()=>s.classList.remove('tw'),450)},true);

let W;
function show(){if(!W)return;const k=W.weather_code,rainy=(k>=51&&k<=67)||(k>=80&&k<=99);
$('wi').textContent=k>=95?'⛈️':rainy?'🌧️':k>=45&&k<=48?'🌫️':k>=2?'☁️':W.is_day?'☀️':'🌙';$('tp').textContent=Math.round(W.temperature_2m)+'°';$('wd').textContent=`💨 ${Math.round(W.wind_speed_10m)} كم/س · السماوة · آخر تحديث ${W.time.slice(11)}`}
async function weather(){try{W=(await(await fetch('https://api.open-meteo.com/v1/forecast?latitude=31.31&longitude=45.29&current=temperature_2m,weather_code,wind_speed_10m,is_day&timezone=Asia%2FBaghdad')).json()).current;if(!W)throw 0;S.wx=W;save()}catch{W=S.wx;if(!W){$('wd').textContent='الطقس يحتاج إنترنت';return}}show()}
const fresh=()=>W&&Date.now()-new Date(W.time+'+03:00')<36e5*2;
const wet=()=>fresh()&&((W.weather_code>=51&&W.weather_code<=67)||(W.weather_code>=80&&W.weather_code<=99));
weather().then(()=>{if(!S.calm){if(wet())rain();if(fresh()&&W.wind_speed_10m>=30)wind()}});
setInterval(weather,9e5);addEventListener('online',weather);
setInterval(()=>!S.calm&&!document.hidden&&wet()&&rain(),20000);
setInterval(()=>!S.calm&&!document.hidden&&fresh()&&W.wind_speed_10m>=30&&wind(),60000);

const o=document.createElement('div');o.innerHTML=`<label><input type="checkbox" id="mute" style="width:auto"> كتم الأصوات</label><label><input type="checkbox" id="calm" style="width:auto"> إيقاف النار والبرق والمطر والرياح</label><div class="row"><button class="s" id="tr">تجربة المطر</button><button class="s" id="tw2">تجربة الرياح</button></div>`;
$('d').prepend(o);for(const k of['mute','calm']){$(k).checked=!!S[k];$(k).onchange=()=>{S[k]=$(k).checked;save()}}
$('tr').onclick=rain;$('tw2').onclick=wind;
})();

// تدقيق كتاب مطبوع وشرح كتاب وارد
(()=>{
const css=document.createElement('style');css.textContent=`[data-t=g]::before{content:"🔍"}[data-t=h]::before{content:"💡"}.res{white-space:pre-wrap;line-height:1.9}`;document.head.append(css);
const nav=document.querySelector('nav');
function tool(id,icon,title,btn,prompt,split){
const s=document.createElement('section');s.id=id;
s.innerHTML=`<label>${icon} ${title}: صوّر الكتاب</label><input type="file" accept="image/*" capture="environment"><label>أو من الاستوديو</label><input type="file" accept="image/*" multiple><div class="n"></div><button class="go">${btn}</button><button class="s cl">مسح الصور</button><div class="it res" hidden></div>${split?'<div class="it res tips" hidden></div><button class="use" hidden>نقل النص المصحح إلى الكتب (Word)</button>':''}<p>الصور تُرسل إلى خدمة الذكاء الاصطناعي، فلا تصوّر كتاباً سرياً.</p>`;
document.body.append(s);
const q=c=>s.querySelector(c),res=q('.res');let pics=[],ver=0;
const count=()=>q('.n').textContent=pics.length?'عدد الصفحات: '+pics.length:'';
const reset=()=>{ver++;s.querySelectorAll('.res,.use').forEach(e=>e.hidden=true)};
s.querySelectorAll('input').forEach(i=>i.onchange=async()=>{reset();for(const f of i.files)pics.push(await shrink(f));i.value='';count()});
q('.cl').onclick=()=>{pics=[];count();reset()};
q('.go').onclick=async()=>{if(!pics.length)return alert('صوّر الكتاب أولاً');const b=q('.go'),v=ver;b.disabled=true;try{
const out=(await ai(prompt,[...pics])).replace(/[*#]/g,'').trim();if(v!==ver)return;if(!out)throw Error('لم يصل رد');
const[main,...rest]=out.split('=====');res.textContent=main.trim();res.hidden=false;
if(split){const t=q('.tips');t.textContent=rest.join('').trim()||'لا توجد ملاحظات منفصلة';t.hidden=q('.use').hidden=false}}catch(e){alert('تعذر: '+e.message)}finally{b.disabled=false}};
if(split)q('.use').onclick=()=>{if($('out').value.trim()&&!confirm('سيُستبدل النص الموجود في خانة الكتب. متابعة؟'))return;$('out').value=res.textContent;show('a')};
const t=document.createElement('button');t.dataset.t=id;t.textContent=title;t.onclick=()=>show(id);nav.append(t)}
function show(id){document.querySelectorAll('section,nav button').forEach(e=>e.classList.remove('on'));$(id).classList.add('on');nav.querySelector(`[data-t=${id}]`).classList.add('on')}
tool('g','🔍','تدقيق كتاب','تدقيق وتصحيح','هذه صورة كتاب مطبوع. انسخ نصه كاملاً بعد تصحيح الأخطاء الإملائية والنحوية واللغوية فقط، دون تغيير المعنى أو الأسماء أو الأرقام أو التواريخ، وضع [غير واضح] لما لا يُقرأ. لا تطبق اقتراحات المصطلحات على النص. ثم اكتب سطراً فيه ===== فقط، وبعده: أولاً الأخطاء التي صححتها (الخطأ ← الصواب)، ثانياً المصطلحات الإدارية الأفضل المقترحة (العبارة المكتوبة ← المقترحة مع السبب باختصار). إن لم يوجد شيء فقل ذلك.',true);
tool('h','💡','شرح كتاب','ماذا يعني وماذا يريد؟','هذه صورة كتاب وارد إلينا. لا تكتب كتاباً، بل اشرح للمدير بعربية واضحة مبسطة تحت هذه العناوين: معنى الكتاب باختصار. من أرسله وإلى من. ماذا يريد منا بالتحديد. آخر موعد إن وجد. الإجراء المقترح. لا تختلق معلومات، وصرّح بما هو غير واضح.',false);
})();

// القوانين المحلية المرفقة
(()=>{
const LAWS=[["صلاحيات رفع التجاوزات والتغريم", "تنبيه: بحسب قاعدة التشريعات العراقية، عقوبة القرار 154 لسنة 2001: مخالفة الفقرة (1) الحبس من 6 أشهر إلى 3 سنوات، والفقرة (2) الحبس سنة على الأقل أو السجن حتى 10 سنوات، والفقرة (3) الحبس من 3 إلى 6 أشهر. وهذا يختلف عن المدد المذكورة للمتجاوز في الملخص أدناه. راجع النص الرسمي.", "صلاحيات رفع التجاوزات والتغريم لدوائر الدولة في قضاء السماوة\nتخضع صلاحيات إزالة التجاوزات وفرض الغرامات في قضاء السماوة لأحكام القوانين النافذة في العراق، وفي مقدمتها قرار مجلس قيادة الثورة المنحل رقم (154) لسنة 2001 وقانون إدارة البلديات رقم (165) لسنة 1964. وتتوزع الصلاحيات والمسؤوليات بين الجهات الإدارية والدوائر الحكومية والقضاء في القضاء كالآتي:\n1. لجنة رفع التجاوزات المركزية في القضاء (السلطة التنفيذية)\nبموجب البند (خامساً) من القرار (154) لسنة 2001، تُشكّل لجنة في كل قضاء بأمر من المحافظ للقيام بالإزالة المباشرة للتجاوزات التي يتعذر على الدوائر المعنية رفعها منفردة:\n• رئيس اللجنة: قائمقام قضاء السماوة (بصفته رئيس الوحدة الإدارية).\n• أعضاء اللجنة: ممثلون عن كل من: مديرية بلدية السماوة، مديرية الزراعة، مديرية التسجيل العقاري، ممثل عن وزارة المالية (عقارات الدولة)، وممثل عن الدائرة الحكومية صاحبة العقار المتجاوز عليه.\n• صلاحيات اللجنة: الإزالة الفورية للتجاوز على نفقة المتجاوز خلال مدة لا تتجاوز (15) يوماً من ورود الإيعاز، وتقدير قيمة الأضرار وأجر المثل عن مدة التجاوز، وإلزام المتجاوز بتسديد نفقات الإزالة وضعف أجر المثل. (ملاحظة: صلاحية \"حجز المتجاوز\" إدارياً من قبل القائمقام عند عدم التسديد أُلغيت بقرار المحكمة الاتحادية العليا رقم 122 لسنة 2019 لمخالفتها الدستور).\n2. صلاحيات الدوائر الحكومية والوزارات (كلٌ حسب اختصاصه)\nيلزم القرار (154) لسنة 2001 كل وزارة أو دائرة حكومية (مثل الكهرباء، الماء، المجاري، التربية، الصحة، وغيرها) بتشكيل لجان فرعية في المحافظة لمراقبة العقارات والأملاك العائدة لها أو التي تحت إدارتها:\n• منع التجاوز وإزالته: تتولى اللجنة الفرعية للدائرة المعنية منع وقوع التجاوز وإزالته فور وقوعه بالتنسيق مع القوة الماسكة للأرض.\n• تحريك الشكوى الجزائية: تملك الدائرة المالكة للعقار صلاحية تحريك الدعوى الجزائية أمام محكمة التحقيق ضد المتجاوزين استناداً لقانون أصول المحاكمات الجزائية.\n• المسؤولية القانونية للموظفين: يعاقب بالحبس (من 6 أشهر إلى 3 سنوات) مدير الدائرة أو الموظف المختص أو أعضاء اللجان في حال ثبت تقصيرهم أو إهمالهم في منع التجاوز أو إزالته.\n3. صلاحيات مديرية بلدية السماوة\nتمتلك مديرية بلدية السماوة (عبر وحدة التجاوزات) صلاحيات خاصة ومباشرة ضمن حدود التصميم الأساسي للمدينة:\n• الأرصفة والشوارع العامة: استناداً إلى قانون إدارة البلديات رقم (165) لسنة 1964 (المادة 94)، تملك البلدية صلاحية إنذار ورفع التجاوزات الحاصلة على الأرصفة والساحات العامة من قبل المحال التجارية أو الباعة، وفرض الغرامات البلدية المقررة قانوناً.\n• البناء دون إجازة: منع وإزالة التجاوزات بالبناء على أراضي البلدية أو الأراضي غير المفرزة دون الحصول على إجازة بناء أصولية.\n4. صلاحيات دوائر محددة (البيئة، الزراعة، المرور)\n• مديرية المرور: تملك صلاحية فرض الغرامات وحجز المركبات أو البسطات التي تعرقل حركة السير والمرور في الشوارع العامة استناداً لأحكام قانون المرور.\n• مديرية الزراعة وعقارات الدولة: تختص بمراقبة التجاوزات على الأراضي الزراعية والأميرية الصرفة خارج حدود البلدية، وفسخ العقود الزراعية للمتجاوزين على الحصص المائية أو استخدام الأرض لغير الغرض المخصص لها.\n• دوائر البيئة والبيطرة والصحة: تمتلك صلاحية الغلق الإداري وفرض الغرامات البيئية والصحية على الأنشطة المتجاوزة (مثل مواقع تربية المواشي العشوائية داخل الأحياء السكنية، أو رمي النفايات والمخلفات في غير الأماكن المخصصة).\n5. صلاحية التغريم والعقوبات الجزائية (السلطة القضائية)\nوفقاً لأحكام القضاء العراقي وقرارات محكمة التمييز الاتحادية:\n• التحصيل الإداري: تفرض الدوائر المعنية (كالبلدية واللجان الإدارية) نفقات الإزالة وأجر المثل وضعفه كبدلات وتعويضات مالية إدارية.\n• العقوبات الجزائية والغرامات: لا تملك الدوائر الإدارية صلاحية فرض عقوبات سالبة للحرية، بل تختص بها محكمة الجنح المختصة في السماوة، حيث تفرض عقوبة الحبس (تتراوح بين 3 أشهر و3 سنوات، وقد تصل للسجن 10 سنوات في حال استغلال المشيدات الحكومية) مع إلزام المتجاوز برفع التجاوز على نفقته."], ["قوانين وضوابط عمل المختارين", "تنبيه: العمر (30-65) ومدة التكليف (4 سنوات) وشرط الابتدائية بعد التعديل الأول تطابق نصوصاً منشورة. رقم التعديل والمادة 8/رابعاً وباقي التفاصيل لم يُتحقق منها. راجع النص الرسمي.", "قوانين وضوابط عمل المختارين في قضاء السماوة\nمرجع إداري وقانوني وفق التشريعات العراقية النافذة والتعليمات المحلية في محافظة المثنى\nيخضع عمل المختارين في قضاء السماوة (وكافة الأقضية والنواحي في العراق) إلى قانون المختارين الاتحادي رقم (13) لسنة 2011 وتعديله رقم (11) لسنة 2018، بالإضافة إلى التعليمات الإدارية الصادرة عن محافظة المثنى وقائممقامية قضاء السماوة.\n1. جهة الارتباط والتعيين في السماوة\n• التوزيع الجغرافي: يُعيّن مختار لكل محلة سكنية داخل حدود بلدية السماوة، ولكل قرية لا يقل عدد ساكنيها عن 300 نسمة في الأرياف التابعة للقضاء.\n• الإشراف الإداري: يرتبط المختار إدارياً برئيس الوحدة الإدارية (قائممقام قضاء السماوة بالنسبة لمركز القضاء، أو مدير الناحية بالنسبة للنواحي التابعة له)، ويصدر أمر تعيينه بقرار من محافظ المثنى بعد استكمال إجراءات الترشيح والتدقيق الأمني.\n• مدة التكليف: تبلغ مدة تكليف المختار 4 سنوات، ويحق له إعادة ترشيح نفسه مجدداً بعد انتهائها.\n2. الواجبات والصلاحيات القانونية\nيُعد المختار حلقة الوصل الرسمية بين المواطن والدوائر الحكومية، وتتلخص مهامه وفق المادة (6) من القانون بالآتي:\n• الضبط القضائي: ممارسة مهام عضو الضبط القضائي وفق قانون أصول المحاكمات الجزائية، ومرافقة القوات الأمنية عند إجراء التحري أو التفتيش أو تنفيذ أوامر القبض ضمن منطقته (باستثناء قضايا الإرهاب وفق المادة 4/1).\n• تنظيم بيانات السكن: مسك سجلات دقيقة للعوائل الساكنة في المحلة أو القرية، وتزويد المواطنين بتأييدات السكن الرسمية، والإبلاغ عن حالات السكن العشوائي أو الوافدين الجدد المشتبه بهم.\n• الإبلاغ الأمني والخدمي: إخبار الأجهزة المختصة عن أي حالات تهدد الأمن، أو التجاوزات على الأموال العامة، أو ظهور الأمراض الانتقالية والأوبئة والكوارث الطبيعية، فضلاً عن متابعة احتياجات المنطقة الخدمية مع بلدية السماوة والدوائر الأخرى.\n• الأحوال المدنية: الإبلاغ عن حالات الولادات والوفيات غير المسجلة ضمن نطاق مسؤوليته.\n3. المحظورات والضوابط\n• مجانية التأييدات: ينص القانون (المادة 8/رابعاً) على عدم جواز تقاضي المختار أي مبلغ مالي من المواطنين مقابل إصدار تأييدات السكن أو الوثائق الرسمية، ويُعد أخذ أي مقابل مخالفة قانونية تستوجب المساءلة.\n• الحياد السياسي: يُشترط في المختار عدم الانتماء إلى أي حزب أو كيان سياسي طيلة فترة عمله.\n• التفرغ: يشترط القانون ألا يكون المختار موظفاً في دوائر الدولة.\n4. شروط الترشح لمنصب المختار\nوفق القانون النافذ وتعديله لعام 2018، يُشترط في المتقدم:\n• أن يكون عراقي الجنسية ومتزوجاً، وعمره بين 30 و65 سنة.\n• حاصلاً على شهادة الدراسة الابتدائية في الأقل (لمختاري المدن والقرى على حد سواء بعد تعديل 2018).\n• ساكناً في ذات المحلة أو القرية لمدة لا تقل عن 10 سنوات متواصلة.\n• حسن السيرة والسلوك، وغير محكوم بجناية أو جنحة مخلة بالشرف، وغير مشمول بإجراءات المساءلة والعدالة.\nملاحظة حول التحديثات التشريعية: شهد مجلس النواب العراقي خلال عامي 2025 و2026 مناقشات وقراءات لمشروع تعديل جديد لقانون المختارين يهدف إلى زيادة مخصصاتهم المالية، وشمولهم بالحقوق التقاعدية وقانون حماية موظفي الدولة، وتنظيم منحهم تراخيص حمل السلاح الشخصي.\nللمراجعة والاستفسار: بخصوص إجراءات التقديم على منصب مختار شاغر في السماوة، أو تقديم شكوى إدارية بخصوص عمل أحد المختارين، يمكن مراجعة شعبة شؤون المختارين في ديوان محافظة المثنى أو قائممقامية قضاء السماوة."]];
const css=document.createElement('style');css.textContent='[data-t=l]::before{content:"⚖️"}';document.head.append(css);
const raw=ai;ai=(t,im)=>raw(t+'\n\nمرجع قانوني محلي (ملخص غير رسمي). استعمله فقط إذا كان متصلاً بالموضوع، واذكر القانون ورقمه كما ورد، وقدّم التنبيه على الملخص عند التعارض، ولا تختلق مواد. في مهام التصحيح لا تضف استشهاداً إلى النص، بل نبّه في الملاحظات إن خالفه.\n'+LAWS.map(l=>l.join('\n')).join('\n\n'),im);
const nav=document.querySelector('nav'),s=document.createElement('section');s.id='l';
s.innerHTML='<label>⚖️ القوانين: بحث</label><input placeholder="مثلاً: تجاوز، مختار، غرامة"><div></div>';document.body.append(s);
const q=s.querySelector('input'),box=s.querySelector('div');
const draw=()=>{const w=q.value.trim();box.innerHTML=LAWS.map(([t,n,b],i)=>{const lines=b.split('\n').filter(l=>l.includes(w));return lines.length?`<h3 style="color:#ffd166">${x(t)}</h3><div class="it">⚠️ ${x(n)}</div>`+lines.map(l=>`<div class="it">${x(l)}</div>`).join('')+`<button class="s" data-law="${i}">إضافة العنوان القانوني إلى التوجيه</button>`:''}).join('')||'<p>لا توجد نتيجة.</p>'};
q.oninput=draw;draw();
const show=id=>{document.querySelectorAll('section,nav button').forEach(e=>e.classList.remove('on'));$(id).classList.add('on');nav.querySelector(`[data-t=${id}]`).classList.add('on')};
box.onclick=e=>{const b=e.target.closest('[data-law]');if(!b)return;$('note').value=($('note').value+'\nاستند إلى المرجع: '+LAWS[b.dataset.law][0]).trim();show('a')};
const t=document.createElement('button');t.dataset.t='l';t.textContent='القوانين';t.onclick=()=>show('l');nav.append(t);
})();

// القائمة الدائرية على الجانب الأيسر
(()=>{
const css=document.createElement('style');css.textContent=`
body{padding-bottom:30px}
body nav{position:fixed;left:10px;right:auto;top:62%;bottom:auto;width:60px;height:60px;margin-top:-30px;transition:left .3s,top .3s;display:block;background:none;border:0;padding:0;box-shadow:none;z-index:16}
body nav button[data-t]{position:absolute;left:0;top:0;width:64px;height:64px;padding:0;border-radius:50%;justify-content:center;background:#1c2350;border:1px solid #ffffff44;color:#fff;font-size:10px;opacity:0;visibility:hidden;transform:scale(.2) rotate(-180deg);transition:transform .4s cubic-bezier(.3,1.5,.5,1),opacity .25s,visibility .4s}
body nav.open button[data-t]{opacity:1;visibility:visible;transform:translate(var(--x),var(--y))}
body nav button.on[data-t]{background:var(--g);border:2px solid #ffd166}
body nav button[data-t]::before{font-size:22px}body nav button.on[data-t]::before{transform:none}
body nav #fab{touch-action:none;position:absolute;left:0;top:0;width:60px;height:60px;padding:0;margin:0;border-radius:50%;font-size:28px;display:flex;align-items:center;justify-content:center;border:2px solid #ffd166;background:var(--g);background-size:300% 100%;animation:flow 5s linear infinite;box-shadow:0 0 18px #7c3aed;opacity:.9}
#fab span{transition:transform .4s}nav.open #fab{opacity:1}nav.open #fab span{transform:rotate(135deg)}
#shade{position:fixed;inset:0;background:#000a;z-index:15}#shade[hidden]{display:none}`;document.head.append(css);
const nav=document.querySelector('nav'),items=[...nav.querySelectorAll('[data-t]')];
const arc=dir=>items.forEach((b,i)=>{const a=(-90+i*180/(items.length-1))*Math.PI/180;b.style.setProperty('--x',Math.round(dir*165*Math.cos(a))+'px');b.style.setProperty('--y',Math.round(165*Math.sin(a))+'px')});
const fab=document.createElement('button');fab.id='fab';fab.setAttribute('aria-label','القائمة');fab.innerHTML='<span>✚</span>';
const shade=document.createElement('div');shade.id='shade';shade.hidden=true;nav.append(fab);document.body.append(shade);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let pos=S.fab||{right:false,y:.62},drag=null,moved=false;
const place=open=>{const x=pos.right?innerWidth-70:10,y=open?clamp(pos.y*innerHeight,200,innerHeight-200):clamp(pos.y*innerHeight,40,innerHeight-40);nav.style.left=x+'px';nav.style.top=y+'px';arc(pos.right?-1:1)};
const set=o=>{nav.classList.toggle('open',o);place(o);shade.hidden=!o;fab.setAttribute('aria-expanded',o)};
fab.onclick=()=>{if(moved){moved=false;return}set(!nav.classList.contains('open'))};shade.onclick=()=>set(false);
fab.onpointerdown=e=>{moved=false;drag={x:e.clientX,y:e.clientY};fab.setPointerCapture(e.pointerId)};
fab.onpointermove=e=>{if(!drag)return;if(!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10)return;if(!moved){moved=true;set(false);nav.style.transition='none'}nav.style.left=clamp(e.clientX-30,0,innerWidth-60)+'px';nav.style.top=clamp(e.clientY,40,innerHeight-40)+'px'};
fab.onpointerup=fab.onpointercancel=e=>{if(!drag)return;drag=null;if(!moved)return;nav.style.transition='';pos={right:e.clientX>innerWidth/2,y:clamp(e.clientY,40,innerHeight-40)/innerHeight};S.fab=pos;save();place(false);if(e.type=='pointercancel')moved=false};
addEventListener('resize',()=>place(nav.classList.contains('open')));place(false);
items.forEach(b=>b.addEventListener('click',()=>{set(false);scrollTo(0,0)}));
})();
