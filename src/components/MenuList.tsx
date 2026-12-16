"use client"

import './MenuList.css'
import Link from 'next/link';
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
                        <li key={href}>
                            <Link
                                href={href}
                                prefetch={true}
                                aria-current={active ? 'page' : undefined}
                                className="menu-item font-semibold"
                            >
                                <span>{label}</span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
