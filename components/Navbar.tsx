import React from 'react';
import { Page } from '../App';
import { HomeIcon, BookmarkIcon, DashboardIcon, HistoryIcon, PhoneIcon, EmailIcon } from './Icons';

interface NavbarProps {
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
}

const NavItem: React.FC<{
    page: Page,
    currentPage: Page,
    setCurrentPage: (page: Page) => void,
    icon: React.ReactNode,
    label: string
}> = ({ page, currentPage, setCurrentPage, icon, label }) => (
    <button
        onClick={() => setCurrentPage(page)}
        className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-colors duration-200 ${
            currentPage === page
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
        }`}
    >
        {icon}
        <span className="font-semibold text-sm">{label}</span>
    </button>
);

const Navbar: React.FC<NavbarProps> = ({ currentPage, setCurrentPage }) => {
    return (
        <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 p-4 shadow-lg flex justify-between items-center z-10">
            <div className="flex items-center space-x-6">
                <div className="flex items-center">
                    <h1 className="text-2xl font-bold text-white tracking-wider font-serif">Cine<span className="text-cyan-400">Voice</span></h1>
                </div>
                <nav className="flex items-center space-x-2 bg-gray-900/50 p-1 rounded-full border border-gray-700">
                    <NavItem page="chat" currentPage={currentPage} setCurrentPage={setCurrentPage} icon={<HomeIcon className="w-5 h-5" />} label="Home" />
                    <NavItem page="dashboard" currentPage={currentPage} setCurrentPage={setCurrentPage} icon={<DashboardIcon className="w-5 h-5" />} label="Dashboard" />
                    <NavItem page="wishlist" currentPage={currentPage} setCurrentPage={setCurrentPage} icon={<BookmarkIcon className="w-5 h-5" />} label="Wishlist" />
                    <NavItem page="history" currentPage={currentPage} setCurrentPage={setCurrentPage} icon={<HistoryIcon className="w-5 h-5" />} label="History" />
                </nav>
            </div>

            <div className="flex items-center space-x-4">
                <div className="relative group flex items-center">
                    <a href="tel:6380677513" className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors">
                        <PhoneIcon className="w-5 h-5" />
                        <span className="text-sm font-medium hidden sm:inline">Call Us</span>
                    </a>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 text-xs font-medium text-white bg-gray-900 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none border border-gray-700 z-20">
                        Requires a calling app (e.g., Skype) on desktop.
                    </div>
                </div>
                 <a 
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=cineVoice@gmail.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors" 
                    title="Email Us (Opens Gmail in a new tab)"
                 >
                    <EmailIcon className="w-5 h-5" />
                    <span className="text-sm font-medium hidden sm:inline">Email Us</span>
                </a>
            </div>
        </header>
    );
};

export default Navbar;