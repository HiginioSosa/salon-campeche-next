import { NextRequest, NextResponse } from 'next/server'
import { mesEnCurso } from '@/lib/fechas'
import { disponibilidadMes } from '@/lib/reservas/service'

// Disponibilidad pública de un mes (solo días ocupados). No expone datos de clientes.
export async function GET(req: NextRequest) {
  const anio = Number(req.nextUrl.searchParams.get('anio'))
  const mes = Number(req.nextUrl.searchParams.get('mes'))
  const currentYear = mesEnCurso().anio
  if (
    !Number.isInteger(anio) ||
    !Number.isInteger(mes) ||
    anio < currentYear ||
    anio > currentYear + 2 ||
    mes < 1 ||
    mes > 12
  ) {
    return NextResponse.json([], { status: 400 })
  }
  return NextResponse.json(await disponibilidadMes(anio, mes))
}
