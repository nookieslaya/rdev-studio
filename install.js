import {installCommand} from './command.js'
import {highlight} from './highlight.js'
import {connectCopy} from './copy.js'

const $ = selector => document.querySelector(selector)

export function connectInstall() {
  const command = $('#install-command')
  highlight(command, installCommand, 'command')
  for (const card of document.querySelectorAll('#install .code-card')) {
    const code = card.querySelector('code')
    highlight(code, code.textContent, code.dataset.language)
    connectCopy(card.querySelector('.copy-example'), code)
  }
  $('#copy-command').onclick = async () => {
    const button = $('#copy-command')
    try {
      await navigator.clipboard.writeText(command.textContent)
      button.textContent = '✓'
      button.setAttribute('aria-label', 'Copied')
      setTimeout(() => {button.innerHTML = copyIcon; button.setAttribute('aria-label', 'Copy the install command')}, 1500)
    } catch {
      const range = document.createRange()
      range.selectNodeContents(command)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
    }
  }
  const copyIcon = $('#copy-command').innerHTML
}
