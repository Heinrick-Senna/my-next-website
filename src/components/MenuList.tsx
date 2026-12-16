"use client"

import './MenuList.css'
import Link from 'next/link';
import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';

const LINKS = [
    { href: '/about', label: 'Sobre' },
    { href: '/portfolio', label: 'Portfolio' },
    // Blog fora do menu por enquanto; descomentar quando a página tiver conteúdo
    // { href: '/blog', label: 'Blog' },
];

export default function MenuList() {
    const pathname = usePathname();

    return (
        <nav aria-label="Navegação principal">
            <ul className="flex gap-6 select-none menu-list">
                {LINKS.map(({ href, label }) => {
                    const active = pathname === href || pathname.startsWith(`${href}/`);
                    return (
                        <motion.li key={href} whileHover={{ y: -2 }} whileTap={{ scale: 0.93 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }}>
                            <Link
                                href={href}
                                prefetch={true}
                                aria-current={active ? 'page' : undefined}
                                className="menu-item font-semibold"
                            >
                                <span>{label}</span>
                            </Link>
                        </motion.li>
                    );
                })}
            </ul>
        </nav>
    );
}
