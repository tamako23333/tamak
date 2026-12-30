function avatarMark(person){
 let a='<g fill="none" stroke="#222147" stroke-width="13" stroke-linejoin="round" stroke-linecap="round">'
 if(person.mark==='petal')a+='<path d="M150 70C106 12 188 -7 182 54C219 3 259 84 204 91C270 96 226 164 188 134C211 202 125 194 143 147C87 202 53 124 106 117C31 94 104 24 150 70Z" fill="#fffbea"/><circle cx="156" cy="102" r="22" fill="#ffcc43"/>'
 if(person.mark==='house')a+='<path fill="#fff9de" d="M98 192V92H205V192Z M63 101L150 31L237 101Z"/><path d="M135 190V148H169V190M154 46V17" />'
 if(person.mark==='hill')a+='<circle cx="193" cy="63" r="33" fill="#ffd558"/><path fill="#f8faff" d="M56 183L125 51L203 183ZM166 183L202 116L245 183Z"/><path d="M105 93l21 17 21-18"/>'
 if(person.mark==='bird')a+='<path fill="#ffdf63" d="M60 176Q87 149 96 94C107 15 222 26 210 116Q208 205 60 176Z"/><path d="M213 86l24 14-24 9M126 121l-25 24M140 180l-4 14M171 178l7 14"/><circle cx="175" cy="81" r="5"/>'
 if(person.mark==='moon')a+='<path fill="#fff6ce" d="M136 40C1 84 109 279 224 154Q111 149 136 40Z"/><path fill="#ffd755" d="M196 25L207 58L236 72L205 83L194 112L184 82L155 72L188 60Z"/>'
 return a+'</g>'
}
