import machines from '../../data/machines.json'

export type MachineId = keyof typeof machines.names
const KEY = 'ac6502docs'

// The reader's two choices, one for the whole site: the machine and the BIOS. The page is written for both BIOS lines
// and <html data-bios> shows one of them, so the choice is in place before the first paint (see choices.server.ts).
export function useChoices() {
  const machine = useState<MachineId>('machine', () => machines.home as MachineId)
  const bios = useState<number>('bios', () => 2)

  function apply() {
    document.documentElement.dataset.machine = machine.value
    document.documentElement.dataset.bios = String(bios.value)
    try {
      localStorage.setItem(KEY, JSON.stringify({ machine: machine.value, bios: bios.value }))
    } catch {
      // no storage: the choice lasts for the visit
    }
  }
  function setMachine(id: MachineId) {
    machine.value = id
    apply()
  }
  function setBios(line: number) {
    bios.value = line
    apply()
  }
  return { machine, bios, setMachine, setBios }
}

export const isMachine = (id?: string): id is MachineId => !!id && id in machines.names
