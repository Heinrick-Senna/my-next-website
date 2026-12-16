

import { Slabo_27px } from "next/font/google";
import Link from "next/link";
import { IoClose } from "react-icons/io5";
import * as motion from "framer-motion/client";

const slabo27px = Slabo_27px({
    weight: '400',
    subsets: ['latin'],
    display: 'swap'
})

export default function About() {
    return (
        <>
            <h2 className="tracking-[0.06em] flex justify-between items-center w-full text-[2.5rem]/9 sm:text-[3.375rem]/10 dissipate-animation">
                Marcelo H R Senna - Desenvolvedor de software
                <motion.div whileHover={{ rotate: 90, scale: 1.2 }} whileTap={{ scale: 0.85 }} transition={{ type: "spring", stiffness: 300, damping: 15 }}>
                    <Link href={'/'} className="cursor-pointer block" aria-label="Fechar">
                        <IoClose size={24} />
                    </Link>
                </motion.div>
            </h2>
            <div className={`flex flex-col gap-5 about-in text-xl indent-4 ${slabo27px.className}`}>
                <p>
                    Me chamo Marcelo e sou desenvolvedor de software. Me envolvi com tecnologia aos 15 anos, como entusiasta, e desde 2021 faço disso profissão, com foco em backend e integrações usando principalmente, mas não somente, Node.js, NestJS e TypeScript.
                </p>
                <p>
                    No Grupo PLL, crio e mantenho as APIs que ligam o ERP, o BPO de sinistros, seguradoras parceiras e o WhatsApp oficial da Meta. Também criei um servidor MCP que leva assistentes de IA aos sistemas internos.
                </p>
                <p>
                    Na Webstore, plataforma de e-commerce, construí o editor visual em que os lojistas montam a própria loja arrastando blocos, a CLI de temas e o micro-frontend usados por outros devs e integrações com meios de pagamento, marketplaces e plataformas de logística. No front, trabalho com React e Next.js.
                </p>
                <p>
                    Atualmente estudo computação em nuvem, arquitetura e processos. Meu objetivo é chegar a uma posição de liderança e ser reconhecido na comunidade de programação.
                </p>
            </div >
        </>
    );
}
