export function icon(which){
 let panels='';
 for(const x of [2,17,40,55,120,135,158,173]){
  for(const y of [2,65])panels+='<rect x="'+x+'" y="'+y+'" width="12" height="48" fill="url(#orbCells)" stroke="#ffdda6"/>';
 }
 const iss='<defs><pattern id="orbCells" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="5" fill="#a35220"/><rect x=".5" y=".5" width="5" height="4" fill="#da8d43"/></pattern></defs><path d="M2 53H185V61H2Z" fill="#c1c6c6"/><path d="M2 55H185M4 60H184" stroke="#7b848e" stroke-width="2"/><path d="M14 5V109M53 5V109M133 5V109M172 5V109" stroke="#c9ab7b" stroke-width="3"/>'+panels+'<path fill="#bddbe9" stroke="#6e87a7" stroke-width="2" d="M73 25H82V52H73ZM104 28H114V52H104ZM76 63H84V90H76ZM104 62H114V90H104Z"/><g fill="#f2f4f2" stroke="#7f929f" stroke-width="2"><rect x="87" y="22" width="13" height="77" rx="4"/><rect x="73" y="37" width="41" height="12" rx="4"/><rect x="76" y="70" width="35" height="11" rx="4"/><path d="M83 19H104V26H83ZM90 10H97V19H90ZM90 99H97V106H90Z"/></g>';
 const small='<defs><pattern id="oSat" width="11" height="8" patternUnits="userSpaceOnUse"><rect width="11" height="8" fill="#9dd9ff"/><rect x=".6" y=".6" width="10" height="7" fill="#204f9e"/></pattern></defs><path fill="#aaa" d="M23 52H165V62H23Z"/><path fill="url(#oSat)" stroke="#c9e2ff" stroke-width="2" d="M2 32H68V82H2ZM119 32H185V82H119Z"/><path fill="#de9841" stroke="#ffe9a7" stroke-width="3" d="M74 26H114V85H74Z"/><path fill="#f7d599" d="M74 26H114L108 47H74Z"/><path fill="#ac5e36" d="M108 47 114 26V85H108Z"/><circle cx="94" cy="68" r="11" fill="#182d60" stroke="#f9f9ec" stroke-width="4"/>';
 return '<svg viewBox="0 0 187 115">'+(which===0?iss:small)+'</svg>';
}
