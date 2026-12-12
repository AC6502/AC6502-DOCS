import machines from '../../data/machines.json'

// Runs before the first paint: the machine from the address, or the one remembered; the BIOS remembered, or 2.x.
// The front page is the home machine's Welcome page, so a reader with another goes to theirs.
const early = `(function(){var d=document.documentElement,c={};d.classList.add('js');
try{c=JSON.parse(localStorage.ac6502docs||'{}')}catch(e){}
var o=${JSON.stringify(machines.order)},a=location.pathname.split('/')[1];
d.dataset.machine=o.indexOf(a)>=0?a:o.indexOf(c.machine)>=0?c.machine:'${machines.home}';
d.dataset.bios=c.bios===1?'1':'2';
if(location.pathname==='/'&&d.dataset.machine!=='${machines.home}')location.replace('/'+d.dataset.machine)})()`

export default defineNuxtPlugin(() => {
  const first = useRoute().path.split('/')[1]
  useHead({
    htmlAttrs: { 'data-machine': isMachine(first) ? first : machines.home, 'data-bios': '2' },
    script: [{ innerHTML: early, tagPriority: 'critical' }],
  })
})
