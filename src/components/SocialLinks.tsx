'use client';

import { motion } from 'framer-motion';
import { MdEmail } from "react-icons/md";
import { IoLogoWhatsapp } from "react-icons/io";
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { HiOutlineCubeTransparent } from "react-icons/hi";

const LINKS = [
    { label: 'GitHub', href: 'https://github.com/Heinrick-Senna', Icon: FaGithub, inHeader: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/marcelo-heinrick/', Icon: FaLinkedin, inHeader: true },
    { label: 'Email', href: 'mailto:marcelohz198@gmail.com', Icon: MdEmail, inHeader: true },
    { label: 'WhatsApp', href: 'https://wa.me/5511967240380', Icon: IoLogoWhatsapp, inHeader: false },
    { label: 'SeleneTech', href: 'https://selenetech.com.br', Icon: HiOutlineCubeTransparent, inHeader: false },
];

type Variant = 'header' | 'footer';

export default function SocialLinks({ variant, className = '' }: { variant: Variant; className?: string }) {
    const links = variant === 'header' ? LINKS.filter((link) => link.inHeader) : LINKS;

    return (
        <motion.ul
            initial="hidden"
            animate="show"
            whileInView="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.3 } } }}
            className={`flex flex-wrap items-center select-none ${variant === 'header' ? 'gap-1' : 'justify-center gap-x-6 gap-y-3'} ${className}`}>
            {links.map(({ label, href, Icon }) => {
                const external = href.startsWith('http');
                return (
                    <motion.li
                        key={label}
                        variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                    >
                        <motion.a
                            whileHover={{ y: -3, scale: 1.12 }}
                            whileTap={{ scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                            href={href}
                            target={external ? '_blank' : undefined}
                            rel={external ? 'noopener noreferrer' : undefined}
                            title={label}
                            className={
                                variant === 'header'
                                    ? 'flex rounded-full p-2 opacity-70 transition hover:opacity-100 hover:bg-foreground/10 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-current'
                                    : 'flex items-center gap-2 text-sm opacity-70 transition hover:opacity-100 focus-visible:opacity-100'
                            }
                        >
                            <Icon size={variant === 'header' ? 20 : 18} aria-hidden />
                            <span className={variant === 'header' ? 'sr-only' : ''}>{label}</span>
                        </motion.a>
                    </motion.li>
                );
            })}
        </motion.ul>
    );
}
