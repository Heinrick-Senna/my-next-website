import './MenuList.css'
import Link from 'next/link';

const menuItem = `radius-2 px-4 py-1 font-semibold rounded-md border-2 border-current border-solid cursor-pointer menu-item`;

export default function MenuList() {
    return (
        <ul className="gap-y-4 flex justify-evenly gap-8 select-none w-fit flex-col menu-list sm:flex-row h-fit">
            <Link href={'/about'} className={menuItem} prefetch={true}>
                <span>Sobre</span>
            </Link>
            <Link href={'portfolio'} className={menuItem} prefetch={true}>
                <span>Portfolio</span>
            </Link>
        </ul>
    );
}
