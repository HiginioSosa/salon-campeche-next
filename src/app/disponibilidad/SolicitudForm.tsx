'use client'

import { useState, useTransition } from 'react'
import { CheckCircle, MessageCircle } from 'lucide-react'
import { Button } from '@/components'
import { crearSolicitudAction } from './actions'
import { businessInfo } from '@/lib/brand'
import Link from 'next/link'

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

function fechaLegible(fecha: string): string {
  const [y, m, d] = fecha.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-MX', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

interface Props {
  fecha: string
  onClose: () => void
}

export default function SolicitudForm({ fecha, onClose }: Props) {
  const [form, setForm] = useState({
    clienteNombre: '',
    clienteTelefono: '',
    clienteEmail: '',
    tipoEvento: '',
    numInvitados: '',
    espacio: '',
    mensajeCliente: '',
  })
  const [honeypot, setHoneypot] = useState('')
  const [error, setError] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [pending, startTransition] = useTransition()

  const set = (k: keyof typeof form, v: string) =>
    setForm(f => ({ ...f, [k]: v }))

  const wa = `https://wa.me/52${businessInfo.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
    `¡Hola! Me interesa apartar la fecha ${fecha} para un evento.`
  )}`

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    if (form.clienteTelefono.replace(/\D/g, '').length !== 10) {
      setError('El teléfono debe tener 10 dígitos.')
      return
    }
    startTransition(async () => {
      const res = await crearSolicitudAction(
        {
          fecha,
          clienteNombre: form.clienteNombre,
          clienteTelefono: form.clienteTelefono,
          clienteEmail: form.clienteEmail || undefined,
          tipoEvento: form.tipoEvento as (typeof tiposEvento)[number],
          numInvitados: form.numInvitados
            ? Number(form.numInvitados)
            : undefined,
          espacio:
            form.espacio === 'PRIMER_PISO' || form.espacio === 'AMBOS_PISOS'
              ? form.espacio
              : undefined,
          mensajeCliente: form.mensajeCliente || undefined,
        },
        honeypot
      )
      if (res.ok) setEnviado(true)
      else setError(res.error)
    })
  }

  if (enviado) {
    return (
      <div className='text-center p-2'>
        <div className='w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4'>
          <CheckCircle className='w-8 h-8 text-white' />
        </div>
        <h3 className='font-caveat font-bold text-2xl text-foreground mb-2'>
          ¡Recibimos tu solicitud!
        </h3>
        <p className='font-raleway text-gray-300 text-sm mb-6'>
          Apartamos temporalmente el {fechaLegible(fecha)}. Te confirmaremos muy
          pronto.
        </p>
        <div className='flex flex-col sm:flex-row gap-3 justify-center'>
          <Button
            href={wa}
            external
            icon={<MessageCircle className='w-4 h-4' />}
          >
            Escríbenos por WhatsApp
          </Button>
          <Button variant='secondary' onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className='space-y-4'>
      <div>
        <h3 className='font-caveat font-bold text-2xl text-foreground'>
          Solicitar fecha
        </h3>
        <p className='font-raleway text-accent-3 text-sm capitalize'>
          {fechaLegible(fecha)}
        </p>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
        <div>
          <label htmlFor='solicitud-nombre' className='sr-only'>
            Nombre completo
          </label>
          <input
            id='solicitud-nombre'
            name='clienteNombre'
            className='input-custom w-full'
            placeholder='Nombre completo *'
            autoComplete='name'
            maxLength={100}
            value={form.clienteNombre}
            onChange={e => set('clienteNombre', e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor='solicitud-telefono' className='sr-only'>
            Teléfono de 10 dígitos
          </label>
          <input
            id='solicitud-telefono'
            name='clienteTelefono'
            className='input-custom w-full'
            type='tel'
            inputMode='tel'
            placeholder='Teléfono (10 dígitos) *'
            autoComplete='tel'
            maxLength={30}
            aria-invalid={error.includes('teléfono') || undefined}
            aria-describedby={error ? 'solicitud-error' : undefined}
            value={form.clienteTelefono}
            onChange={e => set('clienteTelefono', e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor='solicitud-email' className='sr-only'>
          Correo electrónico opcional
        </label>
        <input
          id='solicitud-email'
          name='clienteEmail'
          className='input-custom w-full'
          type='email'
          placeholder='Correo (opcional)'
          autoComplete='email'
          maxLength={254}
          value={form.clienteEmail}
          onChange={e => set('clienteEmail', e.target.value)}
        />
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
        <div>
          <label htmlFor='solicitud-tipo-evento' className='sr-only'>
            Tipo de evento
          </label>
          <select
            id='solicitud-tipo-evento'
            name='tipoEvento'
            className='input-custom w-full'
            value={form.tipoEvento}
            onChange={e => set('tipoEvento', e.target.value)}
            required
          >
            <option value=''>Tipo de evento *</option>
            {tiposEvento.map(t => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor='solicitud-invitados' className='sr-only'>
            Número de invitados
          </label>
          <input
            id='solicitud-invitados'
            name='numInvitados'
            className='input-custom w-full'
            type='number'
            min='1'
            max='250'
            placeholder='Nº invitados'
            value={form.numInvitados}
            onChange={e => set('numInvitados', e.target.value)}
          />
        </div>
        <div>
          <label htmlFor='solicitud-espacio' className='sr-only'>
            Espacio solicitado
          </label>
          <select
            id='solicitud-espacio'
            name='espacio'
            className='input-custom w-full'
            value={form.espacio}
            onChange={e => set('espacio', e.target.value)}
          >
            <option value=''>Espacio</option>
            <option value='PRIMER_PISO'>Primer piso</option>
            <option value='AMBOS_PISOS'>Ambos pisos</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor='solicitud-mensaje' className='sr-only'>
          Mensaje opcional
        </label>
        <textarea
          id='solicitud-mensaje'
          name='mensajeCliente'
          className='input-custom w-full resize-none'
          rows={3}
          maxLength={1000}
          placeholder='Mensaje (opcional)'
          value={form.mensajeCliente}
          onChange={e => set('mensajeCliente', e.target.value)}
        />
      </div>

      {/* Anti-spam: campo oculto */}
      <input
        type='text'
        className='hidden'
        tabIndex={-1}
        autoComplete='off'
        aria-hidden='true'
        value={honeypot}
        onChange={e => setHoneypot(e.target.value)}
      />

      {error && (
        <p id='solicitud-error' role='alert' className='text-red-400 text-sm'>
          {error}
        </p>
      )}

      <div className='flex flex-col sm:flex-row gap-3'>
        <Button type='submit' className='flex-1' loading={pending}>
          Enviar solicitud
        </Button>
        <Button type='button' variant='ghost' onClick={onClose}>
          Cancelar
        </Button>
      </div>
      <p className='font-raleway text-gray-400 text-xs text-center'>
        Al enviar, guardaremos estos datos para administrar tu solicitud y
        apartaremos temporalmente la fecha. Consulta nuestro{' '}
        <Link href='/privacidad' className='text-accent-3 underline'>
          aviso de privacidad
        </Link>
        .
      </p>
    </form>
  )
}
