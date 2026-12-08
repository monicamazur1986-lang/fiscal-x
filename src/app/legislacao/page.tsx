import { redirect } from "next/navigation"

/** Endereço antigo: a legislação mora na Biblioteca. */
export default function LegislacaoPage() {
  redirect("/biblioteca")
}
