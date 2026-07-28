'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, Button, Modal } from '@/components'
import { getTodayLocalISO } from '@/lib/validators'
import { crearManualAction, bloquearAction } from './actions'

const tiposEvento = [
  'Boda',
  'XV Años',
  'Cumpleaños',
  'Baby Shower',
  'Aniversario',
  'Graduación',
  'Corporativo',
  'Otro',
] as const

export default function HerramientasAdmin() {
  const [modal, setModal] = useState<null | 'manual' | 'bloqueo'>(null)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')

  // Apartado manual
  const [m, setM] = useState({
    fecha: '',
    clienteNombre: '',
    clienteTelefono: '',
    clienteEmail: '',
    tipoEvento: '',
    numInvitados: '',
    espacio: '',
    estado: 'EN_ESPERA',
  })
  // Bloqueo
  const [b, setB] = useState({ fecha: '', notas: '' })

  const cerrar = () => {
    setModal(null)
    setError('')
  }

  const enviarManual = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try {
        const res = await crearManualAction({
          fecha: m.fecha,
          clienteNombre: m.clienteNombre,
          clienteTelefono: m.clienteTelefono,
          clienteEmail: m.clienteEmail || undefined,
          tipoEvento: m.tipoEvento as (typeof tiposEvento)[number],
          numInvitados: m.numInvitados ? Number(m.numInvitados) : undefined,
          espacio:
            m.espacio === 'PRIMER_PISO' || m.espacio === 'AMBOS_PISOS'
              ? m.espacio
              : undefined,
          estado: m.estado === 'CONFIRMADA' ? 'CONFIRMADA' : 'EN_ESPERA',
        })
        if (!res.ok) {
          setError(res.error)
          return
        }
        cerrar()
        setM({
          fecha: '',
          clienteNombre: '',
          clienteTelefono: '',
          clienteEmail: '',
          tipoEvento: '',
          numInvitados: '',
          espacio: '',
          estado: 'EN_ESPERA',
        })
      } catch {
        setError('No se pudo crear. Intenta de nuevo.')
      }
    })
  }

  const enviarBloqueo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try {
        const res = await bloquearAction(b.fecha, b.notas || undefined)
        if (!res.ok) {
          setError(res.error)
          return
        }
        cerrar()
        setB({ fecha: '', notas: '' })
      } catch {
        setError('No se pudo bloquear. Intenta de nuevo.')
      }
    })
  }

  return (
    <>
      <div className='flex flex-wrap gap-3'>
        <Button size='sm' onClick={() => setModal('manual')}>
          Apartar fecha manualmente
        </Button>
        <Button
          size='sm'
          variant='secondary'
          onClick={() => setModal('bloqueo')}
        >
          Bloquear fecha
        </Button>
      </div>

      <Modal
        isOpen={modal === 'manual'}
        onClose={cerrar}
        ariaLabel='Apartar fecha manualmente'
        className='max-w-lg w-full'
      >
        <Card variant='elevated'>
          <CardContent className='p-6'>
            <h3 className='font-caveat font-bold text-2xl text-foreground mb-4'>
              Apartar fecha manualmente
            </h3>
            <form onSubmit={enviarManual} className='space-y-3'>
              <label className='block text-sm text-gray-300'>
                Fecha del evento
                <input
                  aria-label='Fecha del evento'
                  className='input-custom mt-1 w-full'
                  type='date'
                  min={getTodayLocalISO()}
                  value={m.fecha}
                  onChange={e => setM({ ...m, fecha: e.target.value })}
                  required
                />
              </label>
              <label className='block text-sm text-gray-300'>
                Nombre del cliente
                <input
                  aria-label='Nombre del cliente'
                  className='input-custom mt-1 w-full'
                  maxLength={100}
                  placeholder='Nombre completo *'
                  value={m.clienteNombre}
                  onChange={e => setM({ ...m, clienteNombre: e.target.value })}
                  required
                />
              </label>
              <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                <label className='block text-sm text-gray-300'>
                  Teléfono
                  <input
                    aria-label='Teléfono del cliente'
                    className='input-custom mt-1 w-full'
                    type='tel'
                    maxLength={30}
                    placeholder='10 dígitos *'
                    value={m.clienteTelefono}
                    onChange={e =>
                      setM({ ...m, clienteTelefono: e.target.value })
                    }
                    required
                  />
                </label>
                <label className='block text-sm text-gray-300'>
                  Correo
                  <input
                    aria-label='Correo del cliente'
                    className='input-custom mt-1 w-full'
                    type='email'
                    maxLength={254}
                    placeholder='Opcional'
                    value={m.clienteEmail}
                    onChange={e => setM({ ...m, clienteEmail: e.target.value })}
                  />
                </label>
              </div>
              <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                <label className='block text-sm text-gray-300'>
                  Tipo de evento
                  <select
                    aria-label='Tipo de evento'
                    className='input-custom mt-1 w-full'
                    value={m.tipoEvento}
                    onChange={e => setM({ ...m, tipoEvento: e.target.value })}
                    required
                  >
                    <option value=''>Selecciona una opción</option>
                    {tiposEvento.map(t => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <label className='block text-sm text-gray-300'>
                  Número de invitados
                  <input
                    aria-label='Número de invitados'
                    className='input-custom mt-1 w-full'
                    type='number'
                    min='1'
                    max='250'
                    placeholder='Opcional'
                    value={m.numInvitados}
                    onChange={e => setM({ ...m, numInvitados: e.target.value })}
                  />
                </label>
              </div>
              <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                <label className='block text-sm text-gray-300'>
                  Espacio
                  <select
                    aria-label='Espacio del evento'
                    className='input-custom mt-1 w-full'
                    value={m.espacio}
                    onChange={e => setM({ ...m, espacio: e.target.value })}
                  >
                    <option value=''>Sin especificar</option>
                    <option value='PRIMER_PISO'>Primer piso</option>
                    <option value='AMBOS_PISOS'>Ambos pisos</option>
                  </select>
                </label>
                <label className='block text-sm text-gray-300'>
                  Estado
                  <select
                    aria-label='Estado inicial de la reserva'
                    className='input-custom mt-1 w-full'
                    value={m.estado}
                    onChange={e => setM({ ...m, estado: e.target.value })}
                  >
                    <option value='EN_ESPERA'>En espera</option>
                    <option value='CONFIRMADA'>Confirmada</option>
                  </select>
                </label>
              </div>
              {error && <p className='text-red-400 text-sm'>{error}</p>}
              <div className='flex gap-2'>
                <Button type='submit' className='flex-1' loading={pending}>
                  Guardar
                </Button>
                <Button type='button' variant='ghost' onClick={cerrar}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </Modal>

      <Modal
        isOpen={modal === 'bloqueo'}
        onClose={cerrar}
        ariaLabel='Bloquear fecha'
        className='max-w-md w-full'
      >
        <Card variant='elevated'>
          <CardContent className='p-6'>
            <h3 className='font-caveat font-bold text-2xl text-foreground mb-4'>
              Bloquear fecha
            </h3>
            <form onSubmit={enviarBloqueo} className='space-y-3'>
              <label className='block text-sm text-gray-300'>
                Fecha a bloquear
                <input
                  aria-label='Fecha a bloquear'
                  className='input-custom mt-1 w-full'
                  type='date'
                  min={getTodayLocalISO()}
                  value={b.fecha}
                  onChange={e => setB({ ...b, fecha: e.target.value })}
                  required
                />
              </label>
              <label className='block text-sm text-gray-300'>
                Motivo
                <input
                  aria-label='Motivo del bloqueo'
                  className='input-custom mt-1 w-full'
                  maxLength={500}
                  placeholder='Opcional'
                  value={b.notas}
                  onChange={e => setB({ ...b, notas: e.target.value })}
                />
              </label>
              {error && <p className='text-red-400 text-sm'>{error}</p>}
              <div className='flex gap-2'>
                <Button type='submit' className='flex-1' loading={pending}>
                  Bloquear
                </Button>
                <Button type='button' variant='ghost' onClick={cerrar}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </Modal>
    </>
  )
}
