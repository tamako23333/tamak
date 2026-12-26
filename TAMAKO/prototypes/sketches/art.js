const ink='#23215B', gold='#ffce32', coral='#ff8068', sky='#88ccff', mint='#8fdcaa', paper='#fffdf5', lilac='#b9afff'
const P=(d,f='none',s=ink,w=3,a='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+a+'/>'
const E=(x,y,rx,ry,f,s=ink,w=3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const C=(x,y,r,f,s=ink,w=3)=>E(x,y,r,r,f,s,w)
const G=(t,body,cl='')=>'<g class="'+cl+'" transform="'+t+'">'+body+'</g>'
const R=(x,y,w,h,r,f,s=ink,l=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" stroke="'+s+'" fill="'+f+'" stroke-width="'+l+'"/>'
const S=(b,w=360,h=190,attr='')=>'<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '+attr+'>'+b+'</svg>'
const dot=(x,y,r=3,f=ink)=>C(x,y,r,f,'none')
const star=(x,y,s=1,f=gold,a=0)=>G('translate('+x+' '+y+') rotate('+a+') scale('+s+')',P('M0 -17Q2 -2 14 0Q2 2 0 17Q-2 2 -14 0Q-2 -2 0 -17Z',f,ink,2.5))
const plus=(x,y,s=1,f=ink,a=0)=>G('translate('+x+' '+y+') rotate('+a+') scale('+s+')',P('M-6 0H6M0 -6V6','none',f,3.2))
const face=(x,y,s=1,a=0,wink=false)=>G('translate('+x+' '+y+') rotate('+a+') scale('+s+')',E(-18,0,4,6,ink,'none')+(wink?P('M14 2L21 -1L15 -5','none',ink,3.8):E(18,0,4,6,ink,'none'))+P('M-6 7Q0 16 7 7','none',ink,3))
const egg=(f=gold)=>P('M-43 -6C-34 -52 -2 -72 23 -48C53 -19 53 38 9 48Q-12 54 -31 39L-51 41L-40 24Q-47 10 -43 -6Z',f,ink,4)
const petal=(x,y,s,f=paper)=>G('translate('+x+' '+y+') scale('+s+')',P('M0 -6C4 -17 15 -11 9 -2C21 0 14 13 5 8C5 19 -10 17 -7 6C-17 11 -21 -5 -9 -5C-14 -14 -2 -19 0 -6Z',f,ink,2.6)+C(0,0,4,gold,ink,2))
const leftScene=()=>S(
P('M-16 196C29 232 80 210 63 183C51 163 17 190 49 221Q100 261 163 198','none',ink,2.8,'stroke-dasharray="6 9"')+
star(74,81,1.07,gold,-9)+star(314,180,.65,coral,10)+plus(285,62,.84,ink,11)+dot(49,119,4,coral)+dot(304,166,3)+
G('translate(0 0)',
P('M92 182L318 107L144 205Z',paper,ink,4)+
P('M144 205L147 241L318 107Z','#87a8fc',ink,4)+
P('M147 241L206 212L191 188Z','#516bc7',ink,3)+
P('M162 124Q105 137 81 115Q90 133 75 138Q112 162 155 142Z',coral,ink,3.8)+
P('M142 134Q122 143 103 138','none',ink,2.6)+
G('translate(176 115) rotate(-16)',egg()+face(9,-6,1,0)+P('M-23 -13Q-30 -14 -34 -8','none',paper,4)+P('M25 -57L32 -68M36 -50L46 -60','none',ink,5.8))+
P('M119 130Q121 123 129 127Q155 146 202 133Q211 131 212 140T198 152Q154 167 124 147Q115 141 119 130Z',coral,ink,3.8)+
P('M146 204L318 107L222 224Z',paper,ink,4)+
P('M154 171Q136 167 137 156Q142 145 156 152T164 165Q161 172 154 171Z',gold,ink,3.6)+
P('M238 174L220 192L238 198L260 167Z',gold,ink,2.6)+
P('M84 165L107 158M63 158L77 154','none',ink,3.3),'floaty'),354,275)
const rightScene=()=>S(
P('M56 226Q145 222 310 227Q194 241 56 226Z','#f0dcab','none')+
P('M78 224H268M45 224H60M284 224H299','none',ink,3.7)+
star(265,88,1.1,gold,12)+star(57,121,.65,coral,-12)+plus(153,59,.84,ink,-10)+dot(289,125,4,'#72b49d')+
G('translate(200 156) rotate(14) scale(1.27)',egg()+P('M-13 -59L-19 -70M-2 -62L-5 -75','none',ink,4.6)+P('M28 -9L40 -16','none',ink,3)+C(-29,-8,14,paper)+C(7,-8,16,paper)+P('M-15 -10Q-11 -15 -8 -10')+dot(-33,-6,4)+dot(2,-6,4)+P('M-17 12Q-12 19 -5 12','none',ink,2.5)+P('M20 -34Q26 -30 27 -26','none',paper,3.5))+
P('M152 172Q128 151 123 164Q119 175 147 188',gold,ink,3.8)+
P('M85 140L85 163L50 207Q41 222 60 224H139Q155 223 146 207L111 163V140Z',paper,ink,3.7)+
P('M73 181Q85 173 97 181Q107 189 125 182L146 207Q155 223 139 224H60Q41 222 50 207Z','#79debf',ink,3.6)+
R(77,130,42,12,6,paper,ink,3.7)+dot(100,203,5,paper)+dot(80,192,3,paper)+P('M133 204H123M126 195H119','none',ink,2.6)+
G('translate(0 0)',C(96,108,9,'#89e8ca',ink,3)+C(114,78,16,'#89e8ca',ink,3)+C(77,63,7,'#89e8ca',ink,2.6)+dot(109,73,4,paper),'bubbles')+
P('M227 170Q247 175 221 195L194 206Q181 209 182 196Q182 191 192 188L209 180',gold,ink,3.5)+P('M193 193L183 192','none',ink,2.5)+
P('M233 222L245 172L272 173L283 222Z',paper,ink,3.6)+
P('M248 173L237 143L244 138L262 169M254 171L268 130L279 136L263 175',lilac,ink,3.6)+
R(232,171,54,53,6,'#99bbff',ink,3.6)+star(259,198,.76,paper),354,275)
const artIcon=(name,size=22)=>{
let paths={
idea:P('M8 16Q8 13 6 11C2 5 8 1 12 1C19 1 23 8 17 13Q16 14 16 16Z','none','currentColor',2)+P('M9 19H15M11 22H13M12 16V10M10 9L12 11L14 9','none','currentColor',2),
dice:G('rotate(14 12 12)',R(3,3,18,18,4,'none','currentColor',2.2)+[[8,8],[12,12],[16,16],[8,16],[16,8]].map(([x,y])=>dot(x,y,1.46,'currentColor')).join('')),
pocket:P('M3 5Q3 4 5 4H19Q21 4 21 6V13C21 21 12 22 12 22C12 22 3 21 3 13Z','none','currentColor',2.1)+P('M7 10L12 14L17 10','none','currentColor',2.1),
arrow:P('M4 12H20M13 5L20 12L13 19','none','currentColor',2.2),
close:P('M5 5L19 19M19 5L5 19','none','currentColor',2.5),
plus:P('M4 12H20M12 4V20','none','currentColor',2.2),
save:P('M12 2V15M7 10L12 15L17 10M3 15V19Q3 21 5 21H19Q21 21 21 19V15','none','currentColor',2.2),
heart:P('M12 21S2 15 2 8.5C2 2.6 9 1 12 6C15 1 22 2.6 22 8.5Q22 15 12 21Z','none','currentColor',2.1),
help:C(12,12,9.5,'none','currentColor',2)+P('M9 9Q9 6 12 6C16 6 16 10 13 11.5Q12 12 12 14','none','currentColor',2)+dot(12,17.3,1.15,'currentColor'),
undo:P('M9 5L3 10L9 15M3 10H15C23 10 23 20 15 20H10','none','currentColor',2.3),
chat:P('M5 17C-1 10 5 3 12 3C23 3 26 17 14 20Q11 21 8 19L3 21Z','none','currentColor',2)+dot(9,12,1.3,'currentColor')+dot(15,12,1.3,'currentColor')
};return S(paths[name],24,24,'width="'+size+'" height="'+size+'"')}
const cat=(color=gold,style=0)=>P("M-52 -8L-51 -52Q-51 -59 -44 -55L-18 -36Q0 -40 17 -36L41 -55Q50 -60 51 -51L52 -8C72 57 -72 57 -52 -8Z",color,ink,4)+
P("M-36 -16L-41 -31L-27 -22M36 -16L41 -31L27 -22",coral,'none')+
P('M-12 -34L-10 -25M0 -36V-25M12 -34L10 -25','none',ink,4)+
(style===1?P('M-27 1Q-20 -8 -13 1M13 1Q20 -8 27 1','none',ink,4):E(-20,-2,4.5,6,ink,'none')+E(20,-2,4.5,6,ink,'none'))+
P('M-9 9Q-6 16 0 9Q5 16 10 9')+P('M-3 4H3L0 7Z',ink,ink,2)+
P('M-40 5L-61 3M-39 12L-59 17M40 5L61 3M39 12L59 17','none',ink,3.3)
const paw=(x,y,a,s)=>G('translate('+x+' '+y+') rotate('+a+') scale('+s+')',P('M-18 8C-24 25 -5 17 0 17S25 25 18 8Q0 -20 -18 8Z','#ed8d7d','none')+E(-18,-6,5,7,'#ed8d7d','none')+E(18,-6,5,7,'#ed8d7d','none')+E(-7,-16,5,7,'#ed8d7d','none')+E(7,-16,5,7,'#ed8d7d','none'))
const catCover=()=>paw(64,97,-18,.86)+paw(306,134,26,1.05)+star(266,54,.79,paper,16)+plus(92,151,.8,ink,15)+dot(284,90,4,coral)+
G('translate(181 107) rotate(-10)',P('M-4 -68L-56 -142L-27 -151L3 -85L38 -147L56 -138L12 -61Z','#8e89ef',ink,3.7)+R(-77,-62,154,133,15,'#7a79ce',ink,3.7)+R(-77,-68,154,132,15,paper,ink,3.7)+R(-20,-61,40,8,4,ink,ink,1)+R(-11,-83,22,26,5,'#ada6ff',ink,3.2)+C(0,-75,2.4,paper,ink,1)+G('translate(0 2) scale(.84)',cat())+R(-44,41,59,8,4,ink,'none')+P('M29 41V49M36 41V49M42 41V49M49 41V49','none',ink,3))+
star(93,62,1.07,gold,-8)
const puff=(x,y,s=1)=>G('translate('+x+' '+y+') scale('+s+')',P('M-48 0C-61 -2 -60 -25 -40 -24C-41 -56 1 -69 12 -37C31 -50 46 -30 40 -20C55 -24 65 0 49 0Z',paper,ink,2.9))
const coffeeCover=()=>P('M-10 0H370V200H-10Z','#b9e5fa','none')+puff(270,59,.53)+puff(93,78,.69)+
C(171,60,24,gold,ink,3)+P('M138 60H132M142 41L135 36M156 28L152 20M173 26L174 17M192 34L199 27M202 48L210 46','none',ink,2.7)+
P('M-6 110Q46 45 166 89T370 111V210H-10Z','#88c991',ink,3)+P('M-6 151Q125 87 210 89Q310 61 370 95V200H-10Z','#b6e590',ink,3)+
P('M13 137L10 129M20 137L24 130M303 139L299 130M310 138L318 130M230 108L234 101M224 108L222 104','none',ink,2.1)+
G('translate(177 153) rotate(-7)',P('M-134 40L-60 -25L66 -23L148 40Z','#fff3dc',ink,3)+
P('M-86 0L98 1M-115 24L126 25M-46 -20L-89 38M-15 -20L-29 42M17 -20L37 41M50 -20L103 39','none','#ff9189',10)+
P('M-134 40L-60 -25L66 -23L148 40','none',ink,3))+
G('translate(164 117) rotate(4)',P('M36 -13Q76 -30 69 -1Q64 21 34 16L37 5Q57 11 57 -6Q56 -12 36 -3Z',paper,ink,3.5)+
P('M-41 -23Q-40 20 -26 28Q-3 41 25 28Q39 20 40 -23Z',paper,ink,3.5)+E(0,-22,40,10,paper,ink,3.4)+E(0,-20,32,6,'#c87544',ink,2.7)+
face(0,4,.7,0,true)+P('M-11 -40Q-22 -48 -10 -57M6 -41Q-3 -51 6 -61','none',paper,4.5))+
petal(62,125,.7)+petal(282,119,.85)+petal(34,162,.56,gold)+petal(324,174,.78)+plus(255,83,.8,paper,15)
const mainCloud=P('M-72 42C-117 41 -117 -15 -76 -17C-78 -42 -52 -57 -33 -49C-12 -91 49 -72 51 -32C72 -38 84 -20 81 -6C119 0 111 45 80 44Z',paper,ink,3.5)
const cloudBg=()=>P('M0 0H360V190H0Z','#a7d6ff','none')+puff(5,76,.57)+puff(355,87,.68)+P('M-5 181Q15 160 42 171Q50 138 105 170Q142 162 156 199H-5M275 198Q289 159 318 165Q325 130 369 150V195','#e6f5ff',ink,2.6)+star(81,69,.8,gold,5)+star(267,33,.55,paper,-10)+plus(59,116,.7,paper,15)
const cloudCover=()=>cloudBg()+G('translate(170 110) rotate(-6)',mainCloud+P('M-40 4Q-33 -9 -24 0M4 0Q11 -9 17 1M-19 10Q-12 27 -4 10','none',ink,3.9)+E(-40,14,8,4,coral,'none')+E(16,14,8,4,coral,'none')+P('M-60 -23L-73 -37M-47 -28L-58 -42','none',ink,4))+
G('translate(231 129) rotate(35)',P('M0 0L-11 -25V-114Q0 -122 11 -114V-25Z',gold,ink,3)+P('M0 0L-11 -25L11 -25Z','#ffe8b7',ink,3)+P('M-4 -9L4 -9L0 0Z',ink)+R(-12,-122,24,22,5,coral)+R(-12,-103,24,9,2,paper)+P('M2 -94V-25','none',ink,2.6))
const paperPlane=()=>G('translate(148 120) rotate(-15) scale(.75)',P('M-97 -31L150 -41L-35 51L-24 11Z',paper,ink,4)+P('M-35 51L38 24L150 -41Z','#77a9e4',ink,4)+P('M-24 11L150 -41L41 67Z',paper,ink,4)+P('M34 4L48 -1M45 14L67 6','none',coral,5))
const seedArt=(i)=>[star(179,94,4.0,coral,11)+face(179,95,1.1,9),G('translate(178 94) rotate(-12) scale(1.22)',egg(paper)+face(2,-4,1.05,1,true)+P('M29 -54L37 -63M38 -45L46 -52','none',ink,4)),paperPlane()][i]+star(68,102,.78,paper)+star(270,55,1.07,gold)+plus(243,140,1.1,ink,15)+plus(121,40,.84,ink,9)

const umbrellaCover=()=>G('translate(172 100) rotate(12)',P('M0 -76V59Q0 84 23 74Q30 71 27 57','none',ink,10)+P('M0 -76V59Q0 84 23 74Q30 71 27 57','none',gold,4)+P('M-100 19C-90 -98 80 -98 99 19Q73 -4 44 19Q0 -10 -42 19Q-71 -5 -100 19Z','#ff8374',ink,3.6)+P('M-42 19Q-38 -55 0 -68Q39 -53 44 19Q0 -10 -42 19Z',paper,ink,3.3)+face(0,-20,.72))+
P('M50 77L46 88M85 36L79 50M50 127L46 139M296 121L290 135M319 81L315 92M116 137L110 151M250 47L245 60M117 16L112 28','none','#f6faff',6)+
P('M71 169Q83 166 113 168M225 168Q260 166 261 171M282 168H295','none',ink,2.4)+star(274,52,.8,gold)
const walkCover=()=>P('M-5 129Q113 88 226 148Q280 110 370 112V200H-6Z','#a5dc92',ink,3)+
P('M72 81Q131 4 212 47Q270 62 256 120L252 151','none',ink,7)+
G('translate(182 102) rotate(-10)',R(-69,-47,138,102,14,coral,ink,3.5)+R(-58,-58,35,12,4,gold)+R(-69,-38,138,78,10,paper,ink,3.5)+R(29,-31,27,15,4,ink)+C(-5,3,36,gold,ink,3.5)+C(-5,3,27,ink)+G('translate(-5 6)',star(0,-3,.95,paper,-10))+dot(-41,-26,5,coral)+dot(3,-8,4,paper))+
petal(74,152,.74)+petal(275,162,.9)+star(278,60,1.12,paper,12)+star(74,71,.74,paper,-6)+plus(296,88,.7,ink,15)
const letterCover=()=>P('M-2 118C70 72 87 166 47 157Q16 149 28 135T95 107','none',ink,2.6,'stroke-dasharray="5 7"')+paperPlane()+star(259,133,1.1,gold,9)+puff(53,73,.46)+puff(317,156,.48)+plus(290,63,1.15,ink,-14)+dot(247,32,4,coral)+star(148,35,.62,paper)
const covers={cat:catCover,picnic:coffeeCover,cloud:cloudCover,walk:walkCover,umbrella:umbrellaCover,letter:letterCover}
const avatar=(i=0)=>S(C(19,19,17,[gold,'#9de2b5','#ff9d92',lilac,sky,'#ffd5aa'][i%6],ink,2)+face(19,18,.51,(i%2?8:-10),i%3===1),38,38)
