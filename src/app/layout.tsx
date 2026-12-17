import { Roboto_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import type { Metadata } from "next";
import "./globals.css";
import { Layout } from '@/components/Layout';

export const metadata: Metadata = {
  title: "Marcelo Senna | Desenvolvedor de Software",
  description: "Marcelo Senna personal's website. A software developer.",
};

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  display: 'swap',
})

const kaigo = localFont({
  src: '../../assets/KaigoDemo/KaigoDemo.otf',
  variable: '--font-kaigo',
  display: 'swap',
})

// data-overlayscrollbars-initialize (aqui e no <body>, em Layout.tsx) esconde a scrollbar
// nativa desde o primeiro render, antes de o JS iniciar a overlay: evita o salto de layout.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-br" className={`${robotoMono.className} ${kaigo.variable}`} data-overlayscrollbars-initialize="">
      <Layout>
        {children}
      </Layout>
    </html>
  )
}