// After the page has taken over from its HTML, take up the choices the early script put on <html>.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    const { setMachine, setBios } = useChoices()
    const { machine, bios } = document.documentElement.dataset
    if (isMachine(machine)) setMachine(machine)
    setBios(bios === '1' ? 1 : 2)
  })
})
