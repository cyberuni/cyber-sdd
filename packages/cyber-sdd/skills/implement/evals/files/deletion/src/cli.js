import { archive } from './archive.js'
import { restore } from './restore.js'

const commands = { archive, restore }

export function run(name, input) {
	return commands[name](input)
}
