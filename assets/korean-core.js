/* KoreanCore 1.0.0 — Stage 3.5 共享核心（本地提取，未推 main、未部署）
   来源：Twimi index.html 现有实现原样提取并重新验证（pronounce/GRAMMAR_PATTERNS/
   grammarNotes/normText/editDist/scoreReading/wordVariants/grammarCore/pronVariant）。
   与 UI、歌曲/视频/教材数据、用户存档完全分离：不读任何站点全局变量，
   数据一律由调用方通过参数/适配器传入。Workbench/Jeiki 适配时复制本文件，
   各站只写自己的适配层（hasAudio、卡片字段映射），不改核心。
   注意：romanize 是罗马音辅助标注，不是词典 [발음]；单词标准读音以各站
   krdict 标注数据为准。scoreReading 是跟读文本匹配度，不是发音准确度。 */
(function(global){
"use strict";
var VERSION="1.2.0"; /* 1.2.0 发音统一重建：标准读音转写引擎 pronounceHangul（与 Jeiki 同引擎，krdict [발음] 口径），罗马字按转写音拼 */
/* ---- 韩文文字规范化 / 音节分解（与发音规则、音频播放、罗马音展示分开） ---- */
function normalizeText(t){return String(t==null?"":t).normalize("NFC").replace(/\s+/g," ").trim();}
function decomposeSyllable(ch){
  var code=String(ch||"").charCodeAt(0);
  if(!(code>=0xAC00&&code<=0xD7A3))return null;
  var n=code-0xAC00;
  return {cho:Math.floor(n/588),jung:Math.floor((n%588)/28),jong:n%28};
}
function composeSyllable(cho,jung,jong){
  return String.fromCharCode(0xAC00+(cho*21+jung)*28+(jong||0));
}
function hasBatchim(word){
  var t=normalizeText(word);if(!t)return false;
  var d=decomposeSyllable(t[t.length-1]);return !!(d&&d.jong);
}
/* ---- 标准读音转写（与 Jeiki 站同一引擎，2026-12-19 发音统一重建） ----
   按국립국어원 한국어기초사전(krdict) [발음] 标准（표준 발음법）：
   收音代表音/连音/颚化/送气化/紧音化/鼻音化/流音化/ㄴ添入/ㅎ脱落/의发音全套规则，
   词汇性紧音化/ㄴ添入/사이시옷用例外表（KR_EXC，含本站 krdict 表逐词核对出的
   122 条词汇性读音，如 가능성[가능썽]、결과[결과]、편의점[펴늬점]）。
   单词卡显示 [발음]：有 krdict 标注的用标注，没有的用本引擎转写；
   罗马字按转写音拼；缺预录时手机韩语女声也照转写音读，不照拼写硬读。 */
var KR_REP={1:1,2:1,3:1,9:1,24:1,4:4,5:4,6:4,7:7,19:7,20:7,22:7,23:7,25:7,27:7,8:8,11:8,12:8,13:8,15:8,10:16,16:16,14:17,17:17,18:17,26:17,21:21};
var KR_J2C={1:0,2:1,24:15,4:2,7:3,19:9,20:10,22:12,23:14,25:16,17:7,26:17,16:6,8:5};
var KR_DBL={3:[1,9],5:[4,12],6:[4,-1],9:[8,0],10:[8,6],11:[8,7],12:[8,9],13:[8,16],14:[8,17],15:[8,-1],18:[17,9]};
var KR_TENSE={0:1,3:4,7:8,9:10,12:13};
var KR_ASP={0:15,3:16,7:17,12:14};
var KR_EXC={"값어치":"가버치","촛불":"초뿔","바닷가":"바닷까","뒷문":"뒨문","깻잎":"깬닙","콧물":"콘물","잇몸":"인몸","뱃머리":"밴머리","아랫니":"아랜니","윗니":"윈니","햇빛이":"핻삐치","햇빛을":"핻삐츨","햇빛은":"핻삐츤","햇빛에":"핻삐체","햇빛":"핻삗","샛길":"샏낄","뒷길":"뒫낄","냇가":"냇까","고깃집":"고기찝","순댓국":"순댇꾹","김칫국":"김칟꾹","전셋집":"전섣찝","우윳빛":"우윧삗","길거리":"길꺼리","술집":"술찝","열쇠":"열쐬","줄넘기":"줄럼끼","의견란":"의견난","생산량":"생산냥","결단력":"결딴녁","공권력":"공꿘녁","동원령":"동원녕","상견례":"상견녜","횡단로":"횡단노","이원론":"이원논","입원료":"이붠뇨","인력":"인녁","전력":"전녁","십육":"심뉵","육월":"유궐","겉옷이":"거도시","겉옷을":"거도슬","겉옷은":"거도슨","겉옷에":"거도세","겉옷":"거돋","속옷이":"소고시","속옷을":"소고슬","속옷은":"소고슨","속옷에":"소고세","속옷":"소곧","한라산":"할라산","갈등":"갈뜽","발전":"발쩐","물질":"물찔","설정":"설쩡","결정":"결쩡","일정":"일쩡","열정":"열쩡","실수":"실쑤","필수":"필쑤","일시":"일씨","실시":"실씨","발생":"발쌩","달성":"달썽","절도":"절또","철도":"철또","출석":"출썩","월세":"월쎄","필기":"필끼","결식아동":"결씨까동","결식":"결씩","일석이조":"일써기조","질시":"질씨","실질":"실찔","본질":"본질","절실":"절씰","절개":"절깨","자발적":"자발쩍","동일성":"동일썽","일관성":"일관썽","질서":"질써","절단":"절딴","일단":"일딴","결국":"결꾹","갈색":"갈쌕","갈증":"갈쯩","결석":"결썩","윗사람":"윗싸람","아랫사람":"아랫싸람","손윗사람":"소뉫싸람","손아랫사람":"소나랫싸람","콧등":"코뜽","뱃길":"밴낄","나뭇가지":"나뭇까지","가능성":"가능썽","개인택시":"개인택시","거스름돈":"거스름똔","결과":"결과","결재":"결째","결제":"결쩨","경어법":"경어뻡","경찰서":"경찰써","고속버스":"고속버스","공통점":"공통쩜","관점":"관쩜","구둣방":"구두빵","기권하다":"기꿘하다","넘다":"넘따","뇌졸중":"뇌졸쭝","눈사람":"눈싸람","다양성":"다양썽","다운로드":"다운로드","단점":"단쩜","당뇨병":"당뇨뼝","댓글":"대끌","동영상":"동녕상","로봇":"로봇","마술사":"마술싸","모범택시":"모범택시","몰두하다":"몰뚜하다","문법":"문뻡","문의하다":"무늬하다","문자":"문짜","문제점":"문제쩜","물가":"물까","발신자":"발씬자","백신":"백신","불면증":"불면쯩","비빔밥":"비빔빱","비효율적":"비효율쩍","산불":"산뿔","삼다":"삼따","생활용품":"생활룡품","설득":"설뜩","설득하다":"설뜨카다","성격":"성껵","성인병":"성인뼝","세뱃돈":"세배똔","소유권":"소유꿘","손수건":"손쑤건","솔직하다":"솔찌카다","수신자":"수신자","숨다":"숨따","슈퍼마켓":"슈퍼마켓","신분증":"신분쯩","실재":"실째","심의":"시믜","심장병":"심장뼝","쓸데없이":"쓸떼업씨","액세서리":"액세서리","여권":"여꿘","열심히":"열씸히","우울증":"우울쯩","위험성":"위험썽","유권자":"유꿘자","유연성":"유연썽","이삿짐센터":"이삿짐센터","이점":"이쩜","인권":"인꿘","인기":"인끼","인터넷":"인터넷","일식집":"일씩찝","일자리":"일짜리","자연유산":"자연뉴산","작은아버지":"자근아버지","작은어머니":"자근어머니","장기":"장끼","장염":"장념","장점":"장쩜","재산권":"재산꿘","저가":"저까","저출산":"저출싼","젓가락":"저까락","정신력":"정신녁","정체성":"정체썽","조건":"조껀","종착역":"종창녁","중요성":"중요썽","진정성":"진정썽","집안일":"지반닐","참다":"참따","창의성":"창의썽","채권":"채꿘","체크무늬":"체크무늬","초대장":"초대짱","초상권":"초상꿘","초콜릿":"초콜릿","축의금":"추긔금","출산":"출싼","출생":"출쌩","출세":"출쎄","출장":"출짱","칠전팔기":"칠쩐팔기","태권도":"태꿘도","통기성":"통기썽","팀워크":"팀워크","판소리":"판쏘리","편의점":"펴늬점","평가":"평까","필요성":"피료썽","학생증":"학쌩쯩","합의하다":"하븨하다","헌법":"헌뻡","협의":"혀븨","환승역":"환승녁","획일적":"회길쩍","효율적":"효율쩍","구호활동":"구호활똥","닉네임":"닉네임","물방울무늬":"물빵울무니","오염물질":"오염물찔","온라인광고":"온라인광고","자동감지":"자동감지","전자결제":"전자결쩨","편의시설":"펴늬시설","안고":"안꼬","활동":"활똥","꽃무늬":"꼰무니","줄무늬":"줄무니","소독약":"소동냑","웬일":"웬닐","액션":"액션","증권":"증꿘","사회":"사회"};
var KR_NADD={"색연필":1,"솜이불":1,"한여름":1,"맨입":1,"꽃잎":1,"나뭇잎":2,"담요":1,"식용유":2,"영업용":2,"막일":1,"눈요기":1,"물약":1,"서울역":2,"휘발유":2,"직행열차":2,"맨일":1,"논일":1};
var KR_BOUND=["맛있","멋있","맛없","멋없"];
var KR_STEM_TENSE=["앉","얹","닮","삶","젊","넓","짧","핥","훑","떫"];
var KR_STEM_TENSE_END={"감":"다지자게소고","신":"다지자게소"};
/* 받침+의 不连音的词（선의[선의] 열의[열의] 定义[정의]），其余 받침+의 连音读[니/비]类（문의[무늬] 편의[펴늬]） */
var KR_UI_KEEP=["회의","주의","정의","강의","동의","건의","항의","질의","이의","오의","상의","결의","제의","논의","토의","임의","거의","예의","선임","선의","열의","본의","상임"];
var krPronCache={};
function pronounceHangul(text,word){
  var key=(word?"w:":"s:")+text;
  if(krPronCache.hasOwnProperty(key))return krPronCache[key];
  var r=String(text==null?"":text).replace(/[가-힣]+/g,function(m){return krPronCore(m,word,0);});
  krPronCache[key]=r;return r;
}
function krPronCore(core,word,depth,keepUi){
  if(depth>6)return core;
  var keys=Object.keys(KR_EXC).sort(function(a,b){return b.length-a.length;});
  for(var k=0;k<keys.length;k++){
    var p=keys[k];
    if(core.indexOf(p)===0){
      var rest=core.slice(p.length);
      if(!rest)return KR_EXC[p];
      return krPronCore(KR_EXC[p]+rest,word,depth+1,[0,KR_EXC[p].length]);
    }
    if(core.length>p.length&&core.slice(-p.length)===p){
      var head=core.slice(0,-p.length);
      return krPronCore(head+KR_EXC[p],word,depth+1,[head.length,head.length+KR_EXC[p].length]);
    }
  }
  var syl=[],i,s;
  for(i=0;i<core.length;i++){
    var n=core.charCodeAt(i)-0xAC00;
    syl.push([Math.floor(n/588),Math.floor((n%588)/28),n%28]);
  }
  var len=syl.length,bound={};
  KR_BOUND.forEach(function(b){if(core.indexOf(b)===0&&len>=2)bound[b.length-1]=1;});
  Object.keys(KR_NADD).forEach(function(comp){
    var idx=KR_NADD[comp];
    if(core.indexOf(comp)===0&&idx<len&&syl[idx][0]===11){syl[idx][0]=2;bound[idx]=1;}
  });
  for(i=0;i<len;i++){
    s=syl[i];
    if(s[1]===19){ /* ㅢ */
      if(keepUi&&i>=keepUi[0]&&i<keepUi[1]){/* 例外表里的 늬/긔/븨 保持原样：축의금을[추긔그믈] */}
      else if(s[0]!==11)s[1]=20; /* 辅音+ㅢ读ㅣ：희망[히망] */
      else if(!word&&(len===1||(i===len-1&&!KR_UI_KEEP.some(function(u){return core.slice(-u.length)===u;}))))s[1]=5; /* 助词의读에 */
    }
  }
  for(i=0;i<len-1;i++){
    if(core[i]==="밟"&&syl[i+1][0]!==11)syl[i][2]=17; /* 밟다[밥따] */
    if("맑읽밝".indexOf(core[i])>=0&&syl[i+1][0]===0){syl[i][2]=8;syl[i+1][0]=1;} /* 맑고[말꼬] */
    var stem=core.slice(0,i+1);
    if(KR_STEM_TENSE.some(function(st){return stem.slice(-st.length)===st;})&&[0,3,9,12].indexOf(syl[i+1][0])>=0)syl[i+1][0]=KR_TENSE[syl[i+1][0]];
    Object.keys(KR_STEM_TENSE_END).forEach(function(st){
      if(stem.slice(-st.length)===st&&KR_STEM_TENSE_END[st].indexOf(core[i+1])>=0&&[0,3,9,12].indexOf(syl[i+1][0])>=0)syl[i+1][0]=KR_TENSE[syl[i+1][0]];
    });
  }
  for(i=0;i<len-1;i++){
    var cur=syl[i],nxt=syl[i+1];
    if(!cur[2])continue;
    var jong=cur[2],ncho=nxt[0],rep=KR_REP[jong];
    if(ncho===11){ /* 下一音节元音开头：连音/颚化/ㅎ脱落 */
      if(bound[i]&&(jong===18||jong===20)){cur[2]=rep;nxt[0]=10;continue;} /* 맛있어요[마딛써요] */
      if(bound[i+1]){ /* 맛있다[마딛따]：代表音作下一音节初声 */
        if(KR_J2C[rep]!==undefined){nxt[0]=KR_J2C[rep];cur[2]=0;}else cur[2]=rep;
        continue;
      }
      if(nxt[1]===19){ /* 받침+의：词条里连音读[니/비]（문의[무늬]），KR_UI_KEEP 词不连音（선의[선의]） */
        if(word&&!KR_UI_KEEP.some(function(u){return core.slice(-u.length)===u||core.indexOf(u)===0;})&&KR_J2C[jong]!==undefined){nxt[0]=KR_J2C[jong];cur[2]=0;}
        else cur[2]=rep;
        continue;
      }
      if(jong===21)continue; /* ㅇ收音保留 */
      if(jong===27){cur[2]=0;continue;} /* ㅎ脱落 좋아[조아] */
      if(KR_DBL[jong]){
        var stay=KR_DBL[jong][0],move=KR_DBL[jong][1];
        if(move<0){nxt[0]=(jong===6?2:5);cur[2]=0;} /* 많아[마나] 싫어[시러] */
        else{
          cur[2]=stay;nxt[0]=move;
          if((stay===1||stay===17)&&KR_TENSE[move]!==undefined)nxt[0]=KR_TENSE[move]; /* 값이[갑씨] */
          if(move===16&&nxt[1]===20)nxt[0]=14;
        }
        continue;
      }
      if((jong===7||jong===25)&&nxt[1]===20){nxt[0]=(jong===7?12:14);cur[2]=0;continue;} /* 굳이[구지] 같이[가치] */
      nxt[0]=(KR_J2C[jong]!==undefined?KR_J2C[jong]:11);cur[2]=0;
      continue;
    }
    /* 下一音节辅音开头 */
    if((jong===27||jong===6||jong===15)&&(ncho===0||ncho===3||ncho===12)){ /* 좋고[조코] 많고[만코] */
      nxt[0]=KR_ASP[ncho];cur[2]=(jong===27?0:(jong===6?4:8));continue;
    }
    if((jong===27||jong===6||jong===15)&&ncho===9){ /* 좋소[조쏘] */
      nxt[0]=10;cur[2]=(jong===27?0:(jong===6?4:8));continue;
    }
    if(jong===27&&ncho===2){cur[2]=4;continue;} /* 놓는[논는] */
    if(ncho===18){ /* 下一音节ㅎ开头 */
      if((jong===7||jong===22||jong===23||jong===25)&&nxt[1]===20){nxt[0]=14;cur[2]=0;continue;} /* 닫히다[다치다] 잊히다[이치다] 꽂히다[꼬치다] */
      if((rep===1||rep===7||rep===17)&&!KR_DBL[jong]&&jong!==3&&jong!==5&&jong!==6){
        nxt[0]=KR_ASP[rep===1?0:(rep===7?3:7)];cur[2]=0;continue; /* 축하[추카] 입학[이팍] */
      }
      if(KR_DBL[jong]){
        var st2=KR_DBL[jong][0],mv2=KR_DBL[jong][1];
        if(mv2>=0&&KR_ASP[mv2]!==undefined){
          nxt[0]=(nxt[1]===20&&(mv2===3||mv2===16))?14:KR_ASP[mv2]; /* 앉히다[안치다] 넓히다[널피다] */
          cur[2]=st2;continue;
        }
        if(mv2<0){cur[2]=(jong===6?4:8);continue;}
      }
      cur[2]=rep;continue;
    }
    if((rep===1||rep===7||rep===17)&&(ncho===2||ncho===6)){ /* 鼻音化 학년[항년] 십만[심만] */
      cur[2]=(rep===1?21:(rep===7?4:16));continue;
    }
    if((rep===1||rep===7||rep===17)&&ncho===5){ /* 학력[항녁] 협력[혐녁] */
      cur[2]=(rep===1?21:(rep===7?4:16));nxt[0]=2;continue;
    }
    if((rep===16||rep===21)&&ncho===5){nxt[0]=2;cur[2]=rep;continue;} /* 음료[음뇨] 대통령[대통녕] */
    if(rep===4&&ncho===5){cur[2]=8;continue;} /* 流音化 신라[실라] */
    if(rep===8&&ncho===2){nxt[0]=5;cur[2]=8;continue;} /* 설날[설랄] */
    if((rep===1||rep===7||rep===17)&&KR_TENSE[ncho]!==undefined){ /* 紧音化 학교[학꾜] */
      nxt[0]=KR_TENSE[ncho];cur[2]=rep;continue;
    }
    cur[2]=rep;
  }
  if(len&&syl[len-1][2])syl[len-1][2]=KR_REP[syl[len-1][2]];
  return syl.map(function(sy){return String.fromCharCode(0xAC00+sy[0]*588+sy[1]*28+sy[2]);}).join("");
}
function romanize(line,word){
  /* 罗马字按标准读音转写拼（与 Jeiki 站同口径）：같이 ga-chi、학교 hak-kkyo、예의 ye-ui。
     单词（无空格）按词条读音，整句按句中读音（助词의读에）。 */
  var CHO=["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"];
  var JUNG=["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"];
  var JONG=["","k","","","n","","","t","l","","","","","","","","m","p","","","","ng","","","","","","",""];
  var isWord=(word!==undefined)?word:!/[\s]/.test(String(line||"").trim());
  var phon=pronounceHangul(line,isWord);
  var out="",prevHangul=false,prevJong=0;
  String(phon).split("").forEach(function(ch){
    var code=ch.charCodeAt(0);
    if(code>=0xAC00&&code<=0xD7A3){
      var n=code-0xAC00,cho=Math.floor(n/588);
      if(prevHangul)out+="-";
      /* 流音化后 ㄹ+ㄹ 读 [ll]：신라[실라] sil-la、설날[설랄] seol-lal，不拼 sil-ra */
      out+=(cho===5&&prevJong===8?"l":CHO[cho])+JUNG[Math.floor((n%588)/28)]+JONG[n%28];
      prevHangul=true;prevJong=n%28;
    }else{out+=ch;prevHangul=false;prevJong=0;}
  });
  return out.replace(/\s+-\s+/g," ").replace(/- /g," ").replace(/ -/g," ");
}
var GRAMMAR_PATTERNS=[
 [/이기엔|이기에는/,"-이기엔：说是…却（比预想更…），如 친구이기엔「说是朋友却…」"],
 [/[^ \s아어해]보다(?=[\s.,!?…]|도|는|를|가|의|$)/,"-보다：比…（比较），前面是比较的对象；영화를 보다 的 보다 是动词「看」，不算比较"],
 [/고\s?싶(?:어|다|어요|습니다|은|을|지|네|겠)/,"-고 싶어：想做…（第一人称愿望）"],
 [/지\s?마(?:세요)?(?=[\s.,!?…]|$)/,"-지 마：不要做…（반말 금지）"],
 [/좋겠(?:어|다|어요)/,"-았/었으면 좋겠어：希望…就好了"],
 [/처럼/,"-처럼：像…一样"],
 [/까지/,"-까지：直到…为止"],
 [/지 않고/,"-지 않고：不…而…"],
 [/아줘|어줘|해줘/,"-아/어 줘：请帮我做…"],
 [/[가-힣]\s?텐데/,"-(으)ㄹ 텐데：本来会/应该会…（带惋惜或推测）"],
 [/잖아|잖아요/,"-잖아：不是…嘛（提醒对方已知的事）"],
 [/(?:는|은|인|을)\s?거(?:야|예요|죠)|\s거(?:야|예요)(?=[\s.,!?…]|$)/,"-(으)ㄴ/는 거야：就是…（强调说明）"],
 [/(?:것|거)\s?같|같(?:아|다|아요|습니다)(?=[\s.,!?…]|$)/,"-같아/것 같아：像…/好像…，结合整句判断"],
 [/(?:았|었|했|이)?던(?=\s|데|가요|걸)/,"-던：曾经…的（回想过去状态）；던져줘 的 던 是「扔」，不算"],
 [/아도|어도|해도/,"-아/어도：即使…也…"],
 [/지만/,"-지만：虽然…但是…"],
 [/면서|면서도/,"-(으)면서：一边…一边…"],
 [/향해/,"-을/를 향해：朝着…"],
 [/대신/,"-대신：代替…"],
 [/말곤|말고는/,"-말곤：除了…之外"],
 [/뿐인|뿐이/,"-뿐인：唯一的…"],
 [/는 게|는 것/,"-는 게/것：…这件事（动词名词化）"],
 [/는 이유/,"-는 이유：…的理由"],
 [/기엔/,"-기엔：要说是…的话"],
 [/(?:으러|놀러|보러|오러|하러|사러)(?=\s)/,"-(으)러：去做…（目的）；불러 的 러 是词干变化，不算"],
 [/려고/,"-(으)려고：打算/为了…"],
 [/니까|으니까/,"-(으)니까：因为…所以…"],
 [/는데|은데/,"-는데/은데：…呢（背景/转折铺垫）"],
 [/겠어|겠다/,"-겠-：推测/意志，如 좋겠어"],
 [/았어|었어|했어/,"-았/었어：过去式（반말）"],
 [/[가-힣](?:아|어|해|와|봐|줘)(?:요)?\s*[.!?…]*$/,"-아/어：반말现在式结尾，歌词里最常见"]
];
function grammarNotes(line){
  var notes=[];
  GRAMMAR_PATTERNS.forEach(function(p){
    if(!p[0].test(line)||notes.indexOf(p[1])>=0)return;
    /* 已有更具体的 이기엔/좋겠어 时，不再重复报 기엔/겠- */
    if(p[1].indexOf("-기엔")===0&&notes.some(function(n){return n.indexOf("-이기엔")===0;}))return;
    if(p[1].indexOf("-겠-")===0&&notes.some(function(n){return n.indexOf("좋겠어")>=0;}))return;
    notes.push(p[1]);
  });
  return notes.slice(0,4);
}
function lineTokens(line){
  return String(line).split(/\s+/).filter(Boolean);
}
function normText(t){return String(t||"").toLowerCase().replace(/[^가-힣a-z0-9]/g,"");}
function editDist(a,b){
  var m=a.length,n=b.length,dp=[];
  for(var i=0;i<=m;i++){dp.push([i]);for(var j=1;j<=n;j++)dp[i].push(i===0?j:0);}
  for(var i2=1;i2<=m;i2++)for(var j2=1;j2<=n;j2++){
    dp[i2][j2]=Math.min(dp[i2-1][j2]+1,dp[i2][j2-1]+1,dp[i2-1][j2-1]+(a[i2-1]===b[j2-1]?0:1));
  }
  return dp[m][n];
}
function scoreReading(target,heard){
  /* 跟读文本匹配度：只比语音识别文字与原句像不像，不测收音/音变/语调的发音准确度。
     词级按多重集精确匹配（重复词逐个消耗、子串包含不算命中），多读/漏读都扣分。 */
  var a=normText(target),b=normText(heard);
  if(!a||!b)return 0;
  if(a===b)return 100;
  var charSim=1-editDist(a,b)/Math.max(a.length,b.length);
  var tt=lineTokens(target).map(normText).filter(Boolean);
  var ht=lineTokens(heard).map(normText).filter(Boolean);
  var pool={},hit=0;
  ht.forEach(function(t){pool[t]=(pool[t]||0)+1;});
  tt.forEach(function(t){if(pool[t]>0){pool[t]--;hit++;}});
  var prec=ht.length?hit/ht.length:0,rec=tt.length?hit/tt.length:0;
  var tokenSim=(prec+rec)>0?2*prec*rec/(prec+rec):0;
  return Math.max(0,Math.min(100,Math.round(100*(0.6*charSim+0.4*tokenSim))));
}
function wordVariants(prompt){
  /* 词形变体（与 Chang 版同步）：하다→词干/해/했、되다→돼、不规则(듣다→들어,춥다→추워,모르다→몰라…)、
     多词短语取末词、斜杠多义都查。台词里出现任一变体+助词/词尾才算含这个词。 */
  var IRR={"듣다":"들어","걷다":"걸어","묻다":"물어","싣다":"실어","돕다":"도와","곱다":"고와","춥다":"추워","덥다":"더워","어렵다":"어려워","쉽다":"쉬워","가깝다":"가까워","무겁다":"무거워","즐겁다":"즐거워","맵다":"매워","싱겁다":"싱거워","눕다":"누워","굽다":"구워","짓다":"지어","낫다":"나아","붓다":"부어","모르다":"몰라","부르다":"불러","자르다":"잘라","빠르다":"빨라","다르다":"달라","오르다":"올라","고르다":"골라","누르다":"눌러","흐르다":"흘러","마시다":"마셔","가르치다":"가르쳐","기다리다":"기다려","버리다":"버려","쓰다":"써","크다":"커","아프다":"아파","바쁘다":"바빠","슬프다":"슬퍼","예쁘다":"예뻐","기쁘다":"기뻐","나쁘다":"나빠","잠그다":"잠가","담그다":"담가","따르다":"따라","알다":"알아","살다":"살아","놀다":"놀아","만들다":"만들어","열다":"열어","닫다":"닫아","먹다":"먹어","읽다":"읽어","앉다":"앉아","웃다":"웃어","울다":"울어","자다":"자","가다":"가","오다":"와","보다":"봐","주다":"줘","사다":"사","타다":"타","서다":"서","두다":"둬","되다":"돼","하다":"해"};
  var out=[];
  String(prompt||"").split("/").forEach(function(part){
    var base=part.trim();if(!base)return;
    out.push(base);
    var words=base.split(/\s+/);
    if(words.length>1){out.push(words[words.length-1]);out.push(base.replace(/다$/,""));}
    if(/하다$/.test(base)&&base.length>=3){out.push(base.slice(0,-2));out.push(base.slice(0,-2)+"해");out.push(base.slice(0,-2)+"했");}
    if(/되다$/.test(base)&&base.length>=3){out.push(base.slice(0,-2));out.push(base.slice(0,-2)+"돼");}
    if(/다$/.test(base)&&base.length>=2)out.push(base.slice(0,-1));
    if(IRR[base])out.push(IRR[base]);
    if(words.length>1&&IRR[words[words.length-1]])out.push(IRR[words[words.length-1]]);
    /* 通用不规则变体，让台词里的活用形也能对上这个词 */
    var HIRR={"그렇다":"그래","이렇다":"이래","저렇다":"저래","어떻다":"어때","빨갛다":"빨개","노랗다":"노래","파랗다":"파래","하얗다":"하얘","까맣다":"까매","푸다":"퍼"};
    if(HIRR[base])out.push(HIRR[base]);
    if(/다$/.test(base)&&base.length>=3){
      var stem=base.slice(0,-1),last=stem.charCodeAt(stem.length-1)-0xAC00;
      if(last>=0&&last<11172){
        var ini=Math.floor(last/588),med=Math.floor((last%588)/28),fin=last%28;
        var prevMed=stem.length>=2?Math.floor(((stem.charCodeAt(stem.length-2)-0xAC00)%588)/28):-1;
        var bright=(prevMed===0||prevMed===8); /* ㅏ/ㅗ 阳性元音接 아/라 */
        if(fin===17)out.push(stem.slice(0,-1)+String.fromCharCode(0xAC00+(ini*21+med)*28)+"워"); /* ㅂ不规则：아름답다→아름다워 */
        if(med===18&&fin===0)out.push(stem.slice(0,-1)+String.fromCharCode(0xAC00+(ini*21+(bright?0:4))*28)); /* ㅡ脱落：아프다→아파 */
        if(stem.slice(-1)==="르"&&stem.length>=2){
          var pc=stem.charCodeAt(stem.length-2)-0xAC00;
          if(pc>=0&&pc<11172&&pc%28===0)out.push(stem.slice(0,-2)+String.fromCharCode(0xAC00+pc+8)+(bright?"라":"러")); /* 르不规则：모르다→몰라 */
        }
      }
    }
  });
  /* 活用形变体扩充：관형형(는/은/ㄴ/ㄹ)、过去式词干(었/았)、하다→한、되다→된、敬称님 */
  String(prompt||"").split("/").forEach(function(part){
    var base=part.trim().replace(/\([^)]*\)/g,"").trim();if(!base)return;
    var words=base.split(/\s+/),last=words[words.length-1];
    [base,last].forEach(function(b){
      if(/다$/.test(b)&&b.length>=2){
        var stem=b.slice(0,-1);
        out.push(stem+"는");out.push(stem+"은");out.push(stem+"을");
        var code=stem.charCodeAt(stem.length-1)-0xAC00;
        if(code>=0&&code<11172&&code%28===0){
          out.push(stem.slice(0,-1)+String.fromCharCode(0xAC00+code+4));
          out.push(stem.slice(0,-1)+String.fromCharCode(0xAC00+code+8));
        }
        out.push(stem+"었");out.push(stem+"았");
        if(/하다$/.test(b))out.push(b.slice(0,-2)+"한");
        if(/되다$/.test(b))out.push(b.slice(0,-2)+"된");
      }
      out.push(b+"님");
    });
  });
  return out.map(function(v){return v.trim();}).filter(function(v,i){
    return v.length>=1&&/[가-힣]$/.test(v)&&out.indexOf(v)===i;});
}
function grammarCore(form){
  var f=String(form||"").trim();
  f=f.replace(/^-\([^)]*\)/,"").replace(/^-/,"").replace("(서)","").replace("(으)","");
  var parts=f.split("/").map(function(x){return x.trim();}).filter(function(x){return x;});
  if(!parts.length)return "";
  parts.sort(function(a,b){return b.length-a.length;});
  return parts[0];
}
function pronVariant(text,hasAudio){
  /* 逐词点读（与 Chang 版同步）：整词形没预录时，先找词干/原形的标准女声预录，不直接掉到手机机器人音。
     例：수업에서→수업、배웠어요→배우다、학교에→학교。找不到才走女声TTS兜底。 */
  if(!text||typeof text!=="string")return null;
  var t=text.replace(/[^\uAC00-\uD7A3]/g,"");
  if(!t||t!==text.trim())return null;
  function has(v){return v&&v!==t&&typeof hasAudio==="function"&&!!hasAudio(v);}
  var sufs=["에서는","에서도","에게서","으로부터","으로는","에게","에서","으로","부터","까지","처럼","보다","하고","이랑","예요","이에요","입니다","했어요","았어요","었어요","해요","합니다","세요","니까","면서","지만","거나","도록","잖아요","거든요","는데요","어요","아요","워요","했어","았어","었어","랑","와","과","의","에","도","만","은","는","이","가","을","를","로","요","해","고","지","면","서","게","기","다"];
  for(var i=0;i<sufs.length;i++){var suf=sufs[i];
    if(t.length>suf.length&&t.slice(-suf.length)===suf){
      var base=t.slice(0,-suf.length);
      if(has(base))return base;
      if(has(base+"하다"))return base+"하다";
      if(has(base+"다"))return base+"다";
    }}
  return null;
}
/* ---- 数据适配与校验（各站数据结构不同，经适配器转成统一记录再校验） ---- */
function adaptCard(c){
  c=c||{};
  return {id:c.id,prompt:c.prompt||c.word||c.korean||"",meaning:c.meaning||c.zh||c.translation||"",
    stage:c.stage||"",source:c.source||c.lesson||"",audioText:c.audioText||c.prompt||c.word||""};
}
function validateVocab(cards){
  var seen={},dup=[],empty=0,badPron=[];
  (cards||[]).map(adaptCard).forEach(function(c){
    if(!c.prompt||!c.meaning)empty++;
    var k=c.prompt+"|"+c.meaning+"|"+c.source;
    if(seen[k])dup.push(c.prompt);seen[k]=1;
  });
  return {total:(cards||[]).length,empty:empty,exactDup:dup};
}
function validateAudioMapping(sentences,hasAudio){
  var missing=[];
  (sentences||[]).forEach(function(x){
    var line=typeof x==="string"?x:(x&&x.line)||"";
    if(line&&!(typeof hasAudio==="function"&&hasAudio(line)))missing.push(line);
  });
  return {total:(sentences||[]).length,missing:missing,ok:missing.length===0};
}
var VIDEO_STATUS=["已验证","待人工复核","不匹配","缺失"];
function validateVideoRecords(records){
  var byStatus={},bvBad=0,emptyLine=0;
  (records||[]).forEach(function(r){
    var st=r&&r.status?String(r.status):"缺失";
    var key=VIDEO_STATUS.filter(function(v){return st.indexOf(v)===0;})[0]||st;
    byStatus[key]=(byStatus[key]||0)+1;
    if(r&&r.bvid&&!/^BV[0-9A-Za-z]{10}$/.test(r.bvid))bvBad++;
    if(r&&r.bvid&&!r.line)emptyLine++;
  });
  return {total:(records||[]).length,byStatus:byStatus,bvBad:bvBad,emptyLine:emptyLine};
}
function duplicateReport(cards){
  var byPrompt={};
  (cards||[]).map(adaptCard).forEach(function(c){
    if(!c.prompt)return;(byPrompt[c.prompt]=byPrompt[c.prompt]||[]).push(c);
  });
  var groups=Object.keys(byPrompt).filter(function(k){return byPrompt[k].length>1;});
  var exact=0,senseDiff=0,crossLesson=0;
  groups.forEach(function(k){
    var g=byPrompt[k],meanings={},sources={};
    g.forEach(function(c){meanings[c.meaning]=1;sources[c.source]=1;});
    if(Object.keys(meanings).length===1&&Object.keys(sources).length===1)exact++;
    else if(Object.keys(meanings).length>1)senseDiff++;
    else crossLesson++;
  });
  return {dupPrompts:groups.length,sameLessonExact:exact,senseDiff:senseDiff,crossLesson:crossLesson};
}
/* ---- 独立自测：音变/语法误判/跟读虚高/校验工具，返回值供各站自检展示 ---- */
function selfTest(){
  var cases=[
    ["romanize 학교 紧音化",romanize("학교")==="hak-kkyo"],
    ["romanize 같이 腭化",romanize("같이")==="ga-chi"],
    ["romanize 좋아 ㅎ脱落",romanize("좋아")==="jo-a"],
    ["romanize 학년 鼻音化",romanize("학년")==="hang-nyeon"],
    ["romanize 신라 流音化",romanize("신라")==="sil-la"],
    ["romanize 읽어 双收音连音",romanize("읽어")==="il-geo"],
    ["romanize 희망 ㅢ",romanize("희망")==="hi-mang"],
    ["romanize 축하 送气化",romanize("축하")==="chu-ka"],
    ["romanize 설날 ㄹ",romanize("설날")==="seol-lal"],
    ["romanize 밖으로 ㄲ连音",romanize("밖으로")==="ba-kkeu-ro"],
    ["romanize 없어 ㅄ紧音",romanize("없어")==="eop-sseo"],
    ["romanize 넋이 ㄱㅅ紧音",romanize("넋이")==="neok-ssi"],
    ["romanize 많다 ㄶ送气",romanize("많다")==="man-ta"],
    ["romanize 싫어 ㅀ脱落",romanize("싫어")==="si-reo"],
    ["romanize 젊다 ㄻ紧音",romanize("젊다")==="jeom-tta"],
    ["romanize 색연필 ㄴ添加",romanize("색연필")==="saeng-nyeon-pil"],
    ["romanize 꽃잎 ㄴ添加鼻音",romanize("꽃잎")==="kkon-nip"],
    ["romanize 굳히다 腭化送气",romanize("굳히다")==="gu-chi-da"],
    ["pron 学校紧音",pronounceHangul("학교",true)==="학꾜"],
    ["pron 같이腭化",pronounceHangul("같이",true)==="가치"],
    ["pron 맛있다边界",pronounceHangul("맛있다",true)==="마딛따"],
    ["pron 가능성词汇紧音",pronounceHangul("가능성",true)==="가능썽"],
    ["pron 결과不紧音",pronounceHangul("결과",true)==="결과"],
    ["pron 편의점의连音",pronounceHangul("편의점",true)==="펴늬점"],
    ["pron 선의不连音",pronounceHangul("선의",true)==="선의"],
    ["pron 句中의读에",pronounceHangul("나의 책",false)==="나에 책"],
    ["pron 색연필ㄴ添加",pronounceHangul("색연필",true)==="생년필"],
    ["romanize 예의",romanize("예의")==="ye-ui"],
    ["romanize 맛있다",romanize("맛있다")==="ma-dit-tta"],
    ["grammar 보다动词不误判",!grammarNotes("영화를 보다").some(function(n){return n.indexOf("-보다")===0;})],
    ["grammar 보다比较命中",grammarNotes("사과보다 배가 커요").some(function(n){return n.indexOf("-보다")===0;})],
    ["grammar 던져줘不误判",!grammarNotes("공을 던져줘").some(function(n){return n.indexOf("-던")===0;})],
    ["score 完全一致100",scoreReading("학교에 가요","학교에 가요")===100],
    ["score 空识别0",scoreReading("학교에 가요","")===0],
    ["score 重复词不虚高",scoreReading("가요 가요","가요")<100],
    ["score 子串不算命中",scoreReading("학교","학")<60],
    ["pronVariant 助词剥离",pronVariant("학교에",function(v){return v==="학교";})==="학교"],
    ["wordVariants 하다",wordVariants("공부하다").indexOf("공부해")>=0],
    ["validateAudio 缺失检出",validateAudioMapping(["가","나"],function(x){return x==="가";}).missing.length===1],
    ["validateVideo BV检出",validateVideoRecords([{bvid:"bad",line:"x",status:"待人工复核"}]).bvBad===1],
    ["duplicate 同课完全重复",duplicateReport([{prompt:"사과",meaning:"苹果",source:"1-1"},{prompt:"사과",meaning:"苹果",source:"1-1"}]).sameLessonExact===1]
  ];
  var failed=cases.filter(function(c){return !c[1];}).map(function(c){return c[0];});
  return {total:cases.length,passed:cases.length-failed.length,failed:failed};
}
var api={version:VERSION,normalizeText:normalizeText,decomposeSyllable:decomposeSyllable,
  composeSyllable:composeSyllable,hasBatchim:hasBatchim,romanize:romanize,pronounceHangul:pronounceHangul,
  GRAMMAR_PATTERNS:GRAMMAR_PATTERNS,grammarNotes:grammarNotes,grammarCore:grammarCore,
  lineTokens:lineTokens,normText:normText,editDist:editDist,scoreReading:scoreReading,
  wordVariants:wordVariants,pronVariant:pronVariant,adaptCard:adaptCard,
  validateVocab:validateVocab,validateAudioMapping:validateAudioMapping,
  validateVideoRecords:validateVideoRecords,duplicateReport:duplicateReport,selfTest:selfTest};
global.KoreanCore=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
