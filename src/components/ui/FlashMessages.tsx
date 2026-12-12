import { useFlashStore } from '../../stores/useFlashStore.ts'
import { FlashMessage } from './FlashMessage.tsx'

// Las dos regiones existen siempre, aunque estén vacías: un lector de pantalla
// solo anuncia de forma fiable lo que se agrega a una región que ya estaba en la página.
export function FlashMessages() {
  const messages = useFlashStore((state) => state.messages)
  const dismissFlash = useFlashStore((state) => state.dismissFlash)

  const errors = messages.filter((message) => message.type === 'error')
  const successes = messages.filter((message) => message.type === 'success')

  return (
    <div className="pointer-events-none fixed inset-x-4 top-3 z-20 mx-auto max-w-lg">
      <div role="alert" aria-atomic="false">
        {errors.map((message) => (
          <div key={message.id} className="pb-2">
            <FlashMessage {...message} onDismiss={dismissFlash} />
          </div>
        ))}
      </div>
      <div role="status" aria-atomic="false">
        {successes.map((message) => (
          <div key={message.id} className="pb-2">
            <FlashMessage {...message} onDismiss={dismissFlash} />
          </div>
        ))}
      </div>
    </div>
  )
}
